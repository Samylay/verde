import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Leaf, Award, ExternalLink } from 'lucide-react';

export default function PublicProfile() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/score/public/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error('Profile not found');
        return res.json();
      })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Leaf className="w-12 h-12 text-gray-300 mb-4" />
        <h1 className="text-xl font-semibold text-gray-700">Profile not found</h1>
        <p className="text-gray-500 mt-2">This brand hasn't enabled their public sustainability profile.</p>
        <Link to="/" className="text-verde-600 hover:underline mt-4">Learn about Verde</Link>
      </div>
    );
  }

  const { organization, score, rating, color, breakdown, totalEmissionsTco2e } = data;

  const circumference = 2 * Math.PI * 80;
  const offset = circumference - (score / 100) * circumference;

  const breakdownItems = [
    { key: 'completeness', label: 'Data Coverage', max: 25 },
    { key: 'benchmark', label: 'Industry Ranking', max: 30 },
    { key: 'trajectory', label: 'Reduction Trend', max: 25 },
    { key: 'goals', label: 'Commitments', max: 10 },
    { key: 'dataQuality', label: 'Data Quality', max: 10 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-verde-50 to-white">
      {/* Header */}
      <nav className="border-b border-verde-100 bg-white/80 backdrop-blur">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-verde-600 rounded-lg flex items-center justify-center">
              <Leaf className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-verde-800">Verde</span>
          </Link>
          <span className="text-xs text-gray-500">Verified Sustainability Profile</span>
        </div>
      </nav>

      <div className="max-w-xl mx-auto px-4 py-12">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-verde-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl font-bold text-verde-700">{organization.name[0]}</span>
          </div>
          <h1 className="text-2xl font-bold">{organization.name}</h1>
          <p className="text-gray-500 capitalize">{organization.industry.replace('-', ' & ')} &middot; {organization.sizeBand} employees</p>
        </div>

        {/* Score Ring */}
        <div className="card p-8 text-center mb-6">
          <div className="inline-block relative mb-4">
            <svg width="200" height="200" className="transform -rotate-90">
              <circle cx="100" cy="100" r="80" fill="none" stroke="#e5e7eb" strokeWidth="14" />
              <circle
                cx="100" cy="100" r="80" fill="none" stroke={color} strokeWidth="14"
                strokeDasharray={circumference} strokeDashoffset={offset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-bold" style={{ color }}>{score}</span>
              <span className="text-sm text-gray-500">Verde Score</span>
            </div>
          </div>
          <p className="text-xl font-semibold" style={{ color }}>{rating}</p>
          <p className="text-sm text-gray-500 mt-2">
            Total carbon footprint: <strong>{totalEmissionsTco2e.toFixed(1)} tCO2e</strong> this year
          </p>
        </div>

        {/* Breakdown */}
        <div className="card p-6 mb-6">
          <h3 className="font-semibold mb-4">Score Breakdown</h3>
          <div className="space-y-3">
            {breakdownItems.map(({ key, label, max }) => (
              <div key={key}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span>{label}</span>
                  <span className="font-medium">{breakdown[key]} / {max}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-verde-500 h-2 rounded-full" style={{ width: `${(breakdown[key] / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-sm text-gray-500 mb-3">Want a Verde Score for your brand?</p>
          <Link to="/signup" className="btn-primary inline-flex items-center gap-2">
            Get Started Free <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
