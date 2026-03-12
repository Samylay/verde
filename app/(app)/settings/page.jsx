'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { useAuth } from '@/components/AuthProvider';

export default function Settings() {
  const { organization } = useAuth();
  const [org, setOrg] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/organizations/current'), api.get('/organizations/current/members')])
      .then(([orgData, memData]) => { setOrg(orgData); setMembers(memData.members); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (updates) => {
    setSaving(true);
    try {
      const updated = await api.put('/organizations/current', updates);
      setOrg((prev) => ({ ...prev, ...updated }));
    } catch (err) { alert(err.message); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>;

  return (
    <div>
      <div className="mb-8"><h1 className="text-2xl font-bold">Settings</h1><p className="text-gray-600 text-sm">Manage your organization settings</p></div>

      <div className="space-y-6">
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Organization</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div><label className="label">Name</label><p className="text-sm">{org?.name}</p></div>
            <div><label className="label">Industry</label><p className="text-sm capitalize">{org?.industry?.replace(/-/g, ' ')}</p></div>
            <div><label className="label">Plan</label><span className="badge-green capitalize">{org?.plan}</span></div>
            <div><label className="label">Size Band</label><p className="text-sm">{org?.size_band} employees</p></div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold mb-4">Public Profile</h3>
          <p className="text-sm text-gray-600 mb-4">Enable a public brand profile page with your Verde Score.</p>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" className="rounded border-gray-300 text-verde-600 focus:ring-verde-500" checked={org?.settings?.publicProfile || false} onChange={(e) => handleSave({ settings: { ...org?.settings, publicProfile: e.target.checked } })} />
            <span className="text-sm">Enable public profile at /brand/{org?.slug}</span>
          </label>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold mb-4">Team Members</h3>
          <div className="space-y-3">
            {members.map((m) => (
              <div key={m.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium">{m.name}</p>
                  <p className="text-xs text-gray-500">{m.email}</p>
                </div>
                <span className="badge-gray">{m.role}</span>
              </div>
            ))}
          </div>
        </div>

        {org?.usage && (
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Usage</h3>
            <div className="grid grid-cols-3 gap-4">
              <div><p className="text-2xl font-bold">{org.usage.emissionEntries}</p><p className="text-xs text-gray-500">Emission Entries</p></div>
              <div><p className="text-2xl font-bold">{org.usage.reports}</p><p className="text-xs text-gray-500">Reports</p></div>
              <div><p className="text-2xl font-bold">{org.usage.users}</p><p className="text-xs text-gray-500">Users</p></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
