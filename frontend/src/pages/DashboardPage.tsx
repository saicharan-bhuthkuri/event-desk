import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Calendar,
  Download,
  FileBadge,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  X,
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

type DashSection = 'overview' | 'events' | 'credentials';

export function DashboardPage({
  user,
  events,
  registeredSlugs,
  credentials,
  onNavigate,
  onLogout,
}: DashboardPageProps) {
  const [section, setSection] = useState<DashSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const registeredEvents = events.filter((ev) =>
    registeredSlugs.includes(ev.slug)
  );

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleDownload = (cred: VerifiedCredential) => {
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
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cred.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: { key: DashSection; label: string; icon: typeof LayoutDashboard }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'events', label: 'My Events', icon: Calendar },
    { key: 'credentials', label: 'Certificates & Offers', icon: Award },
  ];

  return (
    <div className="flex min-h-screen bg-brand-surface/55 text-brand-body">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-brand-heading/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Dedicated Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-brand-border bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-brand-border px-5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-surface p-1 ring-1 ring-brand-border">
              <img
                src="/event-desk-mark.png"
                alt="Event Desk"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="text-left leading-none">
              <div className="font-display text-sm font-bold text-brand-heading">
                Event Desk
              </div>
              <div className="mt-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-brand-primary">
                Participant Portal
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-brand-body hover:bg-brand-surface lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3.5">
          {navItems.map(({ key, label, icon: Icon }) => {
            const active = section === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSection(key);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all ${
                  active
                    ? 'bg-gradient-brand text-white shadow-sm'
                    : 'text-brand-body hover:bg-brand-surface hover:text-brand-heading'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </button>
            );
          })}
          {user.role === 'admin' && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="mt-2 flex w-full items-center gap-3 rounded-xl border border-brand-border bg-brand-surface/70 px-3 py-2.5 text-left text-sm font-semibold text-brand-heading hover:bg-brand-surface"
            >
              <ShieldCheck className="h-4 w-4 text-brand-magenta" />
              Switch to Admin
            </button>
          )}
        </nav>

        <div className="space-y-1.5 border-t border-brand-border p-3.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-brand-body hover:bg-brand-surface hover:text-brand-heading"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public Site
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brand-border bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-brand-border text-brand-heading lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-display text-lg font-bold text-brand-heading sm:text-xl">
              {navItems.find((n) => n.key === section)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 rounded-full border border-brand-border bg-brand-surface/70 py-1 pl-1 pr-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-brand text-[11px] font-bold text-white">
              {initials}
            </div>
            <span className="hidden text-xs font-semibold text-brand-heading sm:inline">
              {user.name}
            </span>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          {(section === 'overview' || section === 'events') && (
            <div className="space-y-6">
              {section === 'overview' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
                    <div className="text-xs text-brand-body">Registered Events</div>
                    <div className="mt-2 font-display text-3xl font-bold text-brand-heading">
                      {registeredEvents.length}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
                    <div className="text-xs text-brand-body">Certificates &amp; Offers</div>
                    <div className="mt-2 font-display text-3xl font-bold text-gradient">
                      {credentials.length}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-brand-heading">
                    Your Registered Events
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('events')}
                    className="text-xs font-bold text-brand-primary hover:text-brand-magenta"
                  >
                    Browse events →
                  </button>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {registeredEvents.map((ev) => (
                    <div
                      key={ev.slug}
                      className="tactile-card rounded-2xl p-5"
                    >
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        Confirmed
                      </span>
                      <h3 className="mt-3 font-display text-lg font-bold text-brand-heading">
                        {ev.title}
                      </h3>
                      <p className="mt-1 text-xs text-brand-body">
                        {ev.date} · {ev.location}
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate('event-detail', ev.slug)}
                        className="mt-4 text-xs font-bold text-brand-primary hover:text-brand-magenta"
                      >
                        Open Event Details →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {(section === 'overview' || section === 'credentials') && (
            <div className={section === 'overview' ? 'mt-8' : ''}>
              <h2 className="mb-3 font-display text-lg font-bold text-brand-heading">
                Offer Letters &amp; Certificates
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {credentials.map((cred) => (
                  <div
                    key={cred.id}
                    className="tactile-card flex flex-col justify-between rounded-2xl p-5"
                  >
                    <div>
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
                      onClick={() => handleDownload(cred)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-heading px-4 py-2 text-xs font-semibold text-white hover:bg-brand-violet"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
