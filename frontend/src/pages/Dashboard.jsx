import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { TrendingDown, TrendingUp, CloudRain, Target, FileText, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const SCOPE_COLORS = { 1: '#f59e0b', 2: '#3b82f6', 3: '#8b5cf6' };

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/dashboard', { year }).then(setData).catch(console.error).finally(() => setLoading(false));
  }, [year]);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>;
  if (!data) return <div className="text-center py-20 text-gray-500">Failed to load dashboard</div>;

  const { summary, byScope, monthlyTrend, goals } = data;

  const scopeData = byScope.map((s) => ({
    name: `Scope ${s.scope}`,
    value: Math.round(s.totalCo2eTonnes * 10) / 10,
    color: SCOPE_COLORS[s.scope],
  }));

  const trendData = monthlyTrend.map((m) => ({
    month: new Date(m.month).toLocaleDateString('en', { month: 'short' }),
    tCO2e: Math.round(parseFloat(m.total_co2e_kg) / 100) / 10,
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-gray-600 text-sm">Your carbon footprint at a glance</p>
        </div>
        <select className="input w-auto" value={year} onChange={(e) => setYear(parseInt(e.target.value))}>
          {[2026, 2025, 2024, 2023].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="stat-card">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <CloudRain className="w-4 h-4" /> Total Emissions
          </div>
          <p className="text-2xl font-bold">{(summary.totalCo2eTonnes).toFixed(1)} <span className="text-sm font-normal text-gray-500">tCO2e</span></p>
          {summary.yearOverYearChange !== null && (
            <div className={`flex items-center gap-1 text-sm mt-1 ${summary.yearOverYearChange < 0 ? 'text-verde-600' : 'text-red-600'}`}>
              {summary.yearOverYearChange < 0 ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
              {Math.abs(summary.yearOverYearChange)}% vs last year
            </div>
          )}
        </div>

        <div className="stat-card">
          <div className="text-sm text-gray-500 mb-1">Data Points</div>
          <p className="text-2xl font-bold">{summary.entryCount}</p>
          <p className="text-sm text-gray-500 mt-1">emission entries tracked</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Target className="w-4 h-4" /> Active Goals
          </div>
          <p className="text-2xl font-bold">{goals.filter((g) => g.status === 'active').length}</p>
          <Link to="/goals" className="text-sm text-verde-600 hover:underline mt-1 inline-flex items-center gap-1">
            View goals <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <FileText className="w-4 h-4" /> Quick Actions
          </div>
          <div className="space-y-2 mt-2">
            <Link to="/emissions" className="text-sm text-verde-600 hover:underline block">+ Add emissions</Link>
            <Link to="/reports" className="text-sm text-verde-600 hover:underline block">+ Create report</Link>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Monthly Trend */}
        <div className="card p-6 lg:col-span-2">
          <h3 className="font-semibold mb-4">Monthly Emissions Trend</h3>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => [`${val} tCO2e`, 'Emissions']} />
                <Bar dataKey="tCO2e" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400">
              <div className="text-center">
                <CloudRain className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No emission data for {year}</p>
                <Link to="/emissions" className="text-verde-600 text-sm hover:underline">Add your first entry</Link>
              </div>
            </div>
          )}
        </div>

        {/* Scope Breakdown */}
        <div className="card p-6">
          <h3 className="font-semibold mb-4">By Scope</h3>
          {scopeData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={scopeData} dataKey="value" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}t`}>
                    {scopeData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-4">
                {scopeData.map((s) => (
                  <div key={s.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </div>
                    <span className="font-medium">{s.value} tCO2e</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400 text-sm">No data yet</div>
          )}
        </div>
      </div>

      {/* Goals Progress */}
      {goals.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Reduction Goals</h3>
            <Link to="/goals" className="text-sm text-verde-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {goals.slice(0, 3).map((goal) => (
              <div key={goal.id} className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-sm font-medium">{goal.title}</p>
                  <p className="text-xs text-gray-500">Target: {goal.target_year}</p>
                </div>
                <span className={`badge ${goal.status === 'active' ? 'badge-green' : goal.status === 'achieved' ? 'badge-green' : 'badge-gray'}`}>
                  {goal.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
