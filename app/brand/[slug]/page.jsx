'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Leaf } from 'lucide-react';

export default function PublicProfile({ params }) {
  const { slug } = use(params);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`/api/score/public/${slug}`)
      .then((r) => { if (!r.ok) throw new Error('Not found'); return r.json(); })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center"><div className="text-center"><h1 className="text-2xl font-bold mb-2">Not Found</h1><p className="text-gray-500">This brand profile is not available.</p><Link href="/" className="text-verde-600 hover:underline mt-4 inline-block">Go to Verde</Link></div></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2"><Leaf className="w-5 h-5 text-verde-600" /><span className="font-bold text-verde-800">Verde</span></Link>
          <span className="text-sm text-gray-500">Verified Sustainability Profile</span>
        </div>
      </nav>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">{data.organization.name}</h1>
          <p className="text-gray-600">{data.organization.industry} | {data.organization.sizeBand} employees</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-8 text-center">
            <div className="inline-flex items-center justify-center w-28 h-28 rounded-full border-8 mb-4" style={{ borderColor: data.color }}>
              <span className="text-4xl font-bold">{data.score}</span>
            </div>
            <p className="text-lg font-semibold" style={{ color: data.color }}>{data.rating}</p>
            <p className="text-sm text-gray-500 mt-2">{data.totalEmissionsTco2e?.toFixed(1)} tCO2e total emissions</p>
          </div>
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Score Breakdown</h3>
            <div className="space-y-3">
              {Object.entries(data.breakdown).map(([key, value]) => (
                <div key={key}>
                  <div className="flex justify-between text-sm mb-1"><span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span><span className="font-medium">{value}/100</span></div>
                  <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-verde-600 h-2 rounded-full" style={{ width: `${value}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="text-center text-xs text-gray-400 mt-8">Last calculated: {new Date(data.calculatedAt).toLocaleDateString()} | Powered by Verde</p>
      </div>
    </div>
  );
}
