import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { FileText, Plus, Download, Eye } from 'lucide-react';

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const loadReports = async () => {
    setLoading(true);
    try {
      const data = await api.get('/reports');
      setReports(data.reports);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadReports(); }, []);

  const statusBadge = (status) => {
    if (status === 'published') return 'badge-green';
    if (status === 'review') return 'badge-yellow';
    return 'badge-gray';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-gray-600 text-sm">Generate and manage sustainability reports</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Report
        </button>
      </div>

      {/* Report templates */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        {[
          { type: 'annual', title: 'Annual Sustainability Report', framework: 'GRI', desc: 'Comprehensive annual disclosure with GRI-aligned structure' },
          { type: 'csrd', title: 'CSRD / ESRS Report', framework: 'CSRD', desc: 'EU Corporate Sustainability Reporting Directive compliance' },
          { type: 'quarterly', title: 'Quarterly Update', framework: 'Custom', desc: 'Lightweight quarterly emissions summary for stakeholders' },
        ].map(({ type, title, framework, desc }) => (
          <div key={type} className="card p-4 hover:border-verde-300 transition-colors cursor-pointer" onClick={() => setShowCreate(true)}>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-verde-50 text-verde-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-medium text-sm">{title}</h3>
                <span className="badge-green text-xs mt-1">{framework}</span>
                <p className="text-xs text-gray-500 mt-1">{desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Reports list */}
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-4 py-3 font-medium text-gray-600">Report</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Period</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Created</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-8 text-gray-400">Loading...</td></tr>
            ) : reports.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-400">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No reports yet</p>
                <button onClick={() => setShowCreate(true)} className="text-verde-600 text-sm hover:underline mt-1">Create your first report</button>
              </td></tr>
            ) : reports.map((r) => (
              <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{r.title}</td>
                <td className="px-4 py-3 capitalize">{r.report_type}</td>
                <td className="px-4 py-3 text-gray-600">{r.reporting_year || `${r.period_start} - ${r.period_end}`}</td>
                <td className="px-4 py-3"><span className={statusBadge(r.status)}>{r.status}</span></td>
                <td className="px-4 py-3 text-gray-600">{new Date(r.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button className="text-gray-400 hover:text-gray-600"><Eye className="w-4 h-4" /></button>
                    <button className="text-gray-400 hover:text-gray-600"><Download className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreate && <CreateReportModal onClose={() => setShowCreate(false)} onSaved={loadReports} />}
    </div>
  );
}

function CreateReportModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    title: '', reportType: 'annual', reportingYear: new Date().getFullYear(),
    periodStart: '', periodEnd: '', framework: 'GRI',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/reports', form);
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
      <div className="bg-white rounded-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold mb-4">Create Report</h2>
        {error && <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input" value={form.title} onChange={update('title')} required placeholder="e.g. 2025 Annual Sustainability Report" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Type</label>
              <select className="input" value={form.reportType} onChange={update('reportType')}>
                <option value="annual">Annual</option>
                <option value="quarterly">Quarterly</option>
                <option value="csrd">CSRD</option>
                <option value="gri">GRI</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div>
              <label className="label">Framework</label>
              <select className="input" value={form.framework} onChange={update('framework')}>
                <option value="GRI">GRI Standards</option>
                <option value="CSRD">CSRD / ESRS</option>
                <option value="CDP">CDP</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Period Start</label>
              <input type="date" className="input" value={form.periodStart} onChange={update('periodStart')} />
            </div>
            <div>
              <label className="label">Period End</label>
              <input type="date" className="input" value={form.periodEnd} onChange={update('periodEnd')} />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Creating...' : 'Create Report'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
