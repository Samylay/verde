import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { BarChart3, TrendingDown, TrendingUp, Award } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function Benchmarks() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/benchmarks').then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>;
  if (!data) return <div className="text-center py-20 text-gray-500">Failed to load benchmarks</div>;

  const { benchmark, yourEmissions } = data;

  const ratingColor = {
    'Excellent': 'text-verde-600',
    'Good': 'text-blue-600',
    'Average': 'text-yellow-600',
    'Needs Improvement': 'text-red-600',
  };

  const chartData = [
    { name: 'You', value: yourEmissions.perEmployee, fill: '#16a34a' },
    { name: 'P25 (Best)', value: benchmark.p25, fill: '#22c55e' },
    { name: 'Median', value: benchmark.median, fill: '#eab308' },
    { name: 'P75', value: benchmark.p75, fill: '#ef4444' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Industry Benchmarks</h1>
        <p className="text-gray-600 text-sm">See how your emissions compare to peers in {data.industry.replace('-', ' & ')}</p>
      </div>

      {/* Rating card */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-verde-50 rounded-full flex items-center justify-center">
            <Award className={`w-8 h-8 ${ratingColor[benchmark.rating]}`} />
          </div>
          <div>
            <h2 className={`text-2xl font-bold ${ratingColor[benchmark.rating]}`}>{benchmark.rating}</h2>
            <p className="text-gray-600">
              Your emissions intensity is <strong>{yourEmissions.perEmployee} tCO2e/employee</strong> vs.
              industry median of <strong>{benchmark.median} tCO2e/employee</strong>
            </p>
            <p className="text-xs text-gray-500 mt-1">Source: {benchmark.source}</p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="card p-6 mb-6">
        <h3 className="font-semibold mb-4">Emissions per Employee vs. Industry</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis type="number" tick={{ fontSize: 12 }} unit=" tCO2e" />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={100} />
            <Tooltip formatter={(val) => [`${val} tCO2e/employee`]} />
            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
              {chartData.map((entry, idx) => (
                <Bar key={idx} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detail stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="stat-card">
          <p className="text-sm text-gray-500 mb-1">Your Total</p>
          <p className="text-2xl font-bold">{yourEmissions.totalTco2e.toFixed(1)} <span className="text-sm font-normal text-gray-500">tCO2e</span></p>
          <p className="text-xs text-gray-500 mt-1">Across ~{data.estimatedEmployees} employees ({data.sizeBand})</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-500 mb-1">Industry Best (P25)</p>
          <p className="text-2xl font-bold text-verde-600">{benchmark.p25} <span className="text-sm font-normal text-gray-500">tCO2e/employee</span></p>
          <p className="text-xs text-gray-500 mt-1">Top quartile performers</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-500 mb-1">Gap to Best-in-Class</p>
          <p className="text-2xl font-bold">
            {Math.max(0, yourEmissions.perEmployee - benchmark.p25).toFixed(1)} <span className="text-sm font-normal text-gray-500">tCO2e/emp</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            = ~{Math.max(0, (yourEmissions.perEmployee - benchmark.p25) * data.estimatedEmployees).toFixed(0)} tCO2e reduction opportunity
          </p>
        </div>
      </div>
    </div>
  );
}
