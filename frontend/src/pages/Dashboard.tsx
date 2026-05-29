import { useState, useEffect } from 'react';
import { format, subDays } from 'date-fns';
import { api, WeeklyStat, HeatmapDay } from '../api';
import HabitProgress from '../components/HabitProgress';
import CalendarHeatmap from '../components/CalendarHeatmap';

export default function Dashboard() {
  const [stats, setStats] = useState<WeeklyStat[]>([]);
  const [heatmap, setHeatmap] = useState<HeatmapDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportFrom, setExportFrom] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
  const [exportTo, setExportTo] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    Promise.all([api.stats.weekly(), api.stats.heatmap()])
      .then(([s, h]) => { setStats(s); setHeatmap(h); })
      .finally(() => setLoading(false));
  }, []);

  const totalThisWeek = stats.reduce((acc, s) => acc + s.week_count, 0);
  const goalsHit = stats.filter(s => s.week_count >= s.target_per_week).length;
  const bestStreak = Math.max(...stats.map(s => s.streak), 0);

  if (loading) {
    return (
      <div className="px-4 pt-6 space-y-4">
        <div className="h-7 bg-gray-100 rounded-lg w-48 animate-pulse" />
        {[1, 2, 3].map(i => <div key={i} className="card h-20 animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Progresso</h1>

      <div className="grid grid-cols-3 gap-3">
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary-600">{totalThisWeek}</div>
          <div className="text-xs text-gray-500 mt-0.5">registros esta semana</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary-600">{goalsHit}</div>
          <div className="text-xs text-gray-500 mt-0.5">metas atingidas</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-orange-500">🔥{bestStreak}</div>
          <div className="text-xs text-gray-500 mt-0.5">maior sequência</div>
        </div>
      </div>

      <div className="card space-y-5">
        <h2 className="text-base font-semibold text-gray-800">Esta semana</h2>
        {stats.map(stat => (
          <HabitProgress key={stat.id} stat={stat} />
        ))}
      </div>

      <div className="card">
        <h2 className="text-base font-semibold text-gray-800 mb-3">Histórico (últimos 56 dias)</h2>
        <CalendarHeatmap data={heatmap} days={56} />
      </div>

      <div className="card space-y-3">
        <h2 className="text-base font-semibold text-gray-800">Exportar para Excel</h2>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">De</label>
            <input
              type="date"
              value={exportFrom}
              onChange={e => setExportFrom(e.target.value)}
              className="input-text text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Até</label>
            <input
              type="date"
              value={exportTo}
              onChange={e => setExportTo(e.target.value)}
              className="input-text text-sm"
            />
          </div>
        </div>
        <button
          onClick={() => api.export.download({ from: exportFrom, to: exportTo })}
          className="btn-secondary w-full flex items-center justify-center gap-2"
        >
          <span>📊</span>
          <span>Baixar Excel</span>
        </button>
      </div>
    </div>
  );
}
