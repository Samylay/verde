import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import { Building, Users, CreditCard } from 'lucide-react';

export default function Settings() {
  const { organization } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/organizations/current/members')
      .then((data) => setMembers(data.members))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-gray-600 text-sm">Manage your organization and subscription</p>
      </div>

      {/* Organization */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Building className="w-5 h-5 text-gray-400" />
          <h2 className="text-lg font-semibold">Organization</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">Name</label>
            <input className="input" defaultValue={organization?.name} readOnly />
          </div>
          <div>
            <label className="label">Industry</label>
            <input className="input" defaultValue={organization?.industry} readOnly />
          </div>
          <div>
            <label className="label">Size</label>
            <input className="input" defaultValue={organization?.size_band} readOnly />
          </div>
          <div>
            <label className="label">Country</label>
            <input className="input" defaultValue={organization?.country} readOnly />
          </div>
        </div>
      </div>

      {/* Plan */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <CreditCard className="w-5 h-5 text-gray-400" />
          <h2 className="text-lg font-semibold">Subscription</h2>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium capitalize">{organization?.plan || 'Free'} Plan</p>
            <p className="text-sm text-gray-500">
              {organization?.plan === 'free' ? 'Up to 100 entries, 1 user' : 'Full access'}
            </p>
          </div>
          <button className="btn-primary">Upgrade</button>
        </div>
      </div>

      {/* Team */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-semibold">Team Members</h2>
          </div>
          <button className="btn-secondary text-sm">Invite Member</button>
        </div>
        <div className="space-y-3">
          {loading ? (
            <p className="text-gray-400 text-sm">Loading...</p>
          ) : members.map((m) => (
            <div key={m.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-verde-100 text-verde-700 rounded-full flex items-center justify-center text-sm font-medium">
                  {m.name[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium">{m.name}</p>
                  <p className="text-xs text-gray-500">{m.email}</p>
                </div>
              </div>
              <span className="badge-gray capitalize">{m.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
