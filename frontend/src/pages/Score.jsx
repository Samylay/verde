import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Award, Copy, Check, ExternalLink, Code, ChevronDown, ChevronUp } from 'lucide-react';

export default function Score() {
  const [data, setData] = useState(null);
  const [badge, setBadge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState('');
  const [showBreakdown, setShowBreakdown] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/score'),
      api.get('/score/badge'),
    ]).then(([scoreData, badgeData]) => {
      setData(scoreData);
      setBadge(badgeData);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>;
  if (!data) return <div className="text-center py-20 text-gray-500">Could not calculate score</div>;

  const { score, rating, color, breakdown, metadata } = data;

  const circumference = 2 * Math.PI * 70;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Verde Score</h1>
        <p className="text-gray-600 text-sm">Your sustainability performance at a glance. Share it with the world.</p>
      </div>

      {/* Score Ring */}
      <div className="card p-8 mb-6 text-center">
        <div className="inline-block relative">
          <svg width="180" height="180" className="transform -rotate-90">
            <circle cx="90" cy="90" r="70" fill="none" stroke="#e5e7eb" strokeWidth="12" />
            <circle
              cx="90" cy="90" r="70" fill="none" stroke={color} strokeWidth="12"
              strokeDasharray={circumference} strokeDashoffset={offset}
              strokeLinecap="round" className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold" style={{ color }}>{score}</span>
            <span className="text-sm text-gray-500">/ 100</span>
          </div>
        </div>
        <div className="mt-4">
          <span className="text-xl font-semibold" style={{ color }}>{rating}</span>
          <p className="text-sm text-gray-500 mt-1">{metadata.organizationName} &middot; {metadata.industry.replace('-', ' & ')}</p>
        </div>
        <div className="mt-4 text-sm text-gray-600">
          <span className="font-medium">{metadata.totalEmissionsTco2e.toFixed(1)} tCO2e</span> total &middot;
          <span className="font-medium"> {metadata.emissionsPerEmployee} tCO2e</span> per employee
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="card mb-6">
        <button
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="w-full flex items-center justify-between p-4 text-left"
        >
          <h3 className="font-semibold">Score Breakdown</h3>
          {showBreakdown ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        {showBreakdown && (
          <div className="px-4 pb-4 space-y-3">
            {Object.entries(breakdown).map(([key, { score: s, max, detail }]) => (
              <div key={key}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="font-medium">{s} / {max}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                  <div
                    className="bg-verde-500 h-2 rounded-full transition-all"
                    style={{ width: `${(s / max) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500">{detail}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Embed & Share */}
      {badge && (
        <div className="card p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Code className="w-5 h-5" /> Share Your Score
          </h3>

          {/* HTML embed */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">HTML Badge (for your website)</label>
              <button
                onClick={() => copyToClipboard(badge.html, 'html')}
                className="text-sm text-verde-600 hover:underline flex items-center gap-1"
              >
                {copied === 'html' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied === 'html' ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <pre className="bg-gray-50 border rounded-lg p-3 text-xs overflow-x-auto text-gray-600">{badge.html}</pre>
          </div>

          {/* Markdown */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">Markdown (for README, docs)</label>
              <button
                onClick={() => copyToClipboard(badge.markdown, 'md')}
                className="text-sm text-verde-600 hover:underline flex items-center gap-1"
              >
                {copied === 'md' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied === 'md' ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <pre className="bg-gray-50 border rounded-lg p-3 text-xs overflow-x-auto text-gray-600">{badge.markdown}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
