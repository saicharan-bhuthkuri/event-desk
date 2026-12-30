import { useState, useMemo } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  FileText,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
} from 'lucide-react';
import type { EventItem, EventStatus, EventType } from '../data/platformData';
import { BrandSelect } from '../components/BrandSelect';

interface EventsPageProps {
  events: EventItem[];
  loading?: boolean;
  error?: string;
  onSelectEvent: (slug: string) => void;
  onRegisterEvent?: (slug: string) => void;
}

const STATUS_TABS: ('All' | EventStatus)[] = ['All', 'Upcoming', 'Ongoing', 'Past'];

export function EventsPage({
  events,
  loading = false,
  error = '',
  onSelectEvent,
  onRegisterEvent,
}: EventsPageProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | EventStatus>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | EventType>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (statusFilter !== 'All' && ev.status !== statusFilter) return false;
      if (typeFilter !== 'All' && ev.type !== typeFilter) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q)
      );
    });
  }, [events, statusFilter, typeFilter, query]);

  return (
    <div className="bg-white pb-20">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-surface/55 py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
              EVENTS &amp; HACKATHONS
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
              Discover upcoming{' '}
              <span className="text-gradient">events &amp; programs</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-body sm:text-lg">
              Browse hackathons, hands-on workshops, fellowships, and summits.
              Open any listing for problem statements, schedule, rules, and
              registration.
            </p>
          </div>

          {/* Filter Bar */}
          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-4 shadow-soft lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {STATUS_TABS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    statusFilter === s
                      ? 'bg-brand-heading text-white shadow-sm'
                      : 'bg-brand-surface text-brand-body hover:text-brand-heading'
                  }`}
                >
                  {s}
                </button>
              ))}
              <div className="hidden h-5 w-px bg-brand-border sm:block" />
              <div className="w-40 [&>div]:mt-0">
                <BrandSelect
                  ariaLabel="Filter by event type"
                  value={typeFilter === 'All' ? 'All Formats' : typeFilter}
                  options={['All Formats', 'Hackathon', 'Workshop', 'FDP', 'Program', 'Summit'] as const}
                  onChange={(val) =>
                    setTypeFilter(val === 'All Formats' ? 'All' : (val as EventType))
                  }
                />
              </div>
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-body/55" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search events or venues..."
                aria-label="Search events"
                className="w-full rounded-xl border border-brand-border bg-brand-surface/40 py-2 pl-9 pr-3 text-sm text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Event Cards Grid */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-brand-border bg-brand-surface/40 py-20 text-sm text-brand-body">
            <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
            <span className="mt-3 font-medium">Loading events...</span>
          </div>
        ) : error ? (
          <div className="mx-auto flex max-w-2xl flex-col items-center justify-center rounded-3xl border border-brand-border bg-white px-6 py-14 text-center shadow-soft sm:px-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 ring-1 ring-rose-200/80">
              <AlertCircle className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-brand-heading">
              Couldn&apos;t load events
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-body">
              {error} Please check your connection or try refreshing the page.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-5 py-2.5 text-xs font-semibold text-white shadow-glow transition-opacity hover:opacity-95"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-lavender/50 bg-brand-surface/45 px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-primary shadow-sm ring-1 ring-brand-border">
              <Calendar className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-display text-xl font-bold text-brand-heading">
              {events.length === 0
                ? 'No events published yet'
                : 'No matching events found'}
            </h2>
            <p className="mt-2 max-w-md text-sm text-brand-body">
              {events.length === 0
                ? 'Upcoming hackathons, workshops, and programs published from the Admin Console will appear here automatically.'
                : 'Try changing your status filter, format, or search keywords.'}
            </p>
            {events.length > 0 &&
              (query || statusFilter !== 'All' || typeFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setStatusFilter('All');
                    setTypeFilter('All');
                  }}
                  className="mt-5 rounded-xl border border-brand-border bg-white px-4 py-2 text-xs font-semibold text-brand-heading shadow-sm hover:bg-brand-surface"
                >
                  Clear filters
                </button>
              )}
          </div>
        ) : filtered.length === 1 ? (
          (() => {
            const ev = filtered[0];
            return (
              <article className="tactile-card group overflow-hidden rounded-3xl shadow-soft transition-all duration-300 hover:shadow-elevated md:grid md:grid-cols-12">
                {ev.bannerUrl ? (
                  <div className="relative h-64 overflow-hidden bg-brand-heading md:col-span-5 md:h-full md:min-h-[320px]">
                    <img
                      src={ev.bannerUrl}
                      alt={ev.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-heading/40 via-transparent to-brand-heading/25"
                    />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 font-mono text-[11px] font-bold text-brand-primary shadow-sm backdrop-blur-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-magenta" />
                      {ev.status}
                    </span>
                  </div>
                ) : (
                  <div className="flex h-52 items-center justify-center bg-gradient-to-br from-brand-heading via-brand-violet to-brand-primary text-white md:col-span-5 md:h-full md:min-h-[300px]">
                    <Calendar className="h-14 w-14 opacity-80" />
                  </div>
                )}

                <div className="flex min-w-0 flex-col justify-between p-7 sm:p-9 md:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-brand-surface px-3 py-1 font-mono text-[11px] font-semibold text-brand-primary ring-1 ring-brand-border">
                          {ev.type}
                        </span>
                        <span className="rounded-full border border-brand-border bg-white px-3 py-1 font-mono text-[11px] font-medium text-brand-heading">
                          {ev.mode}
                        </span>
                      </div>
                      <span className="rounded-full bg-brand-magenta/10 px-3 py-1 font-mono text-xs font-bold text-brand-magenta ring-1 ring-brand-magenta/20">
                        {ev.fee}
                      </span>
                    </div>

                    <h2 className="mt-5 break-words font-display text-2xl font-bold tracking-tight text-brand-heading sm:text-3xl">
                      {ev.title}
                    </h2>
                    <p className="mt-3 line-clamp-2 break-words text-sm leading-relaxed text-brand-body sm:text-[15px]">
                      {ev.summary}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3 text-xs font-medium text-brand-heading">
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-surface px-3.5 py-2 ring-1 ring-brand-border">
                        <Calendar className="h-3.5 w-3.5 text-brand-primary" />
                        {ev.date}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-surface px-3.5 py-2 ring-1 ring-brand-border">
                        <MapPin className="h-3.5 w-3.5 text-brand-magenta" />
                        {ev.location}
                      </span>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-5">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-brand-body">
                      <span>
                        {ev.problemStatements.length}{' '}
                        {ev.problemStatements.length === 1 ? 'track' : 'tracks'}
                      </span>
                      {ev.pdfUrl && (
                        <a
                          href={ev.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md bg-brand-surface px-2.5 py-1 text-brand-primary hover:underline"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Brochure PDF
                        </a>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectEvent(ev.slug)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-4 py-2.5 text-xs font-semibold text-brand-heading transition-colors hover:bg-brand-surface"
                      >
                        View Details
                      </button>
                      {ev.status !== 'Past' && onRegisterEvent && (
                        <button
                          type="button"
                          onClick={() => onRegisterEvent(ev.slug)}
                          className="group inline-flex items-center gap-1.5 rounded-xl bg-gradient-brand px-5 py-2.5 text-xs font-semibold text-white shadow-glow transition-opacity hover:opacity-95"
                        >
                          Register Now
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })()
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((ev) => (
              <article
                key={ev.slug}
                className="tactile-card tactile-card-hover flex flex-col justify-between overflow-hidden rounded-3xl"
              >
                {ev.bannerUrl && (
                  <div className="h-44 w-full overflow-hidden border-b border-brand-border bg-brand-surface">
                    <img
                      src={ev.bannerUrl}
                      alt={ev.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                            ev.status === 'Upcoming'
                              ? 'bg-brand-primary/10 text-brand-primary'
                              : ev.status === 'Ongoing'
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                              : 'bg-brand-surface text-brand-body'
                          }`}
                        >
                          {ev.status}
                        </span>
                        <span className="rounded-full border border-brand-border bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-brand-heading">
                          {ev.type}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold text-brand-magenta">
                        {ev.fee}
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-2xl font-bold text-brand-heading">
                      {ev.title}
                    </h2>
                    <p className="mt-2.5 line-clamp-2 break-words text-sm leading-relaxed text-brand-body">
                      {ev.summary}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-brand-body">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-brand-primary" />
                        {ev.date}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-brand-magenta" />
                        {ev.location} ({ev.mode})
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-brand-border pt-4">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-brand-body">
                      <span>{ev.problemStatements.length} tracks</span>
                      {ev.pdfUrl && (
                        <a
                          href={ev.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md bg-brand-surface px-2 py-0.5 text-brand-primary hover:underline"
                        >
                          <FileText className="h-3 w-3" />
                          PDF
                        </a>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectEvent(ev.slug)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-heading transition-colors hover:bg-brand-surface"
                      >
                        View Details
                      </button>
                      {ev.status !== 'Past' && onRegisterEvent && (
                        <button
                          type="button"
                          onClick={() => onRegisterEvent(ev.slug)}
                          className="group inline-flex items-center gap-1.5 rounded-xl bg-gradient-brand px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95"
                        >
                          Register
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
