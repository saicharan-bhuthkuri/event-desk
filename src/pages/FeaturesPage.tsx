import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Globe,
  QrCode,
  Radio,
  Users,
} from 'lucide-react';
import { FeaturesBento } from '../components/FeaturesBento';
import { CallToAction } from '../components/CallToAction';
import type { PageRoute } from '../routes';

interface FeaturesPageProps {
  onNavigate: (route: PageRoute) => void;
}

const FEATURE_DETAILS = [
  {
    icon: ClipboardList,
    tag: '01 · Intake',
    title: 'Registration Without Spreadsheets',
    description:
      'Replace scattered forms and manual CSV cleanup with one structured attendee directory ready for event day from the moment signups open.',
    bullets: [
      'Custom registration fields and pass categories',
      'Clean participant search by name, email, or pass ID',
      'One-click attendance exports after close',
    ],
  },
  {
    icon: QrCode,
    tag: '02 · Check-In',
    title: 'High-Speed QR Check-In Desks',
    description:
      'Turn any phone, tablet, or laptop into an entrance desk. Keep queues moving smoothly with fast name lookups and instant status updates.',
    bullets: [
      'Run multiple entrance gates in real time',
      'Tag VIPs, speakers, and staff on arrival',
      'Track checked-in counts across every station',
    ],
  },
  {
    icon: CalendarClock,
    tag: '03 · Agenda',
    title: 'Shared Multi-Room Scheduling',
    description:
      'Coordinate sessions, timings, hosts, and rooms on one live agenda so every organizer and volunteer always sees the latest update.',
    bullets: [
      'Room-by-room session status indicators',
      'Zero outdated PDF schedules or version confusion',
      'Balanced timelines for single or multi-day events',
    ],
  },
  {
    icon: Radio,
    tag: '04 · Live Ops',
    title: 'Real-Time Operations Coordination',
    description:
      'Keep your entire team synchronized with live arrival counts, shared run-sheet checklists, and clear ownership for every task.',
    bullets: [
      'Assigned owners for keynotes, gates, and AV rooms',
      'Live desk status updates across all devices',
      'No digging through endless chat threads',
    ],
  },
  {
    icon: Users,
    tag: '05 · Team',
    title: 'Smooth Volunteer & Staff Collaboration',
    description:
      'Give volunteers simple desk access to handle arrivals and check room schedules without cluttering master event settings.',
    bullets: [
      'Focused station views for entrance teams',
      'Shared checklists for setup and wrap-up',
      'Clear accountability on busy event days',
    ],
  },
  {
    icon: Globe,
    tag: '06 · Hybrid',
    title: 'On-Site & Online Together',
    description:
      'Manage physical entrance gates alongside virtual participant lobbies inside the exact same organized Event Desk workspace.',
    bullets: [
      'Unified guest directory for hybrid events',
      'Consistent reporting across every format',
      'Works on any modern browser with zero downloads',
    ],
  },
];

export function FeaturesPage({ onNavigate }: FeaturesPageProps) {
  return (
    <div>
      {/* Page Header */}
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-surface/55 py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
              FEATURES
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
              Every tool your <span className="text-gradient">Event Desk</span>{' '}
              needs.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-body sm:text-lg">
              Purpose-built for real event days—connecting registration,
              multi-room schedules, QR check-in desks, and live team coordination
              in one calm hub.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('live-desk')}
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:-translate-y-0.5"
              >
                Try Live Desk
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('workflow')}
                className="inline-flex items-center rounded-xl border border-brand-border bg-white px-6 py-3 text-sm font-semibold text-brand-heading shadow-sm hover:bg-brand-surface"
              >
                View Event Workflow
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Overview */}
      <FeaturesBento />

      {/* Detailed Feature Grid */}
      <section className="border-t border-brand-border bg-brand-surface/50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary">
              DEEP DIVE
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-brand-heading sm:text-4xl">
              Built around how event teams actually work
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURE_DETAILS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="tactile-card tactile-card-hover flex flex-col justify-between rounded-3xl p-7"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-surface text-brand-primary ring-1 ring-brand-border">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-brand-magenta">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-brand-heading">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-brand-body">
                      {item.description}
                    </p>
                  </div>

                  <ul className="mt-5 space-y-2 border-t border-brand-border pt-4">
                    {item.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2 text-xs font-medium text-brand-heading/90"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <CallToAction onGetStarted={() => onNavigate('get-started')} />
    </div>
  );
}
