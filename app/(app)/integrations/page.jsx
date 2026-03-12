'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { Plug, Plus, Trash2 } from 'lucide-react';

export default function Integrations() {
  const [integrations, setIntegrations] = useState([]);
  const [providers, setProviders] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [integ, avail] = await Promise.all([api.get('/integrations'), api.get('/integrations/available')]);
      setIntegrations(integ.integrations);
      setProviders(avail.providers);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const connect = async (provider) => {
    try { await api.post('/integrations', { provider }); load(); }
    catch (err) { alert(err.message); }
  };

  const disconnect = async (id) => {
    if (!confirm('Remove this integration?')) return;
    try { await api.delete(`/integrations/${id}`); load(); }
    catch (err) { alert(err.message); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>;

  const connectedProviders = integrations.map((i) => i.provider);

  return (
    <div>
      <div className="mb-8"><h1 className="text-2xl font-bold">Integrations</h1><p className="text-gray-600 text-sm">Connect your tools to auto-import emission data</p></div>

      {integrations.length > 0 && (
        <div className="mb-8">
          <h2 className="font-semibold mb-4">Connected</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {integrations.map((i) => (
              <div key={i.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{providers[i.provider]?.name || i.provider}</p>
                  <p className="text-xs text-gray-500">Status: {i.status} {i.last_sync_at && `| Last sync: ${new Date(i.last_sync_at).toLocaleDateString()}`}</p>
                </div>
                <button onClick={() => disconnect(i.id)} className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 className="font-semibold mb-4">Available Integrations</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(providers).filter(([key]) => !connectedProviders.includes(key)).map(([key, p]) => (
          <div key={key} className="card p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-verde-50 text-verde-600 rounded-lg flex items-center justify-center flex-shrink-0"><Plug className="w-5 h-5" /></div>
              <div className="flex-1">
                <h3 className="font-medium text-sm">{p.name}</h3>
                <span className="badge-gray text-xs">{p.category}</span>
                <p className="text-xs text-gray-500 mt-1">{p.description}</p>
              </div>
            </div>
            <button onClick={() => connect(key)} className="btn-secondary w-full mt-4 flex items-center justify-center gap-2"><Plus className="w-4 h-4" /> Connect</button>
          </div>
        ))}
      </div>
    </div>
  );
}
