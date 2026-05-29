import { Entry } from '../api';

interface EntryCardProps {
  entry: Entry;
  onDelete?: (id: number) => void;
  isNew?: boolean;
}

interface ParsedData {
  extracted?: {
    duration_minutes?: number;
    quantity?: number;
    activity_type?: string;
    time?: string;
    weight_kg?: number;
    pages?: number;
    liters?: number;
    quality?: number;
  };
  confidence?: number;
}

function formatTime(loggedAt: string): string {
  try {
    const d = new Date(loggedAt);
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return loggedAt.substring(11, 16);
  }
}

function MetricBadge({ label, value }: { label: string; value: string | number }) {
  return (
    <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">
      {label}: <strong>{value}</strong>
    </span>
  );
}

export default function EntryCard({ entry, onDelete, isNew }: EntryCardProps) {
  const parsed: ParsedData | null = entry.parsed_data ? JSON.parse(entry.parsed_data) as ParsedData : null;
  const extracted = parsed?.extracted;
  const habitColor = entry.habit_color || '#22c55e';

  return (
    <div className={`card relative transition-all ${isNew ? 'ring-2 ring-primary-400 ring-offset-1' : ''}`}>
      <div className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
          style={{ backgroundColor: `${habitColor}20` }}
        >
          {entry.habit_icon || '📝'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: `${habitColor}20`, color: habitColor }}
            >
              {entry.habit_name || 'Geral'}
            </span>
            <span className="text-xs text-gray-400">{formatTime(entry.logged_at)}</span>
          </div>
          <p className="text-sm text-gray-700 mt-1 leading-relaxed">{entry.raw_text}</p>

          {extracted && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {extracted.duration_minutes && (
                <MetricBadge label="⏱" value={`${extracted.duration_minutes} min`} />
              )}
              {extracted.activity_type && (
                <MetricBadge label="🏃" value={extracted.activity_type} />
              )}
              {extracted.pages && (
                <MetricBadge label="📖" value={`${extracted.pages} págs`} />
              )}
              {extracted.liters && (
                <MetricBadge label="💧" value={`${extracted.liters}L`} />
              )}
              {extracted.weight_kg && (
                <MetricBadge label="⚖️" value={`${extracted.weight_kg}kg`} />
              )}
              {extracted.time && (
                <MetricBadge label="🕐" value={extracted.time} />
              )}
            </div>
          )}

          {entry.confirmation_message && (
            <p className="text-xs text-primary-600 font-medium mt-2">{entry.confirmation_message}</p>
          )}
        </div>

        {onDelete && (
          <button
            onClick={() => onDelete(entry.id)}
            className="text-gray-300 hover:text-red-400 transition-colors p-1 flex-shrink-0"
            title="Excluir"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
