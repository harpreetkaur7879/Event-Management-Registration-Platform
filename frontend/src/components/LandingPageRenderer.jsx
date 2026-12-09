import {
  Clock,
  MapPin,
  Globe,
  Sparkles,
  Mail,
  Phone,
  ChevronDown,
  Users,
} from 'lucide-react';
import { useState } from 'react';

const getEmbedUrl = (url) => {
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return null;
};

const THEME_CONFIG = {
  modern: {
    dark: false,
    pageBg: 'bg-[#FAFAFA] text-zinc-900',
    glow: 'from-zinc-200/60 via-stone-100/40 to-transparent',
    card: 'border border-zinc-200/80 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)]',
    subCard: 'bg-zinc-50 border border-zinc-200/60',
    muted: 'text-zinc-500',
    bodyText: 'text-zinc-600',
    pill: 'bg-white border border-zinc-200 text-zinc-700',
    defaultPrimary: '#18181b',
    defaultAccent: '#e11d48',
  },
  luma_warm: {
    dark: false,
    pageBg: 'bg-[#FDF8F6] text-stone-900',
    glow: 'from-rose-200/60 via-orange-100/50 to-amber-50/30',
    card: 'border border-stone-200/70 bg-white/85 backdrop-blur-md shadow-sm',
    subCard: 'bg-orange-50/50 border border-stone-200/60',
    muted: 'text-stone-500',
    bodyText: 'text-stone-600',
    pill: 'bg-white/90 border border-stone-200 text-stone-700',
    defaultPrimary: '#e11d48',
    defaultAccent: '#f97316',
  },
  luma_glass: {
    dark: false,
    pageBg: 'bg-[#F3FAF7] text-slate-900',
    glow: 'from-emerald-200/50 via-teal-100/40 to-sky-100/30',
    card: 'border border-white/80 bg-white/75 backdrop-blur-xl shadow-sm',
    subCard: 'bg-emerald-50/60 border border-emerald-200/50',
    muted: 'text-slate-500',
    bodyText: 'text-slate-600',
    pill: 'bg-white/80 border border-emerald-200/70 text-slate-700',
    defaultPrimary: '#059669',
    defaultAccent: '#0d9488',
  },
  summit: {
    dark: true,
    pageBg: 'bg-[#09090B] text-zinc-100',
    glow: 'from-violet-600/20 via-indigo-500/10 to-transparent',
    card: 'border border-zinc-800/90 bg-zinc-900/80 backdrop-blur-md',
    subCard: 'bg-zinc-800/60 border border-zinc-700/50',
    muted: 'text-zinc-400',
    bodyText: 'text-zinc-300',
    pill: 'bg-zinc-900 border border-zinc-800 text-zinc-200',
    defaultPrimary: '#7c3aed',
    defaultAccent: '#a78bfa',
  },
  executive: {
    dark: true,
    pageBg: 'bg-[#0A0A0A] text-neutral-100',
    glow: 'from-neutral-700/20 via-neutral-800/10 to-transparent',
    card: 'border border-neutral-800 bg-[#121212]',
    subCard: 'bg-neutral-900 border border-neutral-800',
    muted: 'text-neutral-400',
    bodyText: 'text-neutral-300',
    pill: 'bg-neutral-900 border border-neutral-800 text-neutral-200',
    defaultPrimary: '#ffffff',
    defaultAccent: '#a3a3a3',
  },
  cyber_lime: {
    dark: true,
    pageBg: 'bg-[#0B1120] text-slate-100',
    glow: 'from-lime-500/15 via-emerald-500/10 to-transparent',
    card: 'border border-slate-800 bg-slate-900/85 backdrop-blur-md',
    subCard: 'bg-slate-800/70 border border-slate-700/60',
    muted: 'text-slate-400',
    bodyText: 'text-slate-300',
    pill: 'bg-slate-900 border border-slate-800 text-lime-300',
    defaultPrimary: '#84cc16',
    defaultAccent: '#22c55e',
  },
};

