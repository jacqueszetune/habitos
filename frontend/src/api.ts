const BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';

export interface Habit {
  id: number;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  target_per_week: number;
  unit: string | null;
  active: number;
  created_at: string;
}

export interface Entry {
  id: number;
  habit_id: number | null;
  habit_name: string | null;
  habit_icon: string | null;
  habit_color: string | null;
  raw_text: string;
  parsed_data: string | null;
  confirmation_message: string | null;
  weather_snapshot: string | null;
  logged_at: string;
  entry_date: string;
}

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

export interface WeeklyStat {
  id: number;
  name: string;
  icon: string;
  color: string;
  target_per_week: number;
  unit: string | null;
  week_count: number;
  week_total_entries: number;
  streak: number;
  week_start: string;
  week_end: string;
}

export interface HeatmapDay {
  entry_date: string;
  count: number;
  habit_id: number | null;
}

export interface Insight {
  id: number;
  content: string;
  generated_at: string;
  period_start: string;
  period_end: string;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText })) as { error: string };
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  habits: {
    list: () => request<Habit[]>('/habits'),
    create: (data: Partial<Habit>) => request<Habit>('/habits', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Habit>) => request<Habit>(`/habits/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<{ ok: boolean }>(`/habits/${id}`, { method: 'DELETE' }),
  },
  entries: {
    list: (params: { date?: string; from?: string; to?: string; habit_id?: number }) => {
      const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]));
      return request<Entry[]>(`/entries?${qs}`);
    },
    create: (raw_text: string, coords?: { lat: number; lon: number }) =>
      request<Entry>('/entries', {
        method: 'POST',
        body: JSON.stringify({ raw_text, ...coords }),
      }),
    delete: (id: number) => request<{ ok: boolean }>(`/entries/${id}`, { method: 'DELETE' }),
  },
  weather: {
    get: (coords?: { lat: number; lon: number }) => {
      const qs = coords ? `?lat=${coords.lat}&lon=${coords.lon}` : '';
      return request<WeatherData>(`/weather${qs}`);
    },
  },
  stats: {
    weekly: () => request<WeeklyStat[]>('/stats/weekly'),
    heatmap: (params?: { habit_id?: number; from?: string; to?: string }) => {
      const qs = new URLSearchParams(Object.entries(params || {}).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]));
      return request<HeatmapDay[]>(`/stats/heatmap?${qs}`);
    },
  },
  insights: {
    list: () => request<Insight[]>('/insights'),
    generate: (params?: { period_start?: string; period_end?: string }) =>
      request<Insight>('/insights/generate', { method: 'POST', body: JSON.stringify(params || {}) }),
  },
  export: {
    download: (params: { from?: string; to?: string; habit_id?: number }) => {
      const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]));
      window.location.href = `${BASE}/export?${qs}`;
    },
  },
};
