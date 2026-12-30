import { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Layers, X } from 'lucide-react';
import { CallToAction } from '../components/CallToAction';
import type { PageRoute } from '../routes';

interface TemplatesPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface EventTemplate {
  id: string;
  category: 'Campus' | 'Conference' | 'Workshop' | 'Hybrid';
  title: string;
  duration: string;
  desks: string;
  description: string;
  stages: string[];
  checklist: string[];
}

const TEMPLATES: EventTemplate[] = [
  {
    id: 'hackathon',
    category: 'Campus',
    title: '24-Hour Hackathon Desk Kit',
    duration: '2 Days',
    desks: '3 Desks',
    description:
      'Team registration, rapid morning check-in, mentor room schedule, and final judging check-off in one clean blueprint.',
    stages: ['Team Check-In', 'Opening Briefing', 'Mentor Checkpoints', 'Final Demo'],
    checklist: [
      'Confirm entrance desk tablets & QR lookup view',
      'Tag Team Leads, Mentors, and Judges separately',
      'Publish judging panel room slots on shared agenda',
      'Export final team attendance sheet after close',
    ],
  },
  {
    id: 'conference',
    category: 'Conference',
    title: 'Multi-Track Summit Blueprint',
    duration: '1–3 Days',
    desks: '4 Desks',
    description:
      'Structured entrance gates, VIP/speaker lounge check-in, parallel breakout schedules, and clean wrap-up summaries.',
    stages: ['Main Gate', 'Speaker Lounge', 'Breakout Tracks', 'Closing Wrap'],
    checklist: [
      'Set up separate Main Entrance & VIP Speaker stations',
      'Verify AV checks 30 minutes before each keynote',
      'Share live schedule link with hall coordinators',
      'Review room turnout summary post-event',
    ],
  },
  {
    id: 'workshop',
    category: 'Workshop',
    title: 'Hands-On Workshop Run Sheet',
    duration: 'Half Day',
    desks: '1 Desk',
    description:
      'Lightweight single-desk template designed for training sessions, labs, bootcamps, and recurring community meetups.',
    stages: ['Door Check-In', 'Session Block', 'Break & Q&A', 'Wrap-Up'],
    checklist: [
      'Import attendee list & seat cap before doors open',
      'Mark walk-ins directly from browser check-in',
      'Tick off projector, mic, and material distribution',
      'Download clean attendance CSV after the session',
    ],
  },
  {
    id: 'hybrid',
    category: 'Hybrid',
    title: 'Hybrid Town Hall Hub',
    duration: '2–3 Hours',
    desks: '2 Desks',
    description:
      'Sync an in-person auditorium desk with an online virtual lobby so remote and on-site guests share one organized flow.',
    stages: ['On-Site Gate', 'Online Lobby', 'Live Keynote', 'Hybrid Q&A'],
    checklist: [
      'Tag passes as On-Site vs. Online inside one directory',
      'Sync stream start time with auditorium room host',
      'Assign moderator owner for remote Q&A queue',
      'Combine in-person + online attendance report',
    ],
  },
];

const CATEGORIES = ['All', 'Campus', 'Conference', 'Workshop', 'Hybrid'] as const;

export function TemplatesPage({ onNavigate }: TemplatesPageProps) {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [selected, setSelected] = useState<EventTemplate | null>(null);

  const visible =
    filter === 'All' ? TEMPLATES : TEMPLATES.filter((t) => t.category === filter);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-surface/55 py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
              TEMPLATES
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
              Ready-to-run <span className="text-gradient">desk blueprints</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-body sm:text-lg">
              Start faster with structured event setups covering stages, desk
              allocations, and operational checklists.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-brand-heading text-white shadow-sm'
                      : 'border border-brand-border bg-white text-brand-body hover:text-brand-heading'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            {visible.map((tpl) => (
              <div
                key={tpl.id}
                className="tactile-card tactile-card-hover flex flex-col justify-between rounded-3xl p-7"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-brand-surface px-3 py-1 font-mono text-[11px] font-semibold text-brand-primary ring-1 ring-brand-border">
                      {tpl.category}
                    </span>
                    <div className="flex items-center gap-3 font-mono text-[11px] text-brand-body">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-brand-primary" />
                        {tpl.duration}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5 text-brand-magenta" />
                        {tpl.desks}
                      </span>
                    </div>
                  </div>

                  <h2 className="mt-5 font-display text-xl font-bold text-brand-heading">
                    {tpl.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-brand-body">
                    {tpl.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {tpl.stages.map((s) => (
                      <span
                        key={s}
                        className="rounded-lg border border-brand-border bg-brand-surface/65 px-2.5 py-1 text-xs font-medium text-brand-heading"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-brand-border pt-4">
                  <button
                    type="button"
                    onClick={() => setSelected(tpl)}
                    className="text-sm font-bold text-brand-primary hover:text-brand-magenta"
                  >
                    Inspect checklist
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('live-desk')}
                    className="group inline-flex items-center gap-1.5 rounded-xl bg-brand-heading px-4 py-2 text-xs font-semibold text-white hover:bg-brand-violet"
                  >
                    Open Demo
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Template Checklist Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-heading/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-brand-border bg-white p-7 shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-magenta">
                  {selected.category} · {selected.desks}
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-brand-heading">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-border text-brand-body hover:bg-brand-surface"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-brand-body">{selected.description}</p>
            <div className="mt-6 border-t border-brand-border pt-5">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-body">
                Included Checklist
              </div>
              <ul className="mt-3 space-y-2.5 text-sm text-brand-heading">
                {selected.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl border border-brand-border bg-brand-surface px-4 py-2 text-sm font-semibold text-brand-heading"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  onNavigate('get-started');
                }}
                className="rounded-xl bg-gradient-brand px-5 py-2 text-sm font-semibold text-white shadow-glow"
              >
                Use Template
              </button>
            </div>
          </div>
        </div>
      )}

      <CallToAction onGetStarted={() => onNavigate('get-started')} />
    </div>
  );
}