export default function LandingPageRenderer({ event, availability, children }) {
  const [openFaq, setOpenFaq] = useState(0);
  const lp = event.landingPage || {};
  const template = lp.template || 'modern';
  const cfg = THEME_CONFIG[template] || THEME_CONFIG.modern;

  const primary = lp.theme?.primaryColor || cfg.defaultPrimary;
  const accent = lp.theme?.accentColor || cfg.defaultAccent;
  const fontFamily = lp.theme?.fontFamily || 'Inter';

  const enabledSections = [...(lp.sections || [])]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const embedUrl = getEmbedUrl(event.promoVideoUrl);
  const eventDate = new Date(event.date);
  const monthLabel = eventDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const dayNumber = eventDate.getDate();

  return (
    <div style={{ fontFamily }} className={`relative min-h-screen overflow-hidden ${cfg.pageBg}`}>
      {/* Ambient Editorial Glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-0 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-b ${cfg.glow} blur-3xl`}
      />

      {/* Luma-style Editorial Hero */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left: Event Identity */}
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              {event.logoImage && (
                <img
                  src={event.logoImage}
                  alt="Event logo"
                  className="h-9 w-9 rounded-xl border border-black/10 bg-white object-cover shadow-sm"
                />
              )}
              <span
                className="rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white shadow-sm"
                style={{
                  backgroundColor: template === 'executive' ? '#262626' : primary,
                }}
              >
                {event.category}
              </span>
              {availability && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    availability.isRegistrationOpen
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : 'bg-rose-500/15 text-rose-400'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      availability.isRegistrationOpen ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                  />
                  {availability.isRegistrationOpen
                    ? `${availability.seatsRemaining} seats available`
                    : 'Registration Closed'}
                </span>
              )}
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:leading-[1.1]">
              {lp.heroHeading || event.name}
            </h1>

            <p className={`max-w-2xl text-base leading-relaxed sm:text-lg ${cfg.bodyText}`}>
              {lp.heroSubheading || event.description}
            </p>

            {/* Luma-style Date & Location Row */}
            <div className="flex flex-wrap gap-4 pt-1">
              <div className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 ${cfg.card}`}>
                <div
                  className={`flex h-10 w-10 flex-col items-center justify-center rounded-xl text-center ${cfg.subCard}`}
                >
                  <span className="text-[9px] font-bold leading-none" style={{ color: accent }}>
                    {monthLabel}
                  </span>
                  <span className="text-sm font-extrabold leading-tight">{dayNumber}</span>
                </div>
                <div>
                  <p className="text-xs font-bold">
                    {eventDate.toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <p className={`flex items-center gap-1 text-xs ${cfg.muted}`}>
                    <Clock className="h-3 w-3" /> {event.startTime} – {event.endTime}
                  </p>
                </div>
              </div>

              <div className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 ${cfg.card}`}>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${cfg.subCard}`}
                >
                  {event.mode === 'online' ? (
                    <Globe className="h-4.5 w-4.5" style={{ color: accent }} />
                  ) : (
                    <MapPin className="h-4.5 w-4.5" style={{ color: accent }} />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold capitalize">{event.mode} Event</p>
                  <p className={`max-w-[200px] truncate text-xs ${cfg.muted}`}>
                    {event.mode === 'online' ? 'Stream link after RSVP' : event.venue || 'Venue TBA'}
                  </p>
                </div>
              </div>
            </div>

            {/* Highlights */}
            {lp.highlights?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {lp.highlights.map((h, i) => (
                  <span
                    key={i}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium ${cfg.pill}`}
                  >
                    <Sparkles className="h-3 w-3" style={{ color: accent }} />
                    {h}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Right: Cover Artwork Card */}
          {event.bannerImage && (
            <div className="lg:col-span-5">
              <div className={`overflow-hidden rounded-3xl p-1.5 ${cfg.card}`}>
                <img
                  src={event.bannerImage}
                  alt={event.name}
                  className="aspect-[16/10] w-full rounded-2xl object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Content + Sticky Registration Sidebar */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Dynamic Sections */}
          <div className="space-y-6 lg:col-span-7">
            {embedUrl && (
              <div className={`overflow-hidden rounded-2xl p-1.5 ${cfg.card}`}>
                <div className="aspect-video w-full overflow-hidden rounded-xl">
                  <iframe
                    src={embedUrl}
                    title="Event Promo Video"
                    className="h-full w-full"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            {event.galleryImages?.length > 0 && (
              <section className={`rounded-2xl p-6 sm:p-7 ${cfg.card}`}>
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="h-5 w-1 rounded-full" style={{ backgroundColor: accent }} />
                  <h2 className="text-lg font-bold tracking-tight">Event Gallery</h2>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {event.galleryImages.map((imgUrl, idx) => (
                    <img
                      key={idx}
                      src={imgUrl}
                      alt={`Gallery ${idx + 1}`}
                      className="aspect-[4/3] w-full rounded-xl object-cover"
                    />
                  ))}
                </div>
              </section>
            )}

            {enabledSections.map((sec) => (
              <section key={sec.id} className={`rounded-2xl p-6 sm:p-7 ${cfg.card}`}>
                <div className="mb-4 flex items-center gap-2.5">
                  <span
                    className="h-5 w-1 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <h2 className="text-lg font-bold tracking-tight">{sec.title}</h2>
                </div>

                {sec.type === 'about' && (
                  <p className={`whitespace-pre-line text-sm leading-relaxed ${cfg.bodyText}`}>
                    {sec.data?.content || event.description}
                  </p>
                )}

                {sec.type === 'schedule' && (
                  <div className="space-y-3">
                    {(sec.data?.items || []).length === 0 ? (
                      <p className={`text-sm ${cfg.muted}`}>Schedule will be announced soon.</p>
                    ) : (
                      sec.data.items.map((item, idx) => (
                        <div
                          key={idx}
                          className={`flex flex-col gap-2 rounded-xl p-4 sm:flex-row sm:items-start sm:gap-4 ${cfg.subCard}`}
                        >
                          <span
                            className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold text-white"
                            style={{
                              backgroundColor: template === 'executive' ? '#262626' : primary,
                            }}
                          >
                            {item.time}
                          </span>
                          <div>
                            <h3 className="text-sm font-bold">{item.title}</h3>
                            {item.speaker && (
                              <p className="text-xs font-medium" style={{ color: accent }}>
                                {item.speaker}
                              </p>
                            )}
                            {item.description && (
                              <p className={`mt-1 text-xs ${cfg.bodyText}`}>{item.description}</p>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {sec.type === 'speakers' && (
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {(sec.data?.items || []).length === 0 ? (
                      <p className={`text-sm ${cfg.muted}`}>Speakers to be announced.</p>
                    ) : (
                      sec.data.items.map((sp, idx) => (
                        <div
                          key={idx}
                          className={`flex items-center gap-3.5 rounded-xl p-3.5 ${cfg.subCard}`}
                        >
                          {sp.avatar ? (
                            <img
                              src={sp.avatar}
                              alt={sp.name}
                              className="h-12 w-12 rounded-full object-cover"
                            />
                          ) : (
                            <div
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                              style={{
                                backgroundColor: template === 'executive' ? '#262626' : primary,
                              }}
                            >
                              {(sp.name || 'SP').slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <h3 className="text-sm font-bold">{sp.name}</h3>
                            <p className="text-xs" style={{ color: accent }}>
                              {sp.role}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {sec.type === 'sponsors' && (
                  <div className="flex flex-wrap gap-3">
                    {(sec.data?.items || []).length === 0 ? (
                      <p className={`text-sm ${cfg.muted}`}>Partnering organizations coming soon.</p>
                    ) : (
                      sec.data.items.map((spon, idx) => (
                        <div
                          key={idx}
                          className={`flex items-center gap-3 rounded-xl px-4 py-2.5 ${cfg.subCard}`}
                        >
                          {spon.logo && (
                            <img src={spon.logo} alt={spon.name} className="h-7 w-7 object-contain" />
                          )}
                          <div>
                            <p className="text-xs font-bold">{spon.name}</p>
                            {spon.tier && <p className={`text-[11px] ${cfg.muted}`}>{spon.tier}</p>}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {sec.type === 'venue' && (
                  <div className="space-y-1.5 text-sm">
                    <p className="font-semibold">
                      {sec.data?.venueName || event.venue || 'Online / TBA'}
                    </p>
                    {sec.data?.directions && (
                      <p className={`text-xs leading-relaxed ${cfg.bodyText}`}>
                        {sec.data.directions}
                      </p>
                    )}
                  </div>
                )}

                {sec.type === 'faqs' && (
                  <div className="space-y-2.5">
                    {(sec.data?.items || []).map((faq, idx) => (
                      <div key={idx} className={`rounded-xl ${cfg.subCard}`}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                          className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold sm:text-sm"
                        >
                          {faq.question}
                          <ChevronDown
                            className={`h-4 w-4 transition ${openFaq === idx ? 'rotate-180' : ''}`}
                          />
                        </button>
                        {openFaq === idx && (
                          <div className={`border-t border-black/5 px-4 py-3 text-xs sm:text-sm ${cfg.bodyText}`}>
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {sec.type === 'contact' && (
                  <div className="flex flex-wrap gap-5 text-xs sm:text-sm">
                    {(sec.data?.email || event.contactEmail) && (
                      <span className="inline-flex items-center gap-2">
                        <Mail className="h-4 w-4" style={{ color: accent }} />
                        {sec.data?.email || event.contactEmail}
                      </span>
                    )}
                    {(sec.data?.phone || event.contactPhone) && (
                      <span className="inline-flex items-center gap-2">
                        <Phone className="h-4 w-4" style={{ color: accent }} />
                        {sec.data?.phone || event.contactPhone}
                      </span>
                    )}
                    {event.organization?.name && (
                      <span className="inline-flex items-center gap-2">
                        <Users className="h-4 w-4" style={{ color: accent }} />
                        Hosted by {event.organization.name}
                      </span>
                    )}
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Right: Ticket & Registration Form Slot */}
          <div className="lg:col-span-5">
            <div className="sticky top-24">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
