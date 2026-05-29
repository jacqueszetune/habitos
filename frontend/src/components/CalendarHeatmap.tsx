import { format, subDays, eachDayOfInterval, getDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { HeatmapDay } from '../api';

interface CalendarHeatmapProps {
  data: HeatmapDay[];
  days?: number;
}

const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function getColor(count: number): string {
  if (count === 0) return 'bg-gray-100';
  if (count === 1) return 'bg-primary-200';
  if (count === 2) return 'bg-primary-300';
  if (count === 3) return 'bg-primary-400';
  return 'bg-primary-500';
}

export default function CalendarHeatmap({ data, days = 56 }: CalendarHeatmapProps) {
  const today = new Date();
  const start = subDays(today, days - 1);

  const allDays = eachDayOfInterval({ start, end: today });

  const countByDate = new Map<string, number>();
  for (const d of data) {
    const existing = countByDate.get(d.entry_date) || 0;
    countByDate.set(d.entry_date, existing + d.count);
  }

  const firstDayOfWeek = getDay(start);
  const paddedDays = [
    ...Array(firstDayOfWeek).fill(null),
    ...allDays,
  ];

  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < paddedDays.length; i += 7) {
    weeks.push(paddedDays.slice(i, i + 7));
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1">
        <div className="flex flex-col gap-1 pt-6">
          {DAY_LABELS.map((d, i) => (
            <div key={i} className="h-4 text-xs text-gray-400 leading-none flex items-center w-6">
              {i % 2 === 1 ? d.slice(0, 3) : ''}
            </div>
          ))}
        </div>
        <div className="flex gap-1">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              <div className="h-5 text-xs text-gray-400 text-center">
                {week[0] ? format(week[0], 'MMM', { locale: ptBR }).slice(0, 3) : ''}
              </div>
              {week.map((day, di) => {
                if (!day) return <div key={di} className="w-4 h-4" />;
                const dateStr = format(day, 'yyyy-MM-dd');
                const count = countByDate.get(dateStr) || 0;
                const isToday = dateStr === format(today, 'yyyy-MM-dd');
                return (
                  <div
                    key={di}
                    title={`${format(day, 'dd/MM')}: ${count} registro${count !== 1 ? 's' : ''}`}
                    className={`w-4 h-4 rounded-sm ${getColor(count)} ${isToday ? 'ring-1 ring-primary-500 ring-offset-1' : ''}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-1.5 mt-2 justify-end">
        <span className="text-xs text-gray-400">Menos</span>
        {[0, 1, 2, 3, 4].map(n => (
          <div key={n} className={`w-3 h-3 rounded-sm ${getColor(n)}`} />
        ))}
        <span className="text-xs text-gray-400">Mais</span>
      </div>
    </div>
  );
}
