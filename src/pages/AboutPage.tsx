import { Check, Minus, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { WhyEventDesk } from '../components/WhyEventDesk';
import { CallToAction } from '../components/CallToAction';
import { COMPARISON_POINTS } from '../data/content';
import type { PageRoute } from '../routes';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

const PRINCIPLES = [
  {
    icon: Target,
    title: 'Clarity over clutter',
    description:
      'Every screen focuses on what organizers actually need on event day—no bloated menus or confusing setup steps.',
  },
  {
    icon: ShieldCheck,
    title: 'Reliable across desks',
    description:
      'Entrance gates, speaker lounges, and online lobbies stay aligned on the exact same live participant directory.',
  },
  {
    icon: Sparkles,
    title: 'Fast for everyone',
    description:
      'Volunteers can start checking in attendees from any browser in minutes without lengthy training.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div>
      {/* Header */}
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-surface/55 py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
              ABOUT EVENT DESK
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
              Built to make event days feel{' '}
              <span className="text-gradient">effortless.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-body sm:text-lg">
              Event Desk brings registration, scheduling, attendee check-ins, and
              live coordination into one organized hub—so teams can stop fighting
              scattered spreadsheets and focus on their guests.
            </p>
          </div>
        </div>
      </section>

      {/* Why Event Desk Snapshot */}
      <WhyEventDesk />

      {/* Side-by-Side Comparison */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-brand-border bg-brand-surface px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary">
              COMPARISON
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-brand-heading">
              Before vs. With Event Desk
            </h2>
          </div>

          <div className="mt-10 overflow-hidden rounded-3xl border border-brand-border bg-white shadow-soft">
            <div className="grid grid-cols-1 border-b border-brand-border bg-brand-surface/75 font-mono text-xs font-semibold uppercase tracking-wider sm:grid-cols-12">
              <div className="px-6 py-4 text-brand-heading sm:col-span-3">
                Area
              </div>
              <div className="border-t border-brand-border px-6 py-4 text-brand-body sm:col-span-4 sm:border-l sm:border-t-0">
                Before
              </div>
              <div className="border-t border-brand-border px-6 py-4 text-brand-primary sm:col-span-5 sm:border-l sm:border-t-0">
                With Event Desk
              </div>
            </div>
            <div className="divide-y divide-brand-border">
              {COMPARISON_POINTS.map((row) => (
                <div
                  key={row.area}
                  className="grid grid-cols-1 text-sm sm:grid-cols-12"
                >
                  <div className="px-6 py-4 font-bold text-brand-heading sm:col-span-3">
                    {row.area}
                  </div>
                  <div className="flex items-start gap-2 border-t border-brand-border px-6 py-4 text-brand-body sm:col-span-4 sm:border-l sm:border-t-0">
                    <Minus className="mt-0.5 h-4 w-4 shrink-0 text-brand-body/45" />
                    <span>{row.before}</span>
                  </div>
                  <div className="flex items-start gap-2 border-t border-brand-border bg-brand-surface/35 px-6 py-4 font-medium text-brand-heading sm:col-span-5 sm:border-l sm:border-t-0">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{row.withDesk}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Principles */}
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {PRINCIPLES.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="tactile-card tactile-card-hover rounded-3xl p-7"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-surface text-brand-primary ring-1 ring-brand-border">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-brand-heading">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-body">
                    {p.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CallToAction onGetStarted={() => onNavigate('get-started')} />
    </div>
  );
}
