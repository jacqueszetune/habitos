import { Router } from 'express';
import { getDb } from '../db';
import ExcelJS from 'exceljs';

const router = Router();

router.get('/', async (req, res) => {
  const { from, to, habit_id } = req.query as { from?: string; to?: string; habit_id?: string };

  const db = getDb();
  let query = `
    SELECT e.*, h.name as habit_name, h.icon as habit_icon
    FROM entries e
    LEFT JOIN habits h ON e.habit_id = h.id
    WHERE 1=1
  `;
  const params: (string | number)[] = [];

  if (from && to) {
    query += ' AND e.entry_date BETWEEN ? AND ?';
    params.push(from, to);
  }
  if (habit_id) {
    query += ' AND e.habit_id = ?';
    params.push(habit_id);
  }
  query += ' ORDER BY e.entry_date ASC, e.logged_at ASC';

  const entries = db.prepare(query).all(...params) as Array<{
    id: number;
    habit_name: string | null;
    habit_icon: string | null;
    raw_text: string;
    parsed_data: string | null;
    confirmation_message: string | null;
    weather_snapshot: string | null;
    logged_at: string;
    entry_date: string;
  }>;

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Habitos App';
  const sheet = workbook.addWorksheet('Registros');

  sheet.columns = [
    { header: 'Data', key: 'data', width: 12 },
    { header: 'Hora', key: 'hora', width: 8 },
    { header: 'Hábito', key: 'habito', width: 22 },
    { header: 'Descrição', key: 'descricao', width: 50 },
    { header: 'Duração (min)', key: 'duracao', width: 14 },
    { header: 'Quantidade', key: 'quantidade', width: 12 },
    { header: 'Temperatura (°C)', key: 'temperatura', width: 16 },
    { header: 'Clima', key: 'clima', width: 20 },
    { header: 'Nota IA', key: 'nota', width: 40 },
  ];

  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF22c55e' } };
  sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

  for (const entry of entries) {
    const parsed = entry.parsed_data ? JSON.parse(entry.parsed_data) as {
      extracted?: {
        duration_minutes?: number;
        quantity?: number;
        pages?: number;
        liters?: number;
      };
    } : null;
    const weather = entry.weather_snapshot ? JSON.parse(entry.weather_snapshot) as {
      temperature?: number;
      condition?: string;
    } : null;

    const time = entry.logged_at ? entry.logged_at.split('T')[1]?.substring(0, 5) || entry.logged_at.substring(11, 16) : '';

    sheet.addRow({
      data: entry.entry_date,
      hora: time,
      habito: entry.habit_icon ? `${entry.habit_icon} ${entry.habit_name || 'Geral'}` : entry.habit_name || 'Geral',
      descricao: entry.raw_text,
      duracao: parsed?.extracted?.duration_minutes || '',
      quantidade: parsed?.extracted?.quantity || parsed?.extracted?.pages || parsed?.extracted?.liters || '',
      temperatura: weather?.temperature || '',
      clima: weather?.condition || '',
      nota: entry.confirmation_message || '',
    });
  }

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="habitos-${new Date().toISOString().split('T')[0]}.xlsx"`);

  await workbook.xlsx.write(res);
});

export default router;
