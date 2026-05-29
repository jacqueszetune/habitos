import { WeeklyStat } from '../api';

interface HabitProgressProps {
  stat: WeeklyStat;
}

export default function HabitProgress({ stat }: HabitProgressProps) {
  const pct = Math.min((stat.week_count / stat.target_per_week) * 100, 100);
  const done = stat.week_count >= stat.target_per_week;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{stat.icon}</span>
          <span className="text-sm font-medium text-gray-700">{stat.name}</span>
          {done && <span className="text-xs bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded-full font-semibold">✓ Meta!</span>}
        </div>
        <div className="flex items-center gap-2">
          {stat.streak > 0 && (
            <span className="text-xs text-orange-500 font-medium">🔥 {stat.streak}</span>
          )}
          <span className="text-sm font-semibold text-gray-800">
            {stat.week_count}/{stat.target_per_week}
          </span>
        </div>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: done ? stat.color : '#94a3b8' }}
        />
      </div>
      <p className="text-xs text-gray-400">
        {done
          ? 'Meta semanal atingida! 🎉'
          : `${stat.target_per_week - stat.week_count} dia${stat.target_per_week - stat.week_count !== 1 ? 's' : ''} para a meta`}
      </p>
    </div>
  );
}
