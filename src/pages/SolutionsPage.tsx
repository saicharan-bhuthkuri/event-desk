import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe,
  GraduationCap,
  Presentation,
} from 'lucide-react';
import { CallToAction } from '../components/CallToAction';
import type { PageRoute } from '../routes';

interface SolutionsPageProps {
  onNavigate: (route: PageRoute) => void;
}

const SOLUTIONS = [
  {
    id: 'campus',
    icon: GraduationCap,
    tag: 'CAMPUS & CLUBS',
    title: 'College Fests, Hackathons & Seminars',
    summary:
      'Keep student volunteers, participant teams, and multi-hall schedules coordinated without losing track of hundreds of signups across spreadsheets.',
    challenges: [
      'Duplicate registrations across multiple Google Forms',
      'Long check-in queues during morning inauguration',
      'Last-minute room swaps announced only in chat groups',
    ],
    deskSetup: [
      '2–4 volunteer check-in stations using laptops or phones',
      'Unified participant directory with team & pass tags',
      'Shared live schedule visible across every venue desk',
    ],
  },
  {
    id: 'conference',
    icon: Building2,
    tag: 'CONFERENCES & SUMMITS',
    title: 'Multi-Track Conferences & Corporate Events',
    summary:
      'Coordinate keynote halls, breakout rooms, VIP speaker lounges, and multiple entrance gates inside one synchronized Event Desk hub.',
    challenges: [
      'Tracking VIP and speaker arrivals separately from general guests',
      'Keeping AV teams, hosts, and desk leads aligned on timing',
      'Cleaning up attendance sheets for post-event reporting',
    ],
    deskSetup: [
      'Dedicated Main Gate, VIP/Speaker Desk, and Help Station',
      'Live room-by-room schedule with instant status updates',
      'Clean post-event check-in summary ready for export',
    ],
  },
  {
    id: 'workshop',
    icon: Presentation,
    tag: 'WORKSHOPS & MEETUPS',
    title: 'Hands-On Workshops & Community Meetups',
    summary:
      'Launch clean, repeatable registration and check-in workflows in minutes—perfect for recurring sessions, bootcamps, and local meetups.',
    challenges: [
      'Rebuilding sign-in sheets from scratch for every session',
      'Confirming who actually attended vs. registered',
      'Sharing session updates quickly with participants',
    ],
    deskSetup: [
      'Single browser check-in desk at the entrance',
      'Reusable session checklist and run-sheet template',
      'Instant attendance count during and after the session',
    ],
  },
  {
    id: 'hybrid',
    icon: Globe,
    tag: 'ONLINE & HYBRID',
    title: 'Virtual Lobbies & Hybrid Town Halls',
    summary:
      'Run physical entrance desks alongside online participant lobbies inside one workspace—giving every team member one source of truth.',
    challenges: [
      'Splitting in-person and remote guests into two separate lists',
      'Coordinating Q&A timing between room hosts and online moderators',
      'Combining attendance counts after the event wraps up',
    ],
    deskSetup: [
      'Physical gate check-in paired with Online Lobby desk',
      'Unified directory tagging On-Site vs. Online passes',
      'Real-time shared agenda syncing both audiences',
    ],
  },
];

export function SolutionsPage({ onNavigate }: SolutionsPageProps) {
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
              SOLUTIONS
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
              Tailored setups for{' '}
              <span className="text-gradient">every event format.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-body sm:text-lg">
              Whether you are coordinating a 60-person workshop or a multi-hall
              campus summit, Event Desk adapts cleanly to your team&apos;s flow.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          {SOLUTIONS.map((sol) => {
            const Icon = sol.icon;
            return (
              <article
                key={sol.id}
                className="tactile-card rounded-3xl p-7 shadow-soft sm:p-9"
              >
                <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-sm">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-magenta">
                        {sol.tag}
                      </span>
                    </div>
                    <h2 className="mt-4 font-display text-2xl font-bold text-brand-heading">
                      {sol.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-brand-body sm:text-[15px]">
                      {sol.summary}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('live-desk')}
                      className="group mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary hover:text-brand-magenta"
                    >
                      Explore this workflow in Live Desk
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                    <div className="rounded-2xl border border-brand-border bg-brand-surface/55 p-5">
                      <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-body">
                        Common challenges solved
                      </h3>
                      <ul className="mt-3.5 space-y-2.5 text-sm text-brand-body">
                        {sol.challenges.map((c) => (
                          <li key={c} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-magenta" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/55 p-5">
                      <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                        Recommended Event Desk setup
                      </h3>
                      <ul className="mt-3.5 space-y-2.5 text-sm text-brand-heading">
                        {sol.deskSetup.map((s) => (
                          <li key={s} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                            <span className="font-medium">{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <CallToAction onGetStarted={() => onNavigate('get-started')} />
    </div>
  );
}
