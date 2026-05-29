import { getDb } from '../db';
import { format } from 'date-fns';

const WMO_CODES: Record<number, { label: string; icon: string }> = {
  0: { label: 'Céu limpo', icon: '☀️' },
  1: { label: 'Principalmente limpo', icon: '🌤️' },
  2: { label: 'Parcialmente nublado', icon: '⛅' },
  3: { label: 'Nublado', icon: '☁️' },
  45: { label: 'Neblina', icon: '🌫️' },
  48: { label: 'Neblina com geada', icon: '🌫️' },
  51: { label: 'Garoa leve', icon: '🌦️' },
  53: { label: 'Garoa moderada', icon: '🌦️' },
  55: { label: 'Garoa intensa', icon: '🌧️' },
  61: { label: 'Chuva leve', icon: '🌧️' },
  63: { label: 'Chuva moderada', icon: '🌧️' },
  65: { label: 'Chuva forte', icon: '⛈️' },
  71: { label: 'Neve leve', icon: '🌨️' },
  80: { label: 'Pancadas leves', icon: '🌦️' },
  81: { label: 'Pancadas moderadas', icon: '🌧️' },
  82: { label: 'Pancadas fortes', icon: '⛈️' },
  95: { label: 'Tempestade', icon: '⛈️' },
  99: { label: 'Tempestade com granizo', icon: '⛈️' },
};

export interface WeatherData {
  temperature: number;
  temperature_max: number;
  temperature_min: number;
  condition: string;
  icon: string;
  humidity: number;
  wind_speed: number;
  precipitation: number;
  date: string;
}

export async function fetchWeather(lat = -23.5505, lon = -46.6333): Promise<WeatherData> {
  const today = format(new Date(), 'yyyy-MM-dd');
  const db = getDb();

  const cacheKey = `${today}|${Math.round(lat * 10)}|${Math.round(lon * 10)}`;
  const cached = db.prepare('SELECT data FROM weather_cache WHERE date = ?').get(cacheKey) as { data: string } | undefined;
  if (cached) {
    return JSON.parse(cached.data) as WeatherData;
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation&daily=temperature_2m_max,temperature_2m_min&timezone=America%2FSao_Paulo&forecast_days=1`;

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Weather API error: ${response.status}`);

  const data = await response.json() as {
    current: {
      temperature_2m: number;
      relative_humidity_2m: number;
      weather_code: number;
      wind_speed_10m: number;
      precipitation: number;
    };
    daily: {
      temperature_2m_max: number[];
      temperature_2m_min: number[];
    };
  };

  const wmo = WMO_CODES[data.current.weather_code] || { label: 'Desconhecido', icon: '🌡️' };
  const weather: WeatherData = {
    temperature: Math.round(data.current.temperature_2m),
    temperature_max: Math.round(data.daily.temperature_2m_max[0]),
    temperature_min: Math.round(data.daily.temperature_2m_min[0]),
    condition: wmo.label,
    icon: wmo.icon,
    humidity: data.current.relative_humidity_2m,
    wind_speed: Math.round(data.current.wind_speed_10m),
    precipitation: data.current.precipitation,
    date: today,
  };

  db.prepare('INSERT OR REPLACE INTO weather_cache (date, data) VALUES (?, ?)').run(cacheKey, JSON.stringify(weather));

  return weather;
}
