import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { getDb } from './db';
import habitsRouter from './routes/habits';
import entriesRouter from './routes/entries';
import weatherRouter from './routes/weather';
import insightsRouter from './routes/insights';
import exportRouter from './routes/export';
import statsRouter from './routes/stats';

if (!process.env.ANTHROPIC_API_KEY) {
  if (process.env.NODE_ENV === 'production') {
    console.error('❌ ANTHROPIC_API_KEY não configurada. Crie um arquivo .env com sua chave.');
    process.exit(1);
  } else {
    console.warn('⚠️  ANTHROPIC_API_KEY não configurada. Funcionalidades de IA estarão desativadas.');
  }
}

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = process.env.FRONTEND_URL
  ? [process.env.FRONTEND_URL]
  : true;
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

getDb();

app.use('/api/habits', habitsRouter);
app.use('/api/entries', entriesRouter);
app.use('/api/weather', weatherRouter);
app.use('/api/insights', insightsRouter);
app.use('/api/export', exportRouter);
app.use('/api/stats', statsRouter);

if (process.env.NODE_ENV !== 'production') {
  const distPath = path.join(__dirname, '../../frontend/dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`✅ Habitos backend rodando na porta ${PORT}`);
});
