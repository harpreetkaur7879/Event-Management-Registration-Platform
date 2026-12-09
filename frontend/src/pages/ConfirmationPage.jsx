import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import api from '../api/client';
import { CheckCircle2, Download, Calendar, MapPin, Clock, Loader2, ArrowLeft } from 'lucide-react';

export default function ConfirmationPage() {
  const { registrationId } = useParams();
  const location = useLocation();
  const [reg, setReg] = useState(location.state?.registration || null);
  const [loading, setLoading] = useState(!location.state?.registration);

  useEffect(() => {
    if (reg) return;
    api
      .get(`/public/registrations/${registrationId}`)
      .then((res) => setReg(res.data.registration))
      .finally(() => setLoading(false));
  }, [registrationId, reg]);

  const downloadTicket = () => {
    if (!reg?.qrCodeDataUrl) return;
    const link = document.createElement('a');
    link.href = reg.qrCodeDataUrl;
    link.download = `${reg.registrationId}-ticket.png`;
    link.click();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!reg) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Ticket Not Found</h1>
        <Link to="/" className="btn-primary mt-4">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-lg">
        <div className="card overflow-hidden p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
            Registration Confirmed!
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            A confirmation email has been sent to{' '}
            <span className="font-medium text-slate-700">
              {reg.participantEmail || 'your inbox'}
            </span>
          </p>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Registration ID
              </span>
              <span className="font-mono text-sm font-bold text-indigo-600">
                {reg.registrationId}
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <p className="font-display text-base font-bold text-slate-900">{reg.event?.name}</p>
              <p className="inline-flex items-center gap-2 text-slate-600">
                <Calendar className="h-4 w-4 text-indigo-500" />
                {new Date(reg.event?.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
              <p className="flex items-center gap-2 text-slate-600">
                <Clock className="h-4 w-4 text-indigo-500" />
                {reg.event?.startTime} – {reg.event?.endTime}
              </p>
              <p className="flex items-center gap-2 text-slate-600">
                <MapPin className="h-4 w-4 text-indigo-500" />
                {reg.event?.mode === 'online' ? 'Online Event' : reg.event?.venue || 'Venue TBA'}
              </p>
              <div className="pt-2">
                <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                  {reg.ticketCategoryName}
                </span>
              </div>
            </div>
          </div>

          {reg.qrCodeDataUrl && (
            <div className="mt-6 flex flex-col items-center">
              <img
                src={reg.qrCodeDataUrl}
                alt="Ticket QR Code"
                className="h-44 w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
              />
              <button onClick={downloadTicket} className="btn-primary mt-4 w-full">
                <Download className="h-4 w-4" /> Download QR Ticket
              </button>
            </div>
          )}

          {reg.event?.slug && (
            <Link
              to={`/event/${reg.event.slug}`}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Event Page
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
