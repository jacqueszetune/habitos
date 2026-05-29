import { useState, useEffect } from 'react';
import { format, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { api, Insight } from '../api';

function InsightCard({ insight }: { insight: Insight }) {
  const generatedAt = format(new Date(insight.generated_at), "d 'de' MMMM 'às' HH:mm", { locale: ptBR });

  return (
    <div className="card space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-xl">✨</span>
        <div>
          <p className="text-xs text-gray-400">{generatedAt}</p>
          <p className="text-xs text-gray-500">
            {insight.period_start} → {insight.period_end}
          </p>
        </div>
      </div>
      <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
        {insight.content}
      </div>
    </div>
  );
}

export default function Insights() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [periodStart, setPeriodStart] = useState(format(subDays(new Date(), 7), 'yyyy-MM-dd'));
  const [periodEnd, setPeriodEnd] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    api.insights.list()
      .then(setInsights)
      .finally(() => setFetching(false));
  }, []);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const insight = await api.insights.generate({ period_start: periodStart, period_end: periodEnd });
      setInsights(prev => [insight, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao gerar insights');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Insights de IA</h1>

      <div className="card space-y-3">
        <p className="text-sm text-gray-600">
          Gere uma análise personalizada da sua jornada com base nos seus registros.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">De</label>
            <input
              type="date"
              value={periodStart}
              onChange={e => setPeriodStart(e.target.value)}
              className="input-text text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Até</label>
            <input
              type="date"
              value={periodEnd}
              onChange={e => setPeriodEnd(e.target.value)}
              className="input-text text-sm"
            />
          </div>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Gerando análise...
            </>
          ) : (
            <>✨ Gerar Insights com IA</>
          )}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>

      {fetching ? (
        <div className="space-y-3">
          {[1, 2].map(i => <div key={i} className="card h-32 animate-pulse" />)}
        </div>
      ) : insights.length > 0 ? (
        <div className="space-y-3">
          {insights.map(i => <InsightCard key={i.id} insight={i} />)}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-5xl mb-3">🧠</div>
          <p className="text-gray-500 font-medium">Nenhum insight ainda</p>
          <p className="text-gray-400 text-sm mt-1">Registre seus hábitos e gere sua primeira análise!</p>
        </div>
      )}
    </div>
  );
}
