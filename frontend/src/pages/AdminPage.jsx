import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/client';
import toast from 'react-hot-toast';
import { Shield, Building2, Calendar, Users, Loader2, LogOut } from 'lucide-react';

export default function AdminPage() {
  const [token, setToken] = useState(localStorage.getItem('adminToken'));
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/overview');
      setData(res.data);
    } catch {
      localStorage.removeItem('adminToken');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadOverview();
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/login', loginForm);
      localStorage.setItem('adminToken', res.data.token);
      setToken(res.data.token);
      toast.success('Admin signed in');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    }
  };

  const toggleOrg = async (orgId) => {
    await api.patch(`/admin/organizations/${orgId}/toggle`);
    toast.success('Organization status updated');
    loadOverview();
  };

  const toggleEventTakedown = async (eventId, currentlyTakenDown) => {
    await api.patch(`/admin/events/${eventId}/takedown`, {
      isTakenDown: !currentlyTakenDown,
      reason: !currentlyTakenDown ? 'Removed by platform administrator' : '',
    });
    toast.success(currentlyTakenDown ? 'Event restored' : 'Event taken down');
    loadOverview();
  };

  const logoutAdmin = () => {
    localStorage.removeItem('adminToken');
    setToken(null);
    setData(null);
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
          <div className="card w-full max-w-md p-8">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Shield className="h-6 w-6" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
                Platform Admin Portal
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Sign in to manage organizations and moderate events
              </p>
            </div>
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <input
                type="email"
                required
                placeholder="Admin Email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="input-field"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="input-field"
              />
              <button type="submit" className="btn-primary w-full py-3">
                Sign In as Admin
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Platform Admin</h1>
            <p className="text-sm text-slate-500">Global moderation & analytics</p>
          </div>
          <button onClick={logoutAdmin} className="btn-secondary text-xs">
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>

        {loading || !data ? (
          <div className="flex h-60 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              <div className="card p-6">
                <div className="flex items-center justify-between text-sm text-slate-500">
                  <span>Organizations</span>
                  <Building2 className="h-5 w-5 text-indigo-600" />
                </div>
                <p className="mt-2 font-display text-3xl font-bold text-slate-900">
                  {data.stats.totalOrganizations}
                </p>
              </div>
              <div className="card p-6">
                <div className="flex items-center justify-between text-sm text-slate-500">
                  <span>Total Events</span>
                  <Calendar className="h-5 w-5 text-sky-600" />
                </div>
                <p className="mt-2 font-display text-3xl font-bold text-slate-900">
                  {data.stats.totalEvents}
                </p>
              </div>
              <div className="card p-6">
                <div className="flex items-center justify-between text-sm text-slate-500">
                  <span>Platform Registrations</span>
                  <Users className="h-5 w-5 text-emerald-600" />
                </div>
                <p className="mt-2 font-display text-3xl font-bold text-slate-900">
                  {data.stats.totalRegistrations}
                </p>
              </div>
            </div>

            {/* Organizations Table */}
            <div className="card mt-8 overflow-hidden">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="font-display text-base font-bold text-slate-900">Organizations</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Name</th>
                      <th className="px-6 py-3">Email</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.organizations.map((org) => (
                      <tr key={org._id}>
                        <td className="px-6 py-3.5 font-medium text-slate-900">{org.name}</td>
                        <td className="px-6 py-3.5 text-slate-500">{org.email}</td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              org.isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {org.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            onClick={() => toggleOrg(org._id)}
                            className="btn-secondary px-3 py-1 text-xs"
                          >
                            {org.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Events Moderation Table */}
            <div className="card mt-8 overflow-hidden">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="font-display text-base font-bold text-slate-900">All Events</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Event</th>
                      <th className="px-6 py-3">Organization</th>
                      <th className="px-6 py-3">Registrations</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.events.map((ev) => (
                      <tr key={ev._id}>
                        <td className="px-6 py-3.5 font-medium text-slate-900">{ev.name}</td>
                        <td className="px-6 py-3.5 text-slate-500">{ev.organization?.name}</td>
                        <td className="px-6 py-3.5 text-slate-700">{ev.registrationCount}</td>
                        <td className="px-6 py-3.5">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                            {ev.isTakenDown ? 'Taken Down' : ev.status}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            onClick={() => toggleEventTakedown(ev._id, ev.isTakenDown)}
                            className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                              ev.isTakenDown
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-600'
                            }`}
                          >
                            {ev.isTakenDown ? 'Restore' : 'Take Down'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
