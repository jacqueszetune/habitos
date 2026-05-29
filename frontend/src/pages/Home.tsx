import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { api, Entry, WeeklyStat } from '../api';
import SmartInput from '../components/SmartInput';
import EntryCard from '../components/EntryCard';
import WeatherWidget from '../components/WeatherWidget';

export default function Home() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [stats, setStats] = useState<WeeklyStat[]>([]);
  const [loading, setLoading] = useState(false);
  const [newEntryId, setNewEntryId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayLabel = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR });

  const loadEntries = useCallback(async () => {
    try {
      const [entriesData, statsData] = await Promise.all([
        api.entries.list({ date: today }),
        api.stats.weekly(),
      ]);
      setEntries(entriesData);
      setStats(statsData);
    } catch (err) {
      console.error(err);
    }
  }, [today]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const handleSubmit = async (text: string) => {
    setLoading(true);
    setError(null);
    try {
      let coords: { lat: number; lon: number } | undefined;
      if (navigator.geolocation) {
        await Promise.race([
          new Promise<void>((resolve) => {
            navigator.geolocation.getCurrentPosition(
              (pos) => { coords = { lat: pos.coords.latitude, lon: pos.coords.longitude }; resolve(); },
              () => resolve(),
              { timeout: 3000 }
            );
          }),
          new Promise<void>((resolve) => setTimeout(resolve, 5000)),
        ]);
      }
      const entry = await api.entries.create(text, coords);
      setEntries(prev => [entry, ...prev]);
      setNewEntryId(entry.id);
      await api.stats.weekly().then(setStats);
      setTimeout(() => setNewEntryId(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao registrar');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.entries.delete(id);
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  const pendingHabits = stats.filter(s => s.week_count === 0);

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 capitalize">{todayLabel}</h1>
          <p className="text-sm text-gray-400 mt-0.5">{entries.length} registro{entries.length !== 1 ? 's' : ''} hoje</p>
        </div>
        <WeatherWidget />
      </div>

      <SmartInput onSubmit={handleSubmit} loading={loading} />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
          ⚠️ {error}
        </div>
      )}

      {pendingHabits.length > 0 && entries.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <p className="text-sm font-medium text-amber-800 mb-1">💡 Lembrete para hoje</p>
          <p className="text-xs text-amber-700">
            Você ainda não registrou: {pendingHabits.map(h => `${h.icon} ${h.name}`).join(', ')}
          </p>
        </div>
      )}

      {entries.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Hoje</h2>
          {entries.map(entry => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onDelete={handleDelete}
              isNew={entry.id === newEntryId}
            />
          ))}
        </div>
      )}

      {entries.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-5xl mb-3">🌱</div>
          <p className="text-gray-500 font-medium">Nenhum registro ainda hoje</p>
          <p className="text-gray-400 text-sm mt-1">Escreva o que você fez acima!</p>
        </div>
      )}
    </div>
  );
}
