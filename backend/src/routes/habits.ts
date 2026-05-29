import { Router } from 'express';
import { getDb } from '../db';

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();
  const habits = db.prepare('SELECT * FROM habits WHERE active = 1 ORDER BY id ASC').all();
  res.json(habits);
});

router.post('/', (req, res) => {
  const { name, description, icon, color, target_per_week, unit } = req.body as {
    name: string;
    description?: string;
    icon?: string;
    color?: string;
    target_per_week?: number;
    unit?: string;
  };

  if (!name) {
    res.status(400).json({ error: 'Nome é obrigatório' });
    return;
  }

  const db = getDb();
  const result = db.prepare(
    'INSERT INTO habits (name, description, icon, color, target_per_week, unit) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(name, description || null, icon || '✅', color || '#22c55e', target_per_week || 3, unit || null);

  const habit = db.prepare('SELECT * FROM habits WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(habit);
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, description, icon, color, target_per_week, unit } = req.body as {
    name?: string;
    description?: string;
    icon?: string;
    color?: string;
    target_per_week?: number;
    unit?: string;
  };

  const db = getDb();
  db.prepare(`
    UPDATE habits SET
      name = COALESCE(?, name),
      description = COALESCE(?, description),
      icon = COALESCE(?, icon),
      color = COALESCE(?, color),
      target_per_week = COALESCE(?, target_per_week),
      unit = COALESCE(?, unit)
    WHERE id = ?
  `).run(name || null, description || null, icon || null, color || null, target_per_week || null, unit || null, id);

  const habit = db.prepare('SELECT * FROM habits WHERE id = ?').get(id);
  res.json(habit);
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const db = getDb();
  db.prepare('UPDATE habits SET active = 0 WHERE id = ?').run(id);
  res.json({ ok: true });
});

export default router;
