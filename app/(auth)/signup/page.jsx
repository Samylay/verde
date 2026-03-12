'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { Leaf } from 'lucide-react';

const INDUSTRIES = [
  { value: 'retail', label: 'Retail' }, { value: 'food-beverage', label: 'Food & Beverage' },
  { value: 'fashion-apparel', label: 'Fashion & Apparel' }, { value: 'technology', label: 'Technology' },
  { value: 'manufacturing', label: 'Manufacturing' }, { value: 'hospitality', label: 'Hospitality' },
  { value: 'professional-services', label: 'Professional Services' }, { value: 'healthcare', label: 'Healthcare' },
  { value: 'agriculture', label: 'Agriculture' }, { value: 'construction', label: 'Construction' },
  { value: 'other', label: 'Other' },
];

export default function Signup() {
  const { signup } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', organizationName: '', industry: '', sizeBand: '', country: 'US' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(form);
      router.push('/onboarding');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-verde-600 rounded-xl flex items-center justify-center">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-verde-800">Verde</span>
          </Link>
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-gray-600 text-sm">Start tracking your sustainability journey</p>
        </div>
        <div className="card p-6">
          {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Your Name</label>
              <input type="text" className="input" value={form.name} onChange={update('name')} required />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" value={form.email} onChange={update('email')} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" className="input" value={form.password} onChange={update('password')} required minLength={8} />
            </div>
            <div>
              <label className="label">Organization Name</label>
              <input type="text" className="input" value={form.organizationName} onChange={update('organizationName')} required />
            </div>
            <div>
              <label className="label">Industry</label>
              <select className="input" value={form.industry} onChange={update('industry')} required>
                <option value="">Select industry...</option>
                {INDUSTRIES.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Company Size</label>
              <select className="input" value={form.sizeBand} onChange={update('sizeBand')} required>
                <option value="">Select size...</option>
                <option value="1-10">1-10 employees</option>
                <option value="11-50">11-50 employees</option>
                <option value="51-200">51-200 employees</option>
                <option value="201-500">201-500 employees</option>
              </select>
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-600 mt-4">
            Already have an account? <Link href="/login" className="text-verde-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
