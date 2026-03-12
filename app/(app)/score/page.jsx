'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { Award, Copy, Check } from 'lucide-react';

export default function Score() {
  const [score, setScore] = useState(null);
  const [badge, setBadge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/score'), api.get('/score/badge')])
      .then(([s, b]) => { setScore(s); setBadge(b); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>;
  if (!score) return <div className="text-center py-20 text-gray-500">Failed to load Verde Score</div>;

  const copyEmbed = () => {
    if (badge?.embedCode) { navigator.clipboard.writeText(badge.embedCode); setCopied(true); setTimeout(() => setCopied(false), 2000); }
  };

  return (
    <div>
      <div className="mb-8"><h1 className="text-2xl font-bold">Verde Score</h1><p className="text-gray-600 text-sm">Your sustainability performance at a glance</p></div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-8 text-center">
          <div className="inline-flex items-center justify-center w-32 h-32 rounded-full border-8 mb-4" style={{ borderColor: score.color || '#16a34a' }}>
            <span className="text-4xl font-bold">{score.score}</span>
          </div>
          <p className="text-xl font-semibold" style={{ color: score.color }}>{score.rating}</p>
          <p className="text-sm text-gray-500 mt-2">{score.metadata?.totalEmissionsTco2e?.toFixed(1)} tCO2e total emissions</p>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold mb-4">Score Breakdown</h3>
          <div className="space-y-4">
            {[
              { label: 'Data Completeness', value: score.breakdown?.completeness?.score, weight: '25%' },
              { label: 'Industry Benchmark', value: score.breakdown?.benchmark?.score, weight: '30%' },
              { label: 'Reduction Trajectory', value: score.breakdown?.trajectory?.score, weight: '25%' },
              { label: 'Goal Commitment', value: score.breakdown?.goals?.score, weight: '10%' },
              { label: 'Data Quality', value: score.breakdown?.dataQuality?.score, weight: '10%' },
            ].map(({ label, value, weight }) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-1"><span>{label} <span className="text-gray-400">({weight})</span></span><span className="font-medium">{value ?? 0}/100</span></div>
                <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-verde-600 h-2 rounded-full" style={{ width: `${value || 0}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {badge && (
        <div className="card p-6 mt-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><Award className="w-5 h-5 text-verde-600" /> Embed Your Score</h3>
          <p className="text-sm text-gray-600 mb-4">Add your Verde Score badge to your website, packaging, or investor deck.</p>
          <div className="bg-gray-50 p-3 rounded-lg font-mono text-xs overflow-x-auto mb-3">{badge.embedCode}</div>
          <button onClick={copyEmbed} className="btn-secondary flex items-center gap-2">
            {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Embed Code</>}
          </button>
        </div>
      )}
    </div>
  );
}
