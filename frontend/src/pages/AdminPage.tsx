import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  ImagePlus,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { DemoUser, EventItem } from '../data/platformData';
import { uploadEventAssetApi } from '../lib/api';
import { BrandSelect } from '../components/BrandSelect';
import { ParticipantsPanel } from '../components/ParticipantsPanel';
import type { PageRoute } from '../routes';

interface AdminPageProps {
  user: DemoUser;
  events: EventItem[];
  onCreateEvent: (event: EventItem) => Promise<void>;
  onUpdateEvent: (slug: string, event: EventItem) => Promise<void>;
  onDeleteEvent: (slug: string) => Promise<void>;
  onNavigate: (route: PageRoute, param?: string) => void;
  onLogout: () => void;
}

type AdminSection = 'overview' | 'events' | 'participants' | 'users';

const NAV_ITEMS: { key: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'events', label: 'Events', icon: CalendarDays },
  { key: 'participants', label: 'Participants', icon: ClipboardList },
  { key: 'users', label: 'Team & Roles', icon: Users },
];

export function AdminPage({
  user,
  events,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  onNavigate,
  onLogout,
}: AdminPageProps) {
  const [section, setSection] = useState<AdminSection>('events');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Event Create / Edit Modal State
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState<EventItem['type']>('Hackathon');
  const [evStatus, setEvStatus] = useState<EventItem['status']>('Upcoming');
  const [evMode, setEvMode] = useState<EventItem['mode']>('Hybrid');
  const [evDate, setEvDate] = useState('');
  const [evLocation, setEvLocation] = useState('');
  const [evFee, setEvFee] = useState('Free');
  const [evSummary, setEvSummary] = useState('');
  const [evBannerUrl, setEvBannerUrl] = useState('');
  const [evPdfUrl, setEvPdfUrl] = useState('');
  const [evPdfName, setEvPdfName] = useState('');
  const [evWhatsappLink, setEvWhatsappLink] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingEvent, setSavingEvent] = useState(false);

  const flash = (msg: string) => {
    setErrorMsg('');
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const resetEventForm = () => {
    setEditingSlug(null);
    setEvTitle('');
    setEvType('Hackathon');
    setEvStatus('Upcoming');
    setEvMode('Hybrid');
    setEvDate('');
    setEvLocation('');
    setEvFee('Free');
    setEvSummary('');
    setEvBannerUrl('');
    setEvPdfUrl('');
    setEvPdfName('');
    setEvWhatsappLink('');
  };

  const openCreateEventModal = () => {
    resetEventForm();
    setErrorMsg('');
    setEventModalOpen(true);
  };

  const startEditEvent = (ev: EventItem) => {
    setEditingSlug(ev.slug);
    setEvTitle(ev.title);
    setEvType(ev.type);
    setEvStatus(ev.status);
    setEvMode(ev.mode);
    setEvDate(ev.date);
    setEvLocation(ev.location);
    setEvFee(ev.fee);
    setEvSummary(ev.summary);
    setEvBannerUrl(ev.bannerUrl || '');
    setEvPdfUrl(ev.pdfUrl || '');
    setEvPdfName(ev.pdfName || '');
    setEvWhatsappLink(ev.whatsappGroupLink || '');
    setErrorMsg('');
    setEventModalOpen(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setErrorMsg('');
    try {
      const res = await uploadEventAssetApi(file);
      setEvBannerUrl(res.url);
      flash('Banner image uploaded successfully.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();
    setSavingEvent(true);
    setErrorMsg('');

    const payload: EventItem = {
      slug:
        editingSlug ||
        evTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, ''),
      title: evTitle.trim(),
      type: evType,
      status: evStatus,
      date: evDate.trim(),
      mode: evMode,
      location: evLocation.trim(),
      fee: evFee.trim() || 'Free',
      summary:
        evSummary.trim() || 'Published directly from Event Desk Console.',
      bannerUrl: evBannerUrl || undefined,
      pdfUrl: evPdfUrl || undefined,
      pdfName: evPdfName || undefined,
      whatsappGroupLink: evWhatsappLink.trim() || undefined,
      problemStatements: [
        { code: 'TR-01', title: 'Primary Event Track', track: evType },
      ],
      schedule: [
        { time: '09:00 AM', activity: 'Check-In & Welcome', venue: evLocation.trim() },
      ],
      rules: ['Follow official Event Desk participation guidelines.'],
      prizes: [{ rank: 'Recognition', reward: 'Verified Digital Certificate' }],
    };

    try {
      if (editingSlug) {
        await onUpdateEvent(editingSlug, payload);
        flash(`Updated "${payload.title}" in Turso database.`);
      } else {
        await onCreateEvent(payload);
        flash(`Published "${payload.title}" to Turso database.`);
      }
      resetEventForm();
      setEventModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save event.');
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDelete = async (ev: EventItem) => {
    setErrorMsg('');
    try {
      await onDeleteEvent(ev.slug);
      if (editingSlug === ev.slug) resetEventForm();
      flash(`Deleted "${ev.title}" from Turso database.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete event.');
    }
  };

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const currentLabel =
    NAV_ITEMS.find((i) => i.key === section)?.label ?? 'Overview';

  return (
    <div className="flex min-h-screen bg-brand-surface/55 text-brand-body">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-brand-heading/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Standalone Fixed Left Sidebar */}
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
              <div className="mt-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-brand-magenta">
                {user.role === 'developer' ? 'Developer Console' : 'Admin Console'}
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-brand-body hover:bg-brand-surface lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3.5">
          <div className="px-3 pb-1.5 pt-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-body/65">
            Management
          </div>
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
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
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-display text-lg font-bold text-brand-heading sm:text-xl">
              {currentLabel}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full bg-brand-magenta/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-brand-magenta sm:inline-flex">
              <ShieldCheck className="h-3 w-3" />
              {user.role === 'developer' ? 'Protected Developer' : 'Organizer / Admin'}
            </span>
            <div className="flex items-center gap-2.5 rounded-full border border-brand-border bg-brand-surface/70 py-1 pl-1 pr-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-brand text-[11px] font-bold text-white">
                {initials}
              </div>
              <span className="hidden max-w-[140px] truncate text-xs font-semibold text-brand-heading sm:inline">
                {user.name}
              </span>
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 pb-24 sm:p-6 lg:p-8 lg:pb-8">
          {toast && (
            <div className="mb-5 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              {toast}
            </div>
          )}

          {errorMsg && (
            <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
                  <div className="text-xs font-medium text-brand-body">Turso Events</div>
                  <div className="mt-2 font-display text-3xl font-bold text-brand-heading">
                    {events.length}
                  </div>
                </div>
                <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
                  <div className="text-xs font-medium text-brand-body">Protected Roles</div>
                  <div className="mt-2 font-display text-3xl font-bold text-gradient">
                    Active
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {[
                  { target: 'events' as const, title: 'Create / Edit Events', desc: 'Upload banners & manage live events in Turso', icon: CalendarPlus },
                  { target: 'participants' as const, title: 'View Participants', desc: 'Search, filter, inspect & export registrations', icon: ClipboardList },
                ].map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.target}
                      type="button"
                      onClick={() => setSection(act.target)}
                      className="tactile-card tactile-card-hover flex flex-col items-start rounded-2xl p-5 text-left"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-surface text-brand-primary ring-1 ring-brand-border">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="mt-4 font-display text-base font-bold text-brand-heading">
                        {act.title}
                      </h2>
                      <p className="mt-1 text-xs text-brand-body">{act.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Full-Width Live Events View + Modal Popup for Create/Edit */}
          {section === 'events' && (
            <div className="space-y-5">
              {/* Top Action Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-brand-border bg-white p-6 shadow-sm">
                <div>
                  <h2 className="font-display text-xl font-bold text-brand-heading">
                    Live Events ({events.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-brand-body">
                    Fetched dynamically from Turso database · Click + to create a new event
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateEventModal}
                  aria-label="Create new event"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition-all hover:-translate-y-0.5 hover:opacity-95"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  New Event
                </button>
              </div>

              {/* Dynamic Event Grid / Clean Empty State */}
              {events.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-lavender/50 bg-white px-6 py-20 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-surface text-brand-primary ring-1 ring-brand-border">
                    <CalendarDays className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-brand-heading">
                    No events in Turso yet
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-brand-body">
                    Press the plus button to open the event registration form,
                    upload a banner image or PDF, and publish live.
                  </p>
                  <button
                    type="button"
                    onClick={openCreateEventModal}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-glow hover:opacity-95"
                  >
                    <Plus className="h-4 w-4 stroke-[2.5]" />
                    Create First Event
                  </button>
                </div>
              ) : (
                <div className="overflow-hidden rounded-3xl border border-brand-border bg-white shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                      <thead className="bg-brand-surface/75 text-[11px] font-bold uppercase tracking-wider text-brand-body">
                        <tr>
                          <th className="px-5 py-3.5">Event</th>
                          <th className="px-5 py-3.5">Type &amp; Mode</th>
                          <th className="px-5 py-3.5">Date</th>
                          <th className="px-5 py-3.5">Fee</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-border">
                        {events.map((ev) => (
                          <tr
                            key={ev.slug}
                            className="transition-colors hover:bg-brand-surface/35"
                          >
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3.5">
                                {ev.bannerUrl ? (
                                  <img
                                    src={ev.bannerUrl}
                                    alt={ev.title}
                                    className="h-11 w-16 shrink-0 rounded-xl border border-brand-border object-cover"
                                  />
                                ) : (
                                  <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-brand-surface text-brand-primary">
                                    <CalendarDays className="h-4 w-4" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <div className="truncate font-display text-sm font-bold text-brand-heading">
                                    {ev.title}
                                  </div>
                                  <div className="max-w-[260px] truncate text-xs text-brand-body">
                                    {ev.location}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3.5">
                              <span className="rounded-md bg-brand-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-brand-primary ring-1 ring-brand-border">
                                {ev.type}
                              </span>
                              <div className="mt-1 text-[11px] text-brand-body">
                                {ev.mode}
                              </div>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs text-brand-heading">
                              {ev.date}
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs font-bold text-brand-magenta">
                              {ev.fee}
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                                  ev.status === 'Upcoming'
                                    ? 'bg-brand-primary/10 text-brand-primary'
                                    : ev.status === 'Ongoing'
                                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                    : 'bg-brand-surface text-brand-body'
                                }`}
                              >
                                {ev.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => startEditEvent(ev)}
                                  title="Edit event"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-primary hover:bg-brand-surface"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onNavigate('event-detail', ev.slug)}
                                  title="Open public page"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-heading hover:bg-brand-surface"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDelete(ev)}
                                  title="Delete event"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Floating Quick + Action Button */}
              <button
                type="button"
                onClick={openCreateEventModal}
                aria-label="Add new event"
                title="Create new event"
                className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-brand text-white shadow-elevated transition-transform hover:scale-105 active:scale-95"
              >
                <Plus className="h-6 w-6 stroke-[2.5]" />
              </button>

              {/* Event Create / Edit Modal Popup */}
              {eventModalOpen && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-brand-heading/45 p-4 backdrop-blur-sm"
                  role="dialog"
                  aria-modal="true"
                  onClick={() => setEventModalOpen(false)}
                >
                  <div
                    className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-brand-border bg-white p-6 shadow-elevated sm:p-8"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-start justify-between gap-4 border-b border-brand-border pb-4">
                      <div>
                        <h2 className="font-display text-2xl font-bold text-brand-heading">
                          {editingSlug ? 'Update Event' : 'Create Event'}
                        </h2>
                        <p className="mt-0.5 text-xs text-brand-body">
                          Saved directly to Turso · Supports banner image &amp; PDF uploads
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEventModalOpen(false)}
                        aria-label="Close modal"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-border text-brand-body hover:bg-brand-surface"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {errorMsg && (
                      <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                        {errorMsg}
                      </div>
                    )}

                    <form onSubmit={handleSaveEvent} className="mt-5 grid gap-4 sm:grid-cols-2">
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
                        <label className="block text-xs font-bold text-brand-heading">Type</label>
                        <BrandSelect
                          ariaLabel="Event Type"
                          value={evType}
                          options={['Hackathon', 'Workshop', 'FDP', 'Program', 'Summit'] as const}
                          onChange={setEvType}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-brand-heading">Status</label>
                        <BrandSelect
                          ariaLabel="Event Status"
                          value={evStatus}
                          options={['Upcoming', 'Ongoing', 'Past'] as const}
                          onChange={setEvStatus}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-brand-heading">Mode</label>
                        <BrandSelect
                          ariaLabel="Event Mode"
                          value={evMode}
                          options={['Hybrid', 'On-Site', 'Online'] as const}
                          onChange={setEvMode}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-brand-heading">Date</label>
                        <input
                          type="text"
                          required
                          value={evDate}
                          onChange={(e) => setEvDate(e.target.value)}
                          placeholder="Mar 12, 2027"
                          className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-3.5 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-brand-heading">
                          Location / Venue
                        </label>
                        <input
                          type="text"
                          required
                          value={evLocation}
                          onChange={(e) => setEvLocation(e.target.value)}
                          placeholder="Main Auditorium"
                          className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-3.5 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-brand-heading">
                          Entry Fee
                        </label>
                        <input
                          type="text"
                          value={evFee}
                          onChange={(e) => setEvFee(e.target.value)}
                          placeholder="Free"
                          className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-3.5 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-brand-heading">
                          Event Summary
                        </label>
                        <textarea
                          rows={3}
                          value={evSummary}
                          onChange={(e) => setEvSummary(e.target.value)}
                          placeholder="Brief description shown on the event card and landing page..."
                          className="mt-1.5 w-full resize-none rounded-xl border border-brand-border bg-brand-surface/40 px-3.5 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-brand-heading">
                          Landing Page Banner Image (PNG, JPG, WEBP)
                        </label>
                        {evBannerUrl ? (
                          <div className="mt-1.5 overflow-hidden rounded-2xl border border-brand-border bg-brand-surface">
                            <img
                              src={evBannerUrl}
                              alt="Uploaded event banner"
                              className="h-36 w-full object-cover"
                            />
                            <div className="flex items-center justify-between px-3 py-2 text-xs">
                              <span className="truncate font-mono text-brand-primary">
                                {evBannerUrl}
                              </span>
                              <button
                                type="button"
                                onClick={() => setEvBannerUrl('')}
                                className="font-semibold text-rose-600 hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-brand-lavender/70 bg-brand-surface/40 px-4 py-5 text-xs font-semibold text-brand-primary transition-colors hover:bg-brand-surface">
                            {uploadingImage ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <ImagePlus className="h-4 w-4" />
                            )}
                            {uploadingImage ? 'Uploading image...' : 'Click to upload banner image (max 8 MB)'}
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              onChange={handleImageUpload}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>

                      <div className="sm:col-span-2 border-t border-brand-border pt-4">
                        <label className="block text-xs font-bold text-brand-heading">
                          WhatsApp Group Link
                        </label>
                        <input
                          type="url"
                          value={evWhatsappLink}
                          onChange={(e) => setEvWhatsappLink(e.target.value)}
                          placeholder="https://chat.whatsapp.com/..."
                          className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="flex justify-end gap-2.5 border-t border-brand-border pt-4 sm:col-span-2">
                        <button
                          type="button"
                          onClick={() => setEventModalOpen(false)}
                          className="rounded-xl border border-brand-border bg-brand-surface px-5 py-2.5 text-sm font-semibold text-brand-heading hover:bg-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={savingEvent || uploadingImage}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-6 py-2.5 text-sm font-semibold text-white shadow-glow disabled:opacity-60"
                        >
                          {savingEvent && <Loader2 className="h-4 w-4 animate-spin" />}
                          {editingSlug ? 'Save Changes' : 'Publish Event'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {section === 'participants' && <ParticipantsPanel events={events} />}

          {section === 'users' && (
            <div className="max-w-3xl rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-brand-primary">
                <ShieldCheck className="h-4 w-4 text-brand-magenta" />
                Protected Role Policy
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-brand-heading">
                Developer Account Protection Active
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-body">
                Both API middleware and Turso SQL triggers block deleting,
                demoting, or modifying any protected Developer account.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
