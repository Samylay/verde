import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Plug, Check, AlertCircle, ExternalLink } from 'lucide-react';

export default function Integrations() {
  const [available, setAvailable] = useState({});
  const [connected, setConnected] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/integrations/available'),
      api.get('/integrations'),
    ]).then(([avail, conn]) => {
      setAvailable(avail.providers);
      setConnected(conn.integrations);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const connectedProviders = new Set(connected.map((c) => c.provider));

  const categoryLabels = {
    accounting: 'Accounting & Finance',
    ecommerce: 'E-Commerce',
    payments: 'Payments',
    energy: 'Energy & Utilities',
  };

  const grouped = {};
  Object.entries(available).forEach(([key, provider]) => {
    const cat = provider.category;
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push({ key, ...provider });
  });

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Integrations</h1>
        <p className="text-gray-600 text-sm">Connect your tools to auto-calculate emissions from financial and operational data</p>
      </div>

      <div className="card p-4 mb-6 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-800">How integrations work</p>
            <p className="text-xs text-blue-700 mt-1">
              We securely connect to your financial tools and categorize transactions to estimate Scope 3 emissions
              using EEIO (spend-based) methodology. Activity-based data is always more accurate when available.
            </p>
          </div>
        </div>
      </div>

      {Object.entries(grouped).map(([category, providers]) => (
        <div key={category} className="mb-8">
          <h2 className="text-lg font-semibold mb-3">{categoryLabels[category] || category}</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {providers.map((provider) => {
              const isConnected = connectedProviders.has(provider.key);
              return (
                <div key={provider.key} className={`card p-4 ${isConnected ? 'border-verde-200 bg-verde-50/50' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isConnected ? 'bg-verde-100 text-verde-600' : 'bg-gray-100 text-gray-500'}`}>
                        <Plug className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-medium">{provider.name}</h3>
                        <p className="text-xs text-gray-600 mt-0.5">{provider.description}</p>
                      </div>
                    </div>
                    {isConnected ? (
                      <span className="badge-green"><Check className="w-3 h-3 mr-1" /> Connected</span>
                    ) : (
                      <button className="btn-secondary text-xs">Connect</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
