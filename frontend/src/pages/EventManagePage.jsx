import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/client';
import toast from 'react-hot-toast';
import {
  Users,
  Ticket,
  Download,
  Search,
  Copy,
  ExternalLink,
  LayoutTemplate,
  Trash2,
  Eye,
  X,
  Loader2,
  BarChart3,
  Globe,
  Lock,
} from 'lucide-react';

export default function EventManagePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [editingDetails, setEditingDetails] = useState(false);
  const [editForm, setEditForm] = useState({});

  const fetchAll = async () => {
    try {
      const [evRes, anRes, regRes] = await Promise.all([
        api.get(`/events/${id}`),
        api.get(`/events/${id}/analytics`),
        api.get(`/events/${id}/registrations`),
      ]);
      setEvent(evRes.data.event);
      setEditForm({
        name: evRes.data.event.name,
        venue: evRes.data.event.venue,
        date: evRes.data.event.date?.split('T')[0],
        startTime: evRes.data.event.startTime,
        endTime: evRes.data.event.endTime,
        maxRegistrations: evRes.data.event.maxRegistrations,
        ticketCategories: evRes.data.event.ticketCategories || [],
      });
      setAnalytics(anRes.data);
      setRegistrations(regRes.data.registrations);
    } catch {
      toast.error('Failed to load event management data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [id]);

  const fetchFilteredRegistrations = async (s = search, cat = filterCat, dt = filterDate) => {
    const params = {};
    if (s) params.search = s;
    if (cat) params.ticketCategoryId = cat;
    if (dt) params.date = dt;
    const res = await api.get(`/events/${id}/registrations`, { params });
    setRegistrations(res.data.registrations);
  };

  const handleStatusChange = async (status) => {
    try {
      const res = await api.patch(`/events/${id}/status`, { status });
      setEvent(res.data.event);
      toast.success(`Event status updated to ${status}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/events/${id}`, editForm);
      setEvent(res.data.event);
      setEditingDetails(false);
      toast.success('Event details updated');
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDeleteEvent = async () => {
    if (!window.confirm('Permanently delete this event and all its registrations?')) return;
    try {
      await api.delete(`/events/${id}`);
      toast.success('Event deleted');
      navigate('/dashboard');
    } catch {
      toast.error('Failed to delete event');
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await api.get(`/events/${id}/registrations/export`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `${event.slug}-participants.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('CSV exported');
    } catch {
      toast.error('Export failed');
    }
  };

  const copyPublicUrl = () => {
    const url = `${window.location.origin}/event/${event.slug}`;
    navigator.clipboard.writeText(url);
    toast.success('Public link copied!');
  };

  if (loading || !event) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      </div>
    );
  }

  const maxTimeline = Math.max(...(analytics?.timeline?.map((t) => t.count) || [1]), 1);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header & Actions */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                {event.name}
              </h1>
              <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-semibold capitalize text-indigo-700">
                {event.status}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span>{new Date(event.date).toLocaleDateString()}</span>
              <span>•</span>
              <span className="font-mono text-indigo-600">/event/{event.slug}</span>
              <button
                onClick={copyPublicUrl}
                className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-indigo-600"
              >
                <Copy className="h-3.5 w-3.5" /> Copy Link
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/events/${id}/builder`} className="btn-secondary px-3 py-2 text-xs">
              <LayoutTemplate className="h-3.5 w-3.5" /> Page & Form Builder
            </Link>
            <button
              onClick={() => setEditingDetails(true)}
              className="btn-secondary px-3 py-2 text-xs"
            >
              Edit Details
            </button>
            {event.status !== 'published' ? (
              <button
                onClick={() => handleStatusChange('published')}
                className="btn-primary px-3 py-2 text-xs"
              >
                <Globe className="h-3.5 w-3.5" /> Publish
              </button>
            ) : (
              <button
                onClick={() => handleStatusChange('closed')}
                className="btn-secondary px-3 py-2 text-xs"
              >
                <Lock className="h-3.5 w-3.5" /> Close Registrations
              </button>
            )}
            <Link
              to={`/event/${event.slug}`}
              target="_blank"
              className="btn-secondary px-3 py-2 text-xs"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Public Page
            </Link>
            <button
              onClick={handleDeleteEvent}
              className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Analytics Cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Total Registrations</span>
              <Users className="h-5 w-5 text-indigo-600" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-slate-900">
              {analytics?.totalRegistrations ?? 0}
            </p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Seats Remaining</span>
              <Ticket className="h-5 w-5 text-emerald-600" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-slate-900">
              {analytics?.seatsRemaining ?? 0}
            </p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Capacity Limit</span>
              <BarChart3 className="h-5 w-5 text-sky-600" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-slate-900">
              {analytics?.effectiveLimit ?? 0}
            </p>
          </div>
        </div>

        {/* Ticket Breakdown & Timeline Chart */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Registrations by Ticket Category
            </h2>
            <div className="mt-4 space-y-4">
              {analytics?.byCategory?.map((cat) => {
                const pct = Math.min(100, Math.round((cat.registeredCount / cat.quantity) * 100));
                return (
                  <div key={cat._id}>
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-700">{cat.name}</span>
                      <span className="text-slate-500">
                        {cat.registeredCount} / {cat.quantity} ({cat.remaining} left)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-base font-bold text-slate-900">
              Registrations Over Time
            </h2>
            {!analytics?.timeline?.length ? (
              <p className="mt-8 text-center text-sm text-slate-400">
                Chart will populate as participants register.
              </p>
            ) : (
              <div className="mt-6 flex h-40 items-end gap-3">
                {analytics.timeline.map((pt) => (
                  <div key={pt.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-xs font-semibold text-indigo-700">{pt.count}</span>
                    <div
                      className="w-full max-w-[40px] rounded-t-lg bg-indigo-500 transition-all"
                      style={{ height: `${Math.max(12, (pt.count / maxTimeline) * 100)}%` }}
                    />
                    <span className="text-[10px] text-slate-500">{pt.date.slice(5)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Participant Management Table */}
        <div className="card mt-8 overflow-hidden">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Participants ({registrations.length})
              </h2>
              <p className="text-xs text-slate-500">
                Search, filter, inspect responses, or export to CSV
              </p>
            </div>
            <button onClick={handleExportCsv} className="btn-primary px-4 py-2 text-xs">
              <Download className="h-4 w-4" /> Export CSV
            </button>
          </div>

          {/* Filters */}
          <div className="grid gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  fetchFilteredRegistrations(e.target.value, filterCat, filterDate);
                }}
                placeholder="Search by name, email, phone, or ID..."
                className="input-field py-2 pl-9 text-xs"
              />
            </div>

            <select
              value={filterCat}
              onChange={(e) => {
                setFilterCat(e.target.value);
                fetchFilteredRegistrations(search, e.target.value, filterDate);
              }}
              className="input-field py-2 text-xs"
            >
              <option value="">All Ticket Categories</option>
              {event.ticketCategories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={filterDate}
              onChange={(e) => {
                setFilterDate(e.target.value);
                fetchFilteredRegistrations(search, filterCat, e.target.value);
              }}
              className="input-field py-2 text-xs"
            />
          </div>

          {registrations.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No matching participants found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Reg ID</th>
                    <th className="px-6 py-3.5">Participant</th>
                    <th className="px-6 py-3.5">Contact</th>
                    <th className="px-6 py-3.5">Ticket</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {registrations.map((reg) => (
                    <tr key={reg._id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-indigo-600">
                        {reg.registrationId}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {reg.participantName || '—'}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        <div>{reg.participantEmail}</div>
                        <div className="text-slate-400">{reg.participantPhone}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                          {reg.ticketCategoryName}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(reg.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedParticipant(reg)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Participant Details Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="card relative w-full max-w-lg p-6">
            <button
              onClick={() => setSelectedParticipant(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Participant Registration
            </h3>
            <p className="font-mono text-xs text-indigo-600">
              {selectedParticipant.registrationId} • {selectedParticipant.ticketCategoryName}
            </p>

            <div className="mt-5 max-h-80 space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-4">
              {Object.entries(selectedParticipant.responses || {}).map(([key, val]) => (
                <div key={key} className="border-b border-slate-200/60 pb-2 last:border-0">
                  <span className="block text-xs font-medium capitalize text-slate-500">{key}</span>
                  <span className="text-sm font-semibold text-slate-900">
                    {Array.isArray(val) ? val.join(', ') : String(val || '—')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Edit Details Modal */}
      {editingDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleSaveDetails} className="card relative w-full max-w-md space-y-4 p-6">
            <button
              type="button"
              onClick={() => setEditingDetails(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-display text-lg font-bold text-slate-900">Edit Event Details</h3>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Event Name</label>
              <input
                type="text"
                required
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Venue</label>
              <input
                type="text"
                value={editForm.venue}
                onChange={(e) => setEditForm({ ...editForm, venue: e.target.value })}
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Date</label>
                <input
                  type="date"
                  required
                  value={editForm.date}
                  onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Max Capacity</label>
                <input
                  type="number"
                  min={1}
                  value={editForm.maxRegistrations}
                  onChange={(e) =>
                    setEditForm({ ...editForm, maxRegistrations: Number(e.target.value) })
                  }
                  className="input-field"
                />
              </div>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Ticket Categories
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setEditForm({
                      ...editForm,
                      ticketCategories: [
                        ...(editForm.ticketCategories || []),
                        { name: '', description: '', quantity: 50, registeredCount: 0 },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  + Add Tier
                </button>
              </div>
              <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
                {(editForm.ticketCategories || []).map((tc, idx) => (
                  <div key={tc._id || idx} className="grid grid-cols-12 items-center gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Tier name"
                      value={tc.name}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          ticketCategories: editForm.ticketCategories.map((item, i) =>
                            i === idx ? { ...item, name: e.target.value } : item
                          ),
                        })
                      }
                      className="input-field col-span-7 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min={Math.max(1, tc.registeredCount || 0)}
                      required
                      value={tc.quantity}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          ticketCategories: editForm.ticketCategories.map((item, i) =>
                            i === idx ? { ...item, quantity: Number(e.target.value) } : item
                          ),
                        })
                      }
                      className="input-field col-span-4 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={(tc.registeredCount || 0) > 0 || editForm.ticketCategories.length === 1}
                      onClick={() =>
                        setEditForm({
                          ...editForm,
                          ticketCategories: editForm.ticketCategories.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 text-center text-xs font-bold text-rose-500 disabled:opacity-30"
                      title="Remove tier"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingDetails(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
