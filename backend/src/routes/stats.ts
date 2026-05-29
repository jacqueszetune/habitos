import { Router } from 'express';
import { getDb } from '../db';
import { format, subDays, startOfWeek, endOfWeek } from 'date-fns';

const router = Router();

router.get('/weekly', (req, res) => {
  const db = getDb();
  const today = format(new Date(), 'yyyy-MM-dd');
  const weekStart = format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const weekEnd = format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');

  const habits = db.prepare('SELECT * FROM habits WHERE active = 1 ORDER BY id ASC').all() as Array<{
    id: number;
    name: string;
    icon: string;
    color: string;
    target_per_week: number;
    unit: string | null;
  }>;

  const weeklyStats = habits.map(habit => {
    const entries = db.prepare(`
      SELECT COUNT(DISTINCT entry_date) as days, COUNT(*) as total
      FROM entries
      WHERE habit_id = ? AND entry_date BETWEEN ? AND ?
    `).get(habit.id, weekStart, weekEnd) as { days: number; total: number };

    const streak = calculateStreak(db, habit.id, today);

    return {
      ...habit,
      week_count: entries.days,
      week_total_entries: entries.total,
      target_per_week: habit.target_per_week,
      streak,
      week_start: weekStart,
      week_end: weekEnd,
    };
  });

  res.json(weeklyStats);
});

router.get('/heatmap', (req, res) => {
  const db = getDb();
  const { habit_id, from, to } = req.query as { habit_id?: string; from?: string; to?: string };

  const thirtyDaysAgo = format(subDays(new Date(), 60), 'yyyy-MM-dd');
  const today = format(new Date(), 'yyyy-MM-dd');

  let query = `
    SELECT entry_date, COUNT(*) as count, habit_id
    FROM entries
    WHERE entry_date BETWEEN ? AND ?
  `;
  const params: (string | number)[] = [from || thirtyDaysAgo, to || today];

  if (habit_id) {
    query += ' AND habit_id = ?';
    params.push(habit_id);
  }

  query += ' GROUP BY entry_date, habit_id ORDER BY entry_date ASC';

  const data = db.prepare(query).all(...params);
  res.json(data);
});

function calculateStreak(db: ReturnType<typeof getDb>, habitId: number, today: string): number {
  let streak = 0;
  let checkDate = today;

  for (let i = 0; i < 365; i++) {
    const hasEntry = db.prepare(
      'SELECT 1 FROM entries WHERE habit_id = ? AND entry_date = ? LIMIT 1'
    ).get(habitId, checkDate);

    if (!hasEntry) break;
    streak++;
    const d = new Date(checkDate);
    d.setDate(d.getDate() - 1);
    checkDate = format(d, 'yyyy-MM-dd');
  }

  return streak;
}

export default router;
