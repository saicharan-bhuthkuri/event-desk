import { useState, type FormEvent } from 'react';
import {
  Award,
  CalendarPlus,
  CheckCircle2,
  FilePlus2,
  LogOut,
} from 'lucide-react';
import type {
  CircularItem,
  DemoUser,
  EventItem,
  VerifiedCredential,
} from '../data/platformData';

interface AdminPageProps {
  user: DemoUser;
  events: EventItem[];
  circulars: CircularItem[];
  credentials: VerifiedCredential[];
  onCreateEvent: (event: EventItem) => void;
  onPublishCircular: (circular: CircularItem) => void;
  onIssueCredential: (cred: VerifiedCredential) => void;
  onLogout: () => void;
}

type AdminTab = 'events' | 'circulars' | 'credentials';

export function AdminPage({
  user,
  events,
  circulars,
  credentials,
  onCreateEvent,
  onPublishCircular,
  onIssueCredential,
  onLogout,
}: AdminPageProps) {
  const [tab, setTab] = useState<AdminTab>('events');
  const [toast, setToast] = useState('');

  // Event Form
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState('Mar 12, 2027');
  const [evLocation, setEvLocation] = useState('Main Auditorium');
  const [evType, setEvType] = useState<EventItem['type']>('Hackathon');

  // Circular Form
  const [cirTitle, setCirTitle] = useState('');
  const [cirCategory, setCirCategory] =
    useState<CircularItem['category']>('Announcement');
  const [cirSummary, setCirSummary] = useState('');

  // Credential Form
  const [credName, setCredName] = useState('');
  const [credProgram, setCredProgram] = useState('');
  const [credKind, setCredKind] =
    useState<VerifiedCredential['kind']>('Certificate');
  const [credRole, setCredRole] = useState('Verified Completion');

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleAddEvent = (e: FormEvent) => {
    e.preventDefault();
    const slug = evTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    onCreateEvent({
      slug: slug || `event-${Date.now()}`,
      title: evTitle,
      type: evType,
      status: 'Upcoming',
      date: evDate,
      mode: 'Hybrid',
      location: evLocation,
      fee: 'Free',
      summary: 'Published directly from the Event Desk Admin Panel.',
      problemStatements: [
        { code: 'TR-01', title: 'Primary Event Track', track: evType },
      ],
      schedule: [
        { time: '09:00 AM', activity: 'Check-In & Welcome', venue: evLocation },
      ],
      rules: ['Follow official Event Desk participation guidelines.'],
      prizes: [{ rank: 'Recognition', reward: 'Verified Digital Certificate' }],
    });
    setEvTitle('');
    flash('New event published to the Events & Hackathons directory.');
  };

  const handleAddCircular = (e: FormEvent) => {
    e.preventDefault();
    const refNo = `ED/CIR/2027/0${circulars.length + 43}`;
    onPublishCircular({
      id: `cir-${Date.now()}`,
      refNo,
      title: cirTitle,
      category: cirCategory,
      date: 'Dec 30, 2026',
      summary: cirSummary,
      body: [cirSummary, 'Published via Event Desk Admin Panel.'],
    });
    setCirTitle('');
    setCirSummary('');
    flash(`Circular ${refNo} published to the Notice Board.`);
  };

  const handleIssue = (e: FormEvent) => {
    e.preventDefault();
    const prefix = credKind === 'Offer Letter' ? 'ED-OFFER' : 'ED-CERT';
    const id = `${prefix}-2027-${Math.floor(2000 + Math.random() * 7999)}`;
    onIssueCredential({
      id,
      kind: credKind,
      holderName: credName,
      email: 'recipient@example.com',
      program: credProgram,
      roleOrAward: credRole,
      issuedDate: 'Dec 30, 2026',
      status: 'Valid',
      issuer: 'Event Desk Operations Team',
    });
    setCredName('');
    setCredProgram('');
    flash(`Issued ${credKind} (${id}) — now live on Verify page!`);
  };

  return (
    <div className="min-h-[78vh] bg-brand-surface/45 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-brand-border bg-white p-6 shadow-soft sm:flex-row sm:items-center sm:p-7">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-magenta">
              Organizer Admin Panel
            </span>
            <h1 className="mt-1 font-display text-2xl font-bold text-brand-heading sm:text-3xl">
              Manage Events, Circulars &amp; Credentials
            </h1>
            <p className="mt-1 text-xs text-brand-body">
              Signed in as {user.name} ({user.email})
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-brand-border bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-heading hover:bg-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {/* Toast */}
        {toast && (
          <div className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            {toast}
          </div>
        )}

        {/* Stats Row */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="rounded-2xl border border-brand-border bg-white p-4">
            <div className="text-xs text-brand-body">Events</div>
            <div className="mt-1 font-display text-2xl font-bold text-brand-heading">
              {events.length}
            </div>
          </div>
          <div className="rounded-2xl border border-brand-border bg-white p-4">
            <div className="text-xs text-brand-body">Circulars</div>
            <div className="mt-1 font-display text-2xl font-bold text-brand-heading">
              {circulars.length}
            </div>
          </div>
          <div className="rounded-2xl border border-brand-border bg-white p-4">
            <div className="text-xs text-brand-body">Issued IDs</div>
            <div className="mt-1 font-display text-2xl font-bold text-brand-primary">
              {credentials.length}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 inline-flex flex-wrap gap-1.5 rounded-2xl border border-brand-border bg-white p-1.5 shadow-sm">
          {(
            [
              { key: 'events', label: 'Create Event', icon: CalendarPlus },
              { key: 'circulars', label: 'Publish Circular', icon: FilePlus2 },
              { key: 'credentials', label: 'Issue Certificate / Offer', icon: Award },
            ] as const
          ).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                tab === key
                  ? 'bg-gradient-brand text-white shadow-sm'
                  : 'text-brand-body hover:text-brand-heading'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Active Form Card */}
        <div className="mt-6 rounded-3xl border border-brand-border bg-white p-6 shadow-elevated sm:p-8">
          {tab === 'events' && (
            <form onSubmit={handleAddEvent} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-brand-heading">
                  Event Title
                </label>
                <input
                  type="text"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="e.g., Spring Design Hackathon 2027"
                  className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-brand-heading">
                  Type
                </label>
                <select
                  value={evType}
                  onChange={(e) => setEvType(e.target.value as EventItem['type'])}
                  className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:outline-none"
                >
                  <option>Hackathon</option>
                  <option>Workshop</option>
                  <option>Program</option>
                  <option>Summit</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-brand-heading">
                  Date
                </label>
                <input
                  type="text"
                  required
                  value={evDate}
                  onChange={(e) => setEvDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-brand-heading">
                  Location / Venue
                </label>
                <input
                  type="text"
                  required
                  value={evLocation}
                  onChange={(e) => setEvLocation(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-glow"
                >
                  Publish Event
                </button>
              </div>
            </form>
          )}

          {tab === 'circulars' && (
            <form onSubmit={handleAddCircular} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-brand-heading">
                    Circular Title
                  </label>
                  <input
                    type="text"
                    required
                    value={cirTitle}
                    onChange={(e) => setCirTitle(e.target.value)}
                    placeholder="e.g., Updated Reporting Time Notice"
                    className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-heading">
                    Category
                  </label>
                  <select
                    value={cirCategory}
                    onChange={(e) =>
                      setCirCategory(e.target.value as CircularItem['category'])
                    }
                    className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:outline-none"
                  >
                    <option>Announcement</option>
                    <option>Schedule</option>
                    <option>Results</option>
                    <option>Guidelines</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-brand-heading">
                  Summary / Notice Text
                </label>
                <textarea
                  rows={4}
                  required
                  value={cirSummary}
                  onChange={(e) => setCirSummary(e.target.value)}
                  placeholder="Write the official notice content..."
                  className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-glow"
              >
                Publish Circular
              </button>
            </form>
          )}

          {tab === 'credentials' && (
            <form onSubmit={handleIssue} className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-brand-heading">
                  Document Type
                </label>
                <select
                  value={credKind}
                  onChange={(e) =>
                    setCredKind(e.target.value as VerifiedCredential['kind'])
                  }
                  className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:outline-none"
                >
                  <option>Certificate</option>
                  <option>Offer Letter</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-brand-heading">
                  Recipient Full Name
                </label>
                <input
                  type="text"
                  required
                  value={credName}
                  onChange={(e) => setCredName(e.target.value)}
                  placeholder="e.g., Priya Nair"
                  className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-brand-heading">
                  Program / Event Name
                </label>
                <input
                  type="text"
                  required
                  value={credProgram}
                  onChange={(e) => setCredProgram(e.target.value)}
                  placeholder="e.g., Ignite Build Sprint 2027"
                  className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-brand-heading">
                  Role / Award
                </label>
                <input
                  type="text"
                  required
                  value={credRole}
                  onChange={(e) => setCredRole(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-glow"
                >
                  Issue &amp; Activate Verification ID
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
