import { Router } from 'express';
import { getDb } from '../db';
import { generateInsights } from '../services/claude';
import { format, subDays } from 'date-fns';

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();
  const insights = db.prepare('SELECT * FROM insights ORDER BY generated_at DESC LIMIT 10').all();
  res.json(insights);
});

router.post('/generate', async (req, res) => {
  const today = format(new Date(), 'yyyy-MM-dd');
  const weekAgo = format(subDays(new Date(), 7), 'yyyy-MM-dd');

  const periodStart = (req.body as { period_start?: string }).period_start || weekAgo;
  const periodEnd = (req.body as { period_end?: string }).period_end || today;

  try {
    const content = await generateInsights(periodStart, periodEnd);
    const db = getDb();
    const result = db.prepare(
      'INSERT INTO insights (content, period_start, period_end) VALUES (?, ?, ?)'
    ).run(content, periodStart, periodEnd);

    const insight = db.prepare('SELECT * FROM insights WHERE id = ?').get(result.lastInsertRowid);
    res.json(insight);
  } catch (err) {
    console.error('Insights error:', err);
    res.status(500).json({ error: 'Erro ao gerar insights' });
  }
});

export default router;
