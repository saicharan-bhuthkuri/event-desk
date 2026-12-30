import {
  Award,
  Calendar,
  Download,
  FileBadge,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import type {
  DemoUser,
  EventItem,
  VerifiedCredential,
} from '../data/platformData';
import type { PageRoute } from '../routes';

interface DashboardPageProps {
  user: DemoUser;
  events: EventItem[];
  registeredSlugs: string[];
  credentials: VerifiedCredential[];
  onNavigate: (route: PageRoute, param?: string) => void;
  onLogout: () => void;
}

export function DashboardPage({
  user,
  events,
  registeredSlugs,
  credentials,
  onNavigate,
  onLogout,
}: DashboardPageProps) {
  const registeredEvents = events.filter((ev) =>
    registeredSlugs.includes(ev.slug)
  );

  const handleDownloadCredential = (cred: VerifiedCredential) => {
    const content = [
      `EVENT DESK — OFFICIAL ${cred.kind.toUpperCase()}`,
      `Verification ID: ${cred.id}`,
      `Status: ${cred.status}`,
      '',
      `Awarded to: ${cred.holderName}`,
      `Program: ${cred.program}`,
      `Role / Award: ${cred.roleOrAward}`,
      `Issued Date: ${cred.issuedDate}`,
      `Issuer: ${cred.issuer}`,
      '',
      'Verify online at the Event Desk Verify page.',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cred.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-[78vh] bg-brand-surface/45 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-brand-border bg-white p-6 shadow-soft sm:flex-row sm:items-center sm:p-7">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-primary">
              Participant Dashboard
            </span>
            <h1 className="mt-1 font-display text-2xl font-bold text-brand-heading sm:text-3xl">
              Welcome back, {user.name}
            </h1>
            <p className="mt-1 text-xs text-brand-body sm:text-sm">
              {user.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {user.role === 'admin' && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-heading px-4 py-2 text-xs font-semibold text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-brand-magenta" />
                Open Admin Panel
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-heading hover:bg-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Registered Events */}
        <div className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-brand-heading">
              Your Registered Events ({registeredEvents.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="text-xs font-bold text-brand-primary hover:text-brand-magenta"
            >
              Browse more events →
            </button>
          </div>

          {registeredEvents.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-brand-border bg-white p-8 text-center text-sm text-brand-body">
              You haven&apos;t registered for any upcoming events yet.
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {registeredEvents.map((ev) => (
                <div
                  key={ev.slug}
                  className="tactile-card flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        Confirmed
                      </span>
                      <span className="font-mono text-[11px] text-brand-body">
                        {ev.mode}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-brand-heading">
                      {ev.title}
                    </h3>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-brand-body">
                      <Calendar className="h-3.5 w-3.5 text-brand-primary" />
                      {ev.date} · {ev.location}
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end border-t border-brand-border pt-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('event-detail', ev.slug)}
                      className="text-xs font-bold text-brand-primary hover:text-brand-magenta"
                    >
                      Open Event Page →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Issued Offer Letters & Certificates */}
        <div className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-brand-heading">
              Offer Letters &amp; Certificates
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('verify')}
              className="text-xs font-bold text-brand-primary hover:text-brand-magenta"
            >
              Verify any ID →
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {credentials.map((cred) => (
              <div
                key={cred.id}
                className="tactile-card tactile-card-hover flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                        cred.kind === 'Offer Letter'
                          ? 'bg-brand-magenta/10 text-brand-magenta'
                          : 'bg-brand-primary/10 text-brand-primary'
                      }`}
                    >
                      {cred.kind === 'Offer Letter' ? (
                        <FileBadge className="h-3 w-3" />
                      ) : (
                        <Award className="h-3 w-3" />
                      )}
                      {cred.kind}
                    </span>
                    <span className="font-mono text-[10px] text-emerald-700">
                      Valid
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-base font-bold text-brand-heading">
                    {cred.program}
                  </h3>
                  <p className="mt-1 text-xs text-brand-body">
                    {cred.roleOrAward}
                  </p>
                  <p className="mt-2 font-mono text-[11px] font-semibold text-brand-primary">
                    {cred.id}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDownloadCredential(cred)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-heading px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-violet"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download {cred.kind}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
