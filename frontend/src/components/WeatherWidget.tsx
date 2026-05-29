import { useEffect, useState } from 'react';
import { api, WeatherData } from '../api';

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (pos) => {
              const data = await api.weather.get({ lat: pos.coords.latitude, lon: pos.coords.longitude });
              setWeather(data);
              setLoading(false);
            },
            async () => {
              const data = await api.weather.get();
              setWeather(data);
              setLoading(false);
            },
            { timeout: 5000 }
          );
        } else {
          const data = await api.weather.get();
          setWeather(data);
          setLoading(false);
        }
      } catch {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <div className="h-8 w-40 bg-gray-100 rounded-lg animate-pulse" />;
  }

  if (!weather) return null;

  return (
    <div className="flex items-center gap-3 text-sm text-gray-600">
      <span className="text-2xl">{weather.icon}</span>
      <div>
        <span className="font-semibold text-gray-800">{weather.temperature}°C</span>
        <span className="mx-1 text-gray-400">·</span>
        <span>{weather.condition}</span>
        <div className="text-xs text-gray-400">
          ↑{weather.temperature_max}° ↓{weather.temperature_min}° · 💧{weather.humidity}%
        </div>
      </div>
    </div>
  );
}
