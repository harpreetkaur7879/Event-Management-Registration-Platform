import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ImageUpload from '../components/ImageUpload';
import api from '../api/client';
import toast from 'react-hot-toast';
import { Loader2, Plus, Trash2, ArrowRight } from 'lucide-react';

const CATEGORIES = [
  'Conference',
  'Workshop',
  'Hackathon',
  'Webinar',
  'Meetup',
  'Concert & Cultural',
  'Sports',
  'Other',
];

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'Conference',
    date: '',
    startTime: '10:00',
    endTime: '17:00',
    mode: 'offline',
    venue: '',
    onlineLink: '',
    organizerName: '',
    contactEmail: '',
    contactPhone: '',
    bannerImage: '',
    logoImage: '',
    promoVideoUrl: '',
    maxRegistrations: 250,
    registrationStart: '',
    registrationEnd: '',
  });

  const [tickets, setTickets] = useState([
    { name: 'General Admission', description: 'Standard free entry pass', quantity: 150 },
    { name: 'Student Pass', description: 'For university & college students', quantity: 100 },
  ]);

  const addTicket = () => {
    setTickets([...tickets, { name: '', description: '', quantity: 50 }]);
  };

  const removeTicket = (idx) => {
    if (tickets.length === 1) return;
    setTickets(tickets.filter((_, i) => i !== idx));
  };

  const updateTicket = (idx, key, val) => {
    setTickets(tickets.map((t, i) => (i === idx ? { ...t, [key]: val } : t)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        ticketCategories: tickets.filter((t) => t.name.trim()),
      };
      const res = await api.post('/events', payload);
      toast.success('Event created! Customize your landing page next.');
      navigate(`/events/${res.data.event._id}/builder`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create event');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Create New Event
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Step 1 of 2: Enter core event details and ticket capacities. Next, customize your landing
            page & registration form.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Details */}
          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-slate-900">Basic Details</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Event Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., TechFest 2027"
                  className="input-field"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe what attendees will learn, experience, and gain..."
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Event Mode *
                </label>
                <select
                  value={form.mode}
                  onChange={(e) => setForm({ ...form, mode: e.target.value })}
                  className="input-field"
                >
                  <option value="offline">In-Person (Offline)</option>
                  <option value="online">Virtual (Online)</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Event Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Start Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    End Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              {form.mode !== 'online' && (
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Venue / Location
                  </label>
                  <input
                    type="text"
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    placeholder="Convention Center, 120 Market St, San Francisco"
                    className="input-field"
                  />
                </div>
              )}

              {form.mode !== 'offline' && (
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Meeting / Stream Link (optional)
                  </label>
                  <input
                    type="url"
                    value={form.onlineLink}
                    onChange={(e) => setForm({ ...form, onlineLink: e.target.value })}
                    placeholder="https://meet.example.com/techfest"
                    className="input-field"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Organizer & Media */}
          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Organizer Contact & Media
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Organizer Name
                </label>
                <input
                  type="text"
                  value={form.organizerName}
                  onChange={(e) => setForm({ ...form, organizerName: e.target.value })}
                  placeholder="Defaults to org name"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  placeholder="events@org.com"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  placeholder="+1 555 0199"
                  className="input-field"
                />
              </div>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <ImageUpload
                label="Event Banner Image"
                value={form.bannerImage}
                onChange={(url) => setForm({ ...form, bannerImage: url })}
                hint="Wide 16:9 image recommended"
              />
              <ImageUpload
                label="Event Logo"
                value={form.logoImage}
                onChange={(url) => setForm({ ...form, logoImage: url })}
                hint="Square badge or emblem"
              />
            </div>

            <div className="mt-5">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Promotional Video Link (YouTube / Vimeo, optional)
              </label>
              <input
                type="url"
                value={form.promoVideoUrl}
                onChange={(e) => setForm({ ...form, promoVideoUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
                className="input-field"
              />
            </div>
          </section>

          {/* Ticket Categories & Capacity */}
          <section className="card p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Ticket Categories & Capacity
                </h2>
                <p className="text-xs text-slate-500">All passes are free for participants.</p>
              </div>
              <button type="button" onClick={addTicket} className="btn-secondary px-3 py-1.5 text-xs">
                <Plus className="h-3.5 w-3.5" /> Add Tier
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {tickets.map((t, idx) => (
                <div
                  key={idx}
                  className="grid items-end gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-12"
                >
                  <div className="sm:col-span-4">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Tier Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={t.name}
                      onChange={(e) => updateTicket(idx, 'name', e.target.value)}
                      placeholder="VIP / General"
                      className="input-field"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Description
                    </label>
                    <input
                      type="text"
                      value={t.description}
                      onChange={(e) => updateTicket(idx, 'description', e.target.value)}
                      placeholder="Includes keynote & workshop access"
                      className="input-field"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-600">Seats *</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={t.quantity}
                      onChange={(e) => updateTicket(idx, 'quantity', Number(e.target.value))}
                      className="input-field"
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => removeTicket(idx)}
                      disabled={tickets.length === 1}
                      className="rounded-lg p-2.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Max Event Capacity
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.maxRegistrations}
                  onChange={(e) => setForm({ ...form, maxRegistrations: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Registration Opens
                </label>
                <input
                  type="datetime-local"
                  value={form.registrationStart}
                  onChange={(e) => setForm({ ...form, registrationStart: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Registration Closes
                </label>
                <input
                  type="datetime-local"
                  value={form.registrationEnd}
                  onChange={(e) => setForm({ ...form, registrationEnd: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          </section>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary px-6">
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Create & Open Page Builder <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
