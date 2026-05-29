import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = process.env.DB_PATH || './habitos.db';

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(path.resolve(DB_PATH));
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    migrate(db);
    seed(db);
  }
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS habits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      icon TEXT,
      color TEXT DEFAULT '#22c55e',
      target_per_week INTEGER DEFAULT 3,
      unit TEXT,
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id INTEGER REFERENCES habits(id),
      raw_text TEXT NOT NULL,
      parsed_data TEXT,
      confirmation_message TEXT,
      weather_snapshot TEXT,
      logged_at TEXT DEFAULT (datetime('now')),
      entry_date TEXT
    );

    CREATE TABLE IF NOT EXISTS weather_cache (
      date TEXT PRIMARY KEY,
      data TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS insights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      generated_at TEXT DEFAULT (datetime('now')),
      period_start TEXT,
      period_end TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(entry_date);
    CREATE INDEX IF NOT EXISTS idx_entries_habit ON entries(habit_id);
  `);
}

function seed(db: Database.Database) {
  const count = (db.prepare('SELECT COUNT(*) as c FROM habits').get() as { c: number }).c;
  if (count > 0) return;

  const defaultHabits = [
    { name: 'Atividade Física', description: 'Exercícios, caminhadas, academia e esportes', icon: '🏃', color: '#22c55e', target_per_week: 3, unit: 'minutos' },
    { name: 'Acordar Cedo', description: 'Acordar antes das 7h da manhã', icon: '🌅', color: '#f59e0b', target_per_week: 5, unit: 'hora' },
    { name: 'Alimentação Saudável', description: 'Refeições equilibradas, evitar ultraprocessados', icon: '🥗', color: '#06b6d4', target_per_week: 5, unit: 'refeições' },
    { name: 'Leitura', description: 'Livros, artigos e conteúdo educativo', icon: '📚', color: '#8b5cf6', target_per_week: 4, unit: 'páginas' },
    { name: 'Hidratação', description: 'Tomar água ao longo do dia', icon: '💧', color: '#3b82f6', target_per_week: 7, unit: 'litros' },
  ];

  const insert = db.prepare(
    'INSERT INTO habits (name, description, icon, color, target_per_week, unit) VALUES (@name, @description, @icon, @color, @target_per_week, @unit)'
  );
  const insertMany = db.transaction((habits: typeof defaultHabits) => {
    for (const h of habits) insert.run(h);
  });
  insertMany(defaultHabits);
}
