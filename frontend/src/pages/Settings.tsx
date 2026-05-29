import { useState, useEffect } from 'react';
import { api, Habit } from '../api';

const COLORS = ['#22c55e', '#3b82f6', '#8b5cf6', '#f59e0b', '#06b6d4', '#ef4444', '#f97316', '#ec4899'];
const ICONS = ['🏃', '🚴', '🏋️', '🧘', '📚', '💧', '🥗', '🌅', '😴', '💊', '🎯', '⭐', '🎵', '✍️', '🧠'];

interface HabitFormData {
  name: string;
  description: string;
  icon: string;
  color: string;
  target_per_week: number;
  unit: string;
}

const DEFAULT_FORM: HabitFormData = {
  name: '',
  description: '',
  icon: '✅',
  color: '#22c55e',
  target_per_week: 3,
  unit: '',
};

export default function Settings() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<HabitFormData>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.habits.list().then(setHabits).finally(() => setLoading(false));
  }, []);

  const openNew = () => {
    setForm(DEFAULT_FORM);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (habit: Habit) => {
    setForm({
      name: habit.name,
      description: habit.description || '',
      icon: habit.icon,
      color: habit.color,
      target_per_week: habit.target_per_week,
      unit: habit.unit || '',
    });
    setEditingId(habit.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editingId) {
        const updated = await api.habits.update(editingId, form);
        setHabits(prev => prev.map(h => h.id === editingId ? updated : h));
      } else {
        const created = await api.habits.create(form);
        setHabits(prev => [...prev, created]);
      }
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Excluir este hábito? Os registros serão mantidos.')) return;
    await api.habits.delete(id);
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  if (loading) {
    return (
      <div className="px-4 pt-6 space-y-3">
        <div className="h-7 bg-gray-100 rounded-lg w-48 animate-pulse" />
        {[1, 2, 3].map(i => <div key={i} className="card h-16 animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Hábitos</h1>
        <button onClick={openNew} className="btn-primary text-sm">+ Novo</button>
      </div>

      <div className="space-y-2">
        {habits.map(habit => (
          <div key={habit.id} className="card flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
              style={{ backgroundColor: `${habit.color}20` }}
            >
              {habit.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-800 text-sm">{habit.name}</p>
              <p className="text-xs text-gray-400">
                {habit.target_per_week}x/semana{habit.unit ? ` · ${habit.unit}` : ''}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => openEdit(habit)}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                ✏️
              </button>
              <button
                onClick={() => handleDelete(habit.id)}
                className="p-2 text-gray-300 hover:text-red-400 transition-colors"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">
                  {editingId ? 'Editar Hábito' : 'Novo Hábito'}
                </h2>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 p-1">✕</button>
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1 block">Nome *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Ex: Meditação"
                  className="input-text"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1 block">Descrição</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Opcional"
                  className="input-text"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-2 block">Ícone</label>
                <div className="flex flex-wrap gap-2">
                  {ICONS.map(icon => (
                    <button
                      key={icon}
                      onClick={() => setForm(f => ({ ...f, icon }))}
                      className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all ${form.icon === icon ? 'bg-primary-100 ring-2 ring-primary-400' : 'bg-gray-100 hover:bg-gray-200'}`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-2 block">Cor</label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setForm(f => ({ ...f, color }))}
                      className={`w-8 h-8 rounded-full transition-all ${form.color === color ? 'ring-2 ring-offset-1 ring-gray-400 scale-110' : 'hover:scale-105'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Frequência (dias/semana)</label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={form.target_per_week}
                    onChange={e => setForm(f => ({ ...f, target_per_week: parseInt(e.target.value) || 1 }))}
                    className="input-text"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Unidade</label>
                  <input
                    type="text"
                    value={form.unit}
                    onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
                    placeholder="min, páginas..."
                    className="input-text"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={!form.name.trim() || saving}
                  className="btn-primary flex-1"
                >
                  {saving ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
