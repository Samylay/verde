import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Plus, Upload, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Emissions() {
  const [entries, setEntries] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ scope: '', startDate: '', endDate: '' });
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadEntries = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 25, ...filters };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const data = await api.get('/emissions', params);
      setEntries(data.entries);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadEntries(); }, [page, filters]);

  const totalPages = Math.ceil(total / 25);

  const scopeColor = (scope) => {
    if (scope === 1) return 'badge-yellow';
    if (scope === 2) return 'badge bg-blue-100 text-blue-800';
    return 'badge bg-purple-100 text-purple-800';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Emissions</h1>
          <p className="text-gray-600 text-sm">Track and manage your carbon footprint data</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowImport(true)} className="btn-secondary flex items-center gap-2">
            <Upload className="w-4 h-4" /> Import CSV
          </button>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Entry
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="label">Scope</label>
            <select className="input w-auto" value={filters.scope} onChange={(e) => setFilters({ ...filters, scope: e.target.value })}>
              <option value="">All Scopes</option>
              <option value="1">Scope 1</option>
              <option value="2">Scope 2</option>
              <option value="3">Scope 3</option>
            </select>
          </div>
          <div>
            <label className="label">From</label>
            <input type="date" className="input w-auto" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
          </div>
          <div>
            <label className="label">To</label>
            <input type="date" className="input w-auto" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
          </div>
          <button onClick={() => setFilters({ scope: '', startDate: '', endDate: '' })} className="text-sm text-gray-500 hover:text-gray-700">
            Clear filters
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-600">Scope</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Period</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Activity</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">CO2e (kg)</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Quality</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">Loading...</td></tr>
              ) : entries.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">
                  <p className="mb-2">No emission entries yet</p>
                  <button onClick={() => setShowAdd(true)} className="text-verde-600 hover:underline">Add your first entry</button>
                </td></tr>
              ) : entries.map((e) => (
                <tr key={e.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3"><span className={scopeColor(e.scope)}>Scope {e.scope}</span></td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{e.category_name}</div>
                    {e.subcategory && <div className="text-xs text-gray-500">{e.subcategory}</div>}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(e.period_start).toLocaleDateString()} - {new Date(e.period_end).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">{e.activity_value.toLocaleString()} {e.activity_unit}</td>
                  <td className="px-4 py-3 text-right font-medium">{e.co2e_kg.toLocaleString(undefined, { maximumFractionDigits: 1 })}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${e.data_quality === 'measured' ? 'badge-green' : e.data_quality === 'calculated' ? 'badge-yellow' : 'badge-gray'}`}>
                      {e.data_quality}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <span className="text-sm text-gray-600">{total} entries</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary p-2">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-sm">Page {page} of {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary p-2">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Entry Modal */}
      {showAdd && <AddEntryModal onClose={() => setShowAdd(false)} onSaved={loadEntries} />}
      {showImport && <ImportModal onClose={() => setShowImport(false)} onSaved={loadEntries} />}
    </div>
  );
}

function AddEntryModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    categoryId: '', periodStart: '', periodEnd: '',
    activityValue: '', activityUnit: '', emissionFactor: '',
    dataQuality: 'estimated', notes: '',
  });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // In a real app, fetch categories from the API
    // For now, we'll just provide inline data
  }, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/emissions', {
        ...form,
        activityValue: parseFloat(form.activityValue),
        emissionFactor: parseFloat(form.emissionFactor),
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
        <h2 className="text-lg font-semibold mb-4">Add Emission Entry</h2>
        {error && <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Period Start</label>
              <input type="date" className="input" value={form.periodStart} onChange={update('periodStart')} required />
            </div>
            <div>
              <label className="label">Period End</label>
              <input type="date" className="input" value={form.periodEnd} onChange={update('periodEnd')} required />
            </div>
          </div>
          <div>
            <label className="label">Category ID</label>
            <input className="input" value={form.categoryId} onChange={update('categoryId')} required placeholder="UUID of emission category" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Activity Value</label>
              <input type="number" step="any" className="input" value={form.activityValue} onChange={update('activityValue')} required />
            </div>
            <div>
              <label className="label">Unit</label>
              <input className="input" value={form.activityUnit} onChange={update('activityUnit')} required placeholder="kWh, liters, km..." />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Emission Factor (kg CO2e/unit)</label>
              <input type="number" step="any" className="input" value={form.emissionFactor} onChange={update('emissionFactor')} required />
            </div>
            <div>
              <label className="label">Data Quality</label>
              <select className="input" value={form.dataQuality} onChange={update('dataQuality')}>
                <option value="measured">Measured</option>
                <option value="calculated">Calculated</option>
                <option value="estimated">Estimated</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={update('notes')} />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Add Entry'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ImportModal({ onClose, onSaved }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const data = await api.uploadCSV('/emissions/import', file);
      setResult(data);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-4">Import CSV</h2>
        {error && <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm mb-4">{error}</div>}
        {result ? (
          <div className="text-center py-4">
            <div className="text-verde-600 text-4xl font-bold mb-2">{result.imported}</div>
            <p className="text-gray-600">entries imported successfully</p>
            <p className="text-sm text-gray-500 mt-1">Total: {(result.totalCo2eKg / 1000).toFixed(2)} tCO2e</p>
            <button onClick={onClose} className="btn-primary mt-4">Done</button>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-600 mb-4">
              Upload a CSV with columns: category_id, period_start, period_end, activity_value, activity_unit, emission_factor
            </p>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files[0])}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-verde-50 file:text-verde-700 hover:file:bg-verde-100"
            />
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={onClose} className="btn-secondary">Cancel</button>
              <button onClick={handleUpload} className="btn-primary" disabled={!file || uploading}>
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
