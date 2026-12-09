import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import {
  Sparkles,
  LayoutTemplate,
  ClipboardList,
  Ticket,
  QrCode,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Calendar,
  MapPin,
  Users,
} from 'lucide-react';

const features = [
  {
    icon: LayoutTemplate,
    title: 'Curated Event Themes',
    desc: 'Pick from 6 editorial templates inspired by modern event hubs, customize colors and fonts, and preview live.',
    span: 'lg:col-span-2',
  },
  {
    icon: ClipboardList,
    title: 'Dynamic Form Builder',
    desc: 'Add custom text, dropdowns, radio choices, dates, and file uploads with built-in server validation.',
    span: '',
  },
  {
    icon: Ticket,
    title: 'Tiered Capacity Control',
    desc: 'Manage multiple free pass categories with real-time remaining seat counters and automatic cutoffs.',
    span: '',
  },
  {
    icon: QrCode,
    title: 'Instant QR Passes',
    desc: 'Every attendee receives a unique registration ID, downloadable QR ticket, and automated email confirmation.',
    span: '',
  },
  {
    icon: BarChart3,
    title: 'Live Analytics & CSV Export',
    desc: 'Track registration velocity over time, filter attendees by pass tier, and export participant lists in one click.',
    span: '',
  },
];

export default function HomePage() {
  const { organization } = useAuth();

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-200/70 bg-white pb-20 pt-16 sm:pt-24">
        {/* Subtle ambient radial glow (modern editorial style) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 -z-0 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-rose-100/60 via-amber-50/50 to-emerald-100/50 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-zinc-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Delightful events start here
          </div>

          <h1 className="mx-auto mt-6 max-w-4xl font-display text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-6xl lg:leading-[1.08]">
            Host unforgettable events with{' '}
            <span className="bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500 bg-clip-text text-transparent">
              effortless style
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
            Design custom event pages in minutes, collect tailored attendee responses, manage
            pass capacities, and issue scannable QR tickets—all in one modern workspace.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to={organization ? '/dashboard' : '/register'}
              className="btn-primary rounded-2xl px-6 py-3.5 text-sm shadow-md"
            >
              {organization ? 'Open Dashboard' : 'Create Your First Event'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!organization && (
              <Link to="/login" className="btn-secondary rounded-2xl px-6 py-3.5 text-sm">
                Organization Sign In
              </Link>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs font-medium text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> 6 Luma-inspired themes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Drag & drop builder
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Instant QR passes & CSV
            </span>
          </div>

          {/* Product Preview Showcase Card */}
          <div className="mx-auto mt-14 max-w-4xl rounded-3xl border border-zinc-200/90 bg-zinc-50/70 p-3 shadow-xl shadow-zinc-200/50 backdrop-blur-sm sm:p-4">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
                </div>
                <span className="rounded-md bg-zinc-100 px-3 py-1 font-mono text-[11px] text-zinc-500">
                  eventora.app/event/design-summit-2027
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live
                </span>
              </div>

              <div className="grid gap-6 p-6 text-left sm:grid-cols-12 sm:p-8">
                <div className="space-y-4 sm:col-span-7">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
                    <Sparkles className="h-3 w-3" /> Design & Product
                  </span>
                  <h3 className="font-display text-2xl font-bold text-zinc-900">
                    Founders & Builders Summit 2027
                  </h3>
                  <div className="flex flex-wrap gap-4 text-xs text-zinc-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-zinc-400" /> Sat, Oct 24 • 10:00 AM
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-zinc-400" /> San Francisco, CA
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-700">
                      <Users className="h-3.5 w-3.5 text-emerald-600" /> 184 going
                    </span>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 sm:col-span-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Pass Selection
                    </p>
                    <div className="mt-2.5 flex items-center justify-between rounded-xl border border-zinc-900 bg-white px-3.5 py-2.5 text-xs">
                      <span className="font-bold text-zinc-900">General Admission</span>
                      <span className="font-semibold text-emerald-600">Free</span>
                    </div>
                  </div>
                  <div className="mt-4 rounded-xl bg-zinc-900 py-2.5 text-center text-xs font-semibold text-white">
                    Reserve Spot →
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Features Grid */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-rose-600">Capabilities</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-zinc-900 sm:text-4xl">
            Built for modern event teams
          </h2>
          <p className="mt-3 text-base text-zinc-600">
            Every workflow—from page design to attendee check-in—crafted for clarity and speed.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className={`card group p-7 transition duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md ${feat.span}`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 transition group-hover:bg-zinc-900 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-zinc-900">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-zinc-200/80 bg-white py-8 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} Eventora. Built for modern event organizers.
      </footer>
    </div>
  );
}
