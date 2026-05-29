import { Router } from 'express';
import { fetchWeather } from '../services/weather';

const router = Router();

router.get('/', async (req, res) => {
  const lat = req.query.lat ? parseFloat(req.query.lat as string) : -23.5505;
  const lon = req.query.lon ? parseFloat(req.query.lon as string) : -46.6333;

  try {
    const weather = await fetchWeather(lat, lon);
    res.json(weather);
  } catch (err) {
    console.error('Weather error:', err);
    res.status(503).json({ error: 'Não foi possível obter clima' });
  }
});

export default router;
