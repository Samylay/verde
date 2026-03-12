'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { Target, Plus } from 'lucide-react';

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const loadGoals = async () => {
    setLoading(true);
    try { const data = await api.get('/goals'); setGoals(data.goals); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadGoals(); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold">Reduction Goals</h1><p className="text-gray-600 text-sm">Set and track science-based emission reduction targets</p></div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> New Goal</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>
      ) : goals.length === 0 ? (
        <div className="card p-12 text-center">
          <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold mb-2">No goals yet</h3>
          <p className="text-gray-500 text-sm mb-4">Set your first reduction target aligned with SBTi or Paris Agreement pathways.</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary">Create Your First Goal</button>
        </div>
      ) : (
        <div className="grid gap-4">
          {goals.map((goal) => (
            <div key={goal.id} className="card p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{goal.title}</h3>
                  {goal.description && <p className="text-sm text-gray-600 mt-1">{goal.description}</p>}
                  <div className="flex gap-4 mt-3 text-sm text-gray-500">
                    <span>Baseline: {goal.baseline_value} tCO2e ({goal.baseline_year})</span>
                    <span>Target: {goal.target_value} tCO2e ({goal.target_year})</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {goal.framework && <span className="badge-green">{goal.framework}</span>}
                  <span className="badge-gray">{goal.target_type?.replace(/_/g, ' ')}</span>
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-verde-600 h-2 rounded-full" style={{ width: '0%' }} />
                </div>
                <p className="text-xs text-gray-500 mt-1">Progress tracking available after emission data is added</p>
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
  const [form, setForm] = useState({ title: '', description: '', targetType: 'absolute_reduction', baselineValue: '', baselineYear: new Date().getFullYear() - 1, targetValue: '', targetYear: 2030, framework: 'SBTi' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/goals', { ...form, baselineValue: parseFloat(form.baselineValue), targetValue: parseFloat(form.targetValue), baselineYear: parseInt(form.baselineYear), targetYear: parseInt(form.targetYear) });
      onSaved(); onClose();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-4">Create Reduction Goal</h2>
        {error && <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label">Goal Title</label><input className="input" value={form.title} onChange={update('title')} required placeholder="e.g. 50% reduction by 2030" /></div>
          <div><label className="label">Description</label><textarea className="input" rows={2} value={form.description} onChange={update('description')} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Target Type</label><select className="input" value={form.targetType} onChange={update('targetType')}><option value="absolute_reduction">Absolute Reduction</option><option value="intensity_reduction">Intensity Reduction</option><option value="net_zero">Net Zero</option></select></div>
            <div><label className="label">Framework</label><select className="input" value={form.framework} onChange={update('framework')}><option value="SBTi">SBTi</option><option value="Paris-aligned">Paris-aligned</option><option value="custom">Custom</option></select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Baseline (tCO2e)</label><input type="number" step="any" className="input" value={form.baselineValue} onChange={update('baselineValue')} required /></div>
            <div><label className="label">Baseline Year</label><input type="number" className="input" value={form.baselineYear} onChange={update('baselineYear')} required /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Target (tCO2e)</label><input type="number" step="any" className="input" value={form.targetValue} onChange={update('targetValue')} required /></div>
            <div><label className="label">Target Year</label><input type="number" className="input" value={form.targetYear} onChange={update('targetYear')} required /></div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Creating...' : 'Create Goal'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
