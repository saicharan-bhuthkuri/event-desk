import { useState, useMemo } from 'react';
import { ArrowRight, Calendar, MapPin, Search } from 'lucide-react';
import type { EventItem, EventStatus, EventType } from '../data/platformData';

interface EventsPageProps {
  events: EventItem[];
  onSelectEvent: (slug: string) => void;
}

const STATUS_TABS: ('All' | EventStatus)[] = ['All', 'Upcoming', 'Ongoing', 'Past'];
const TYPE_TABS: ('All' | EventType)[] = ['All', 'Hackathon', 'Workshop', 'Program', 'Summit'];

export function EventsPage({ events, onSelectEvent }: EventsPageProps) {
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
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'All' | EventType)}
                aria-label="Filter by event type"
                className="rounded-xl border border-brand-border bg-brand-surface/50 px-3 py-1.5 text-xs font-semibold text-brand-heading focus:border-brand-primary focus:outline-none"
              >
                {TYPE_TABS.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All Formats' : t}
                  </option>
                ))}
              </select>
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
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-brand-border py-16 text-center text-sm text-brand-body">
            No events match your current filters. Try switching back to &ldquo;All&rdquo;.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((ev) => (
              <article
                key={ev.slug}
                className="tactile-card tactile-card-hover flex flex-col justify-between rounded-3xl p-7"
              >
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
                  <p className="mt-2.5 text-sm leading-relaxed text-brand-body">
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
                  <span className="font-mono text-[11px] text-brand-body">
                    {ev.problemStatements.length} tracks · {ev.prizes.length} rewards
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectEvent(ev.slug)}
                    className="group inline-flex items-center gap-1.5 rounded-xl bg-gradient-brand px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95"
                  >
                    View Details
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
