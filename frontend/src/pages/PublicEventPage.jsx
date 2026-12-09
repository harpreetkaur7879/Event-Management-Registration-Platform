import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import LandingPageRenderer from '../components/LandingPageRenderer';
import toast from 'react-hot-toast';
import { Loader2, Ticket, CheckCircle2, AlertCircle } from 'lucide-react';

export default function PublicEventPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedTicketId, setSelectedTicketId] = useState('');
  const [responses, setResponses] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/public/events/${slug}`)
      .then((res) => {
        setEvent(res.data.event);
        setAvailability(res.data.availability);
        const firstAvailable = res.data.event.ticketCategories.find(
          (t) => t.quantity - t.registeredCount > 0
        );
        if (firstAvailable) {
          setSelectedTicketId(firstAvailable._id);
        }
      })
      .catch((err) => {
        setErrorMsg(err.response?.data?.message || 'Event not found');
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleFieldChange = (name, value) => {
    setResponses((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxToggle = (name, option) => {
    const current = Array.isArray(responses[name]) ? responses[name] : [];
    const next = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];
    handleFieldChange(name, next);
  };

  const handleFileUpload = async (name, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      handleFieldChange(name, res.data.url);
      toast.success('File attached');
    } catch {
      toast.error('File upload failed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTicketId) {
      toast.error('Please select a ticket category');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/public/events/${slug}/register`, {
        ticketCategoryId: selectedTicketId,
        responses,
      });
      toast.success('Registration confirmed!');
      navigate(`/ticket/${res.data.registration.registrationId}`, {
        state: { registration: res.data.registration },
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (errorMsg || !event) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <AlertCircle className="h-12 w-12 text-rose-500" />
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">Event Unavailable</h1>
        <p className="mt-2 text-sm text-slate-600">{errorMsg}</p>
      </div>
    );
  }

  const primary = event.landingPage?.theme?.primaryColor || '#4f46e5';

  return (
    <LandingPageRenderer event={event} availability={availability}>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">Reserve Your Spot</h2>
            <p className="text-xs text-slate-500">Free registration • Instant QR ticket</p>
          </div>
          <Ticket className="h-6 w-6" style={{ color: primary }} />
        </div>

        {!availability?.isRegistrationOpen ? (
          <div className="mt-6 rounded-xl bg-rose-50 p-5 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-rose-500" />
            <h3 className="mt-2 font-display text-base font-bold text-rose-900">
              Registrations Closed
            </h3>
            <p className="mt-1 text-xs text-rose-700">
              {availability?.isSoldOut
                ? 'All seats for this event have been claimed.'
                : availability?.isAfterEnd
                ? 'The registration deadline has passed.'
                : availability?.isBeforeStart
                ? 'Registration has not opened yet.'
                : 'This event is currently not accepting registrations.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {/* Ticket Categories */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Select Ticket Category
              </label>
              <div className="space-y-2">
                {event.ticketCategories.map((cat) => {
                  const remaining = Math.max(0, cat.quantity - cat.registeredCount);
                  const soldOut = remaining === 0;
                  const isSelected = selectedTicketId === cat._id;

                  return (
                    <button
                      key={cat._id}
                      type="button"
                      disabled={soldOut}
                      onClick={() => setSelectedTicketId(cat._id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition ${
                        soldOut
                          ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-50'
                          : isSelected
                          ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">{cat.name}</p>
                        {cat.description && (
                          <p className="mt-0.5 text-xs text-slate-500">{cat.description}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="block text-xs font-bold text-emerald-600">FREE</span>
                        <span className="text-[11px] text-slate-500">
                          {soldOut ? 'Sold out' : `${remaining} left`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Form Fields */}
            <div className="space-y-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Participant Details
              </label>

              {event.formFields.map((fld) => (
                <div key={fld.id}>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {fld.label} {fld.required && <span className="text-rose-500">*</span>}
                  </label>

                  {fld.type === 'long_text' && (
                    <textarea
                      rows={3}
                      required={fld.required}
                      minLength={fld.validation?.minLength}
                      maxLength={fld.validation?.maxLength}
                      placeholder={fld.placeholder}
                      value={responses[fld.name] || ''}
                      onChange={(e) => handleFieldChange(fld.name, e.target.value)}
                      className="input-field"
                    />
                  )}

                  {['short_text', 'email', 'phone', 'number', 'date'].includes(fld.type) && (
                    <input
                      type={
                        fld.type === 'short_text'
                          ? 'text'
                          : fld.type === 'phone'
                          ? 'tel'
                          : fld.type
                      }
                      required={fld.required}
                      minLength={fld.validation?.minLength}
                      maxLength={fld.validation?.maxLength}
                      min={fld.validation?.min}
                      max={fld.validation?.max}
                      placeholder={fld.placeholder}
                      value={responses[fld.name] || ''}
                      onChange={(e) => handleFieldChange(fld.name, e.target.value)}
                      className="input-field"
                    />
                  )}

                  {fld.type === 'dropdown' && (
                    <select
                      required={fld.required}
                      value={responses[fld.name] || ''}
                      onChange={(e) => handleFieldChange(fld.name, e.target.value)}
                      className="input-field"
                    >
                      <option value="">Select an option...</option>
                      {(fld.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  )}

                  {fld.type === 'radio' && (
                    <div className="space-y-2">
                      {(fld.options || []).map((opt) => (
                        <label key={opt} className="flex items-center gap-2 text-sm text-slate-700">
                          <input
                            type="radio"
                            name={fld.name}
                            required={fld.required}
                            checked={responses[fld.name] === opt}
                            onChange={() => handleFieldChange(fld.name, opt)}
                            className="h-4 w-4 text-indigo-600"
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  )}

                  {fld.type === 'checkbox' && (
                    <div className="space-y-2">
                      {(fld.options || []).map((opt) => (
                        <label key={opt} className="flex items-center gap-2 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            checked={
                              Array.isArray(responses[fld.name]) &&
                              responses[fld.name].includes(opt)
                            }
                            onChange={() => handleCheckboxToggle(fld.name, opt)}
                            className="h-4 w-4 rounded text-indigo-600"
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  )}

                  {fld.type === 'file' && (
                    <input
                      type="file"
                      required={fld.required && !responses[fld.name]}
                      onChange={(e) => handleFileUpload(fld.name, e.target.files?.[0])}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-indigo-700"
                    />
                  )}
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{ backgroundColor: primary }}
              className="flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:opacity-95 disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" /> Complete Registration
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </LandingPageRenderer>
  );
}
