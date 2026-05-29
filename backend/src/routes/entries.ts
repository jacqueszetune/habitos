import { Router } from 'express';
import { getDb } from '../db';
import { parseEntry } from '../services/claude';
import { fetchWeather } from '../services/weather';
import { format } from 'date-fns';

const router = Router();

router.get('/', (req, res) => {
  const { date, from, to, habit_id } = req.query as {
    date?: string;
    from?: string;
    to?: string;
    habit_id?: string;
  };

  const db = getDb();
  let query = `
    SELECT e.*, h.name as habit_name, h.icon as habit_icon, h.color as habit_color
    FROM entries e
    LEFT JOIN habits h ON e.habit_id = h.id
    WHERE 1=1
  `;
  const params: (string | number)[] = [];

  if (date) {
    query += ' AND e.entry_date = ?';
    params.push(date);
  } else if (from && to) {
    query += ' AND e.entry_date BETWEEN ? AND ?';
    params.push(from, to);
  }

  if (habit_id) {
    query += ' AND e.habit_id = ?';
    params.push(habit_id);
  }

  query += ' ORDER BY e.logged_at DESC';

  const entries = db.prepare(query).all(...params);
  res.json(entries);
});

router.post('/', async (req, res) => {
  const { raw_text, lat, lon } = req.body as { raw_text: string; lat?: number; lon?: number };

  if (!raw_text?.trim()) {
    res.status(400).json({ error: 'Texto é obrigatório' });
    return;
  }

  try {
    const [parsed, weather] = await Promise.allSettled([
      parseEntry(raw_text),
      fetchWeather(lat, lon),
    ]);

    const parsedData = parsed.status === 'fulfilled' ? parsed.value : null;
    const weatherData = weather.status === 'fulfilled' ? weather.value : null;

    const db = getDb();
    const today = format(new Date(), 'yyyy-MM-dd');

    const result = db.prepare(`
      INSERT INTO entries (habit_id, raw_text, parsed_data, confirmation_message, weather_snapshot, entry_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      parsedData?.habit_id ?? null,
      raw_text,
      parsedData ? JSON.stringify(parsedData) : null,
      parsedData?.confirmation_message ?? 'Registro salvo! 💪',
      weatherData ? JSON.stringify(weatherData) : null,
      today,
    );

    const entry = db.prepare(`
      SELECT e.*, h.name as habit_name, h.icon as habit_icon, h.color as habit_color
      FROM entries e
      LEFT JOIN habits h ON e.habit_id = h.id
      WHERE e.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(entry);
  } catch (err) {
    console.error('Error creating entry:', err);
    res.status(500).json({ error: 'Erro ao processar registro' });
  }
});

router.delete('/:id', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM entries WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

export default router;
