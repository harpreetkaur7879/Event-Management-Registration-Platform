import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import {
  Calendar,
  Users,
  CheckCircle,
  PlusCircle,
  ExternalLink,
  Settings,
  LayoutTemplate,
  MapPin,
  Clock,
  Loader2,
  Search,
  Copy,
} from 'lucide-react';
import toast from 'react-hot-toast';

const statusStyles = {
  published: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dot: 'bg-emerald-500',
  },
  draft: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dot: 'bg-amber-500',
  },
  closed: {
    pill: 'bg-zinc-100 text-zinc-600 border-zinc-200',
    dot: 'bg-zinc-400',
  },
  cancelled: {
    pill: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dot: 'bg-rose-500',
  },
};

export default function DashboardPage() {
  const { organization } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .get('/events/dashboard')
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const copyLink = (slug) => {
    navigator.clipboard.writeText(`${window.location.origin}/event/${slug}`);
    toast.success('Public event link copied!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA]">
        <Navbar />
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-zinc-900" />
        </div>
      </div>
    );
  }

  const rawList = tab === 'upcoming' ? data?.upcomingEvents || [] : data?.pastEvents || [];
  const eventsList = rawList.filter((ev) =>
    ev.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Organization Workspace
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
              {organization?.name}
            </h1>
          </div>
          <Link to="/events/new" className="btn-primary rounded-xl px-5 py-2.5">
            <PlusCircle className="h-4 w-4" />
            Create Event
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="card p-6 transition hover:border-zinc-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Total Events
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700">
                <Calendar className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-zinc-900">
              {data?.stats?.totalEvents ?? 0}
            </p>
            <p className="mt-1 text-xs text-zinc-500">All-time created events</p>
          </div>

          <div className="card p-6 transition hover:border-zinc-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Live Published
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-zinc-900">
              {data?.stats?.activeEvents ?? 0}
            </p>
            <p className="mt-1 text-xs text-zinc-500">Accepting public registrations</p>
          </div>

          <div className="card p-6 transition hover:border-zinc-300">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Total Registrations
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <Users className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-zinc-900">
              {data?.stats?.totalRegistrations ?? 0}
            </p>
            <p className="mt-1 text-xs text-zinc-500">Confirmed attendees across events</p>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Events List */}
          <div className="lg:col-span-8">
            <div className="card overflow-hidden">
              <div className="flex flex-col justify-between gap-3 border-b border-zinc-200/80 px-6 py-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-1 rounded-xl bg-zinc-100 p-1">
                  <button
                    onClick={() => setTab('upcoming')}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                      tab === 'upcoming'
                        ? 'bg-white text-zinc-900 shadow-sm'
                        : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    Upcoming ({data?.upcomingEvents?.length || 0})
                  </button>
                  <button
                    onClick={() => setTab('past')}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                      tab === 'past'
                        ? 'bg-white text-zinc-900 shadow-sm'
                        : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    Past ({data?.pastEvents?.length || 0})
                  </button>
                </div>

                <div className="relative w-full sm:w-56">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter events..."
                    className="input-field py-1.5 pl-8 text-xs"
                  />
                </div>
              </div>

              {eventsList.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <Calendar className="mx-auto h-10 w-10 text-zinc-300" />
                  <h3 className="mt-3 font-display text-base font-bold text-zinc-900">
                    No {tab} events found
                  </h3>
                  <p className="mt-1 text-sm text-zinc-500">
                    {tab === 'upcoming'
                      ? 'Create an event to build its landing page and collect registrations.'
                      : 'Completed events will appear here.'}
                  </p>
                  {tab === 'upcoming' && (
                    <Link to="/events/new" className="btn-primary mt-5">
                      <PlusCircle className="h-4 w-4" /> Create Event
                    </Link>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-zinc-100">
                  {eventsList.map((ev) => {
                    const st = statusStyles[ev.status] || statusStyles.draft;
                    const cap = ev.maxRegistrations || 1;
                    const pct = Math.min(100, Math.round((ev.registrationCount / cap) * 100));

                    return (
                      <div
                        key={ev._id}
                        className="flex flex-col justify-between gap-4 p-5 transition hover:bg-zinc-50/70 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-4">
                          {ev.bannerImage ? (
                            <img
                              src={ev.bannerImage}
                              alt={ev.name}
                              className="hidden h-14 w-14 shrink-0 rounded-xl border border-zinc-200 object-cover sm:block"
                            />
                          ) : (
                            <div className="hidden h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 text-zinc-700 sm:flex">
                              <span className="text-[10px] font-bold uppercase text-rose-600">
                                {new Date(ev.date).toLocaleDateString('en-US', { month: 'short' })}
                              </span>
                              <span className="font-display text-lg font-extrabold leading-none">
                                {new Date(ev.date).getDate()}
                              </span>
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate font-display text-base font-bold text-zinc-900">
                                {ev.name}
                              </h3>
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${st.pill}`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                                {ev.status}
                              </span>
                              {ev.isTakenDown && (
                                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                                  Taken Down
                                </span>
                              )}
                            </div>

                            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5 text-zinc-400" />
                                {new Date(ev.date).toLocaleDateString()} • {ev.startTime}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                                {ev.mode === 'online' ? 'Online' : ev.venue || 'Venue TBA'}
                              </span>
                            </div>

                            {/* Mini Capacity Bar */}
                            <div className="mt-2.5 flex max-w-xs items-center gap-2.5">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
                                <div
                                  className="h-full rounded-full bg-zinc-900"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="text-[11px] font-semibold text-zinc-600">
                                {ev.registrationCount} / {ev.maxRegistrations}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/events/${ev._id}/builder`}
                            className="btn-secondary px-3 py-1.5 text-xs"
                          >
                            <LayoutTemplate className="h-3.5 w-3.5" />
                            Builder
                          </Link>
                          <Link
                            to={`/events/${ev._id}/manage`}
                            className="btn-primary px-3 py-1.5 text-xs"
                          >
                            <Settings className="h-3.5 w-3.5" />
                            Manage
                          </Link>
                          {ev.status === 'published' && !ev.isTakenDown && (
                            <>
                              <button
                                onClick={() => copyLink(ev.slug)}
                                className="rounded-xl border border-zinc-200 p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
                                title="Copy public link"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                              <Link
                                to={`/event/${ev.slug}`}
                                target="_blank"
                                className="rounded-xl border border-zinc-200 p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
                                title="Open public page"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Recent Registrations */}
          <div className="lg:col-span-4">
            <div className="card overflow-hidden">
              <div className="border-b border-zinc-200/80 px-6 py-4">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-zinc-500">
                  Recent Activity
                </h2>
              </div>
              {!data?.recentRegistrations?.length ? (
                <div className="px-6 py-12 text-center text-sm text-zinc-500">
                  No registrations yet. Publish an event and share its public link!
                </div>
              ) : (
                <div className="divide-y divide-zinc-100">
                  {data.recentRegistrations.map((reg) => {
                    const name = reg.participantName || reg.participantEmail || 'Guest';
                    return (
                      <div key={reg._id} className="flex items-start gap-3 px-5 py-4">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-700">
                          {name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-zinc-900">{name}</p>
                            <span className="shrink-0 rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
                              {reg.ticketCategoryName}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-zinc-500">
                            {reg.event?.name || 'Event'}
                          </p>
                          <p className="mt-1 font-mono text-[11px] text-zinc-400">
                            {reg.registrationId} • {new Date(reg.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
