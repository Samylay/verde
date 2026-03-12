import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Target, Plus, TrendingDown } from 'lucide-react';

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const loadGoals = async () => {
    setLoading(true);
    try {
      const data = await api.get('/goals');
      setGoals(data.goals);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadGoals(); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Reduction Goals</h1>
          <p className="text-gray-600 text-sm">Set and track science-based emission reduction targets</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Set Goal
        </button>
      </div>

      {/* Goal frameworks info */}
      <div className="card p-4 mb-6 bg-verde-50 border-verde-200">
        <div className="flex items-start gap-3">
          <Target className="w-5 h-5 text-verde-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-verde-800">Align with Science-Based Targets</p>
            <p className="text-xs text-verde-700 mt-1">
              The SBTi requires companies to set targets consistent with limiting warming to 1.5C.
              This typically means reducing Scope 1 + 2 emissions by 4.2% annually (absolute) or achieving net-zero by 2050.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>
      ) : goals.length === 0 ? (
        <div className="card p-12 text-center">
          <TrendingDown className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <h3 className="font-semibold text-gray-700 mb-1">No goals set yet</h3>
          <p className="text-sm text-gray-500 mb-4">Define your emission reduction targets to track progress</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary">Set Your First Goal</button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {goals.map((goal) => (
            <div key={goal.id} className="card p-6">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold">{goal.title}</h3>
                <span className={`badge ${goal.status === 'active' ? 'badge-green' : goal.status === 'achieved' ? 'badge-green' : 'badge-gray'}`}>
                  {goal.status}
                </span>
              </div>
              {goal.description && <p className="text-sm text-gray-600 mb-3">{goal.description}</p>}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Baseline ({goal.baseline_year})</span>
                  <p className="font-medium">{goal.baseline_value} tCO2e</p>
                </div>
                <div>
                  <span className="text-gray-500">Target ({goal.target_year})</span>
                  <p className="font-medium">{goal.target_value} tCO2e</p>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                  <span>Required reduction: {((1 - goal.target_value / goal.baseline_value) * 100).toFixed(0)}%</span>
                  {goal.framework && <span className="badge-green">{goal.framework}</span>}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-verde-500 h-2 rounded-full" style={{ width: '0%' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && <CreateGoalModal onClose={() => setShowCreate(false)} onSaved={loadGoals} />}
    </div>
  );
}

function CreateGoalModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    title: '', description: '', targetType: 'absolute_reduction',
    scope: '', baselineValue: '', baselineYear: '2024',
    targetValue: '', targetYear: '2030', framework: 'SBTi',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/goals', {
        ...form,
        scope: form.scope ? parseInt(form.scope) : null,
        baselineValue: parseFloat(form.baselineValue),
        baselineYear: parseInt(form.baselineYear),
        targetValue: parseFloat(form.targetValue),
        targetYear: parseInt(form.targetYear),
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-4">Set Reduction Goal</h2>
        {error && <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Goal Title</label>
            <input className="input" value={form.title} onChange={update('title')} required placeholder="e.g. 50% reduction by 2030" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={update('description')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Target Type</label>
              <select className="input" value={form.targetType} onChange={update('targetType')}>
                <option value="absolute_reduction">Absolute Reduction</option>
                <option value="intensity_reduction">Intensity Reduction</option>
                <option value="net_zero">Net Zero</option>
              </select>
            </div>
            <div>
              <label className="label">Framework</label>
              <select className="input" value={form.framework} onChange={update('framework')}>
                <option value="SBTi">SBTi</option>
                <option value="Paris-aligned">Paris-aligned</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Baseline Value (tCO2e)</label>
              <input type="number" step="any" className="input" value={form.baselineValue} onChange={update('baselineValue')} required />
            </div>
            <div>
              <label className="label">Baseline Year</label>
              <input type="number" className="input" value={form.baselineYear} onChange={update('baselineYear')} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Target Value (tCO2e)</label>
              <input type="number" step="any" className="input" value={form.targetValue} onChange={update('targetValue')} required />
            </div>
            <div>
              <label className="label">Target Year</label>
              <input type="number" className="input" value={form.targetYear} onChange={update('targetYear')} required />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Set Goal'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
