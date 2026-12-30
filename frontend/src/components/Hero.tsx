import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  QrCode,
  Radio,
  Sparkles,
} from 'lucide-react';

interface HeroProps {
  onOpenContact: (topic?: string) => void;
  onExploreFeatures?: () => void;
}

type FeedMode = 'desks' | 'rooms';

const DESK_ITEMS = [
  {
    code: 'GATE A',
    title: 'QR check-in lane running smoothly',
    badge: '64 in',
    dot: 'bg-brand-magenta',
    pill: 'bg-brand-magenta/10 text-brand-magenta',
  },
  {
    code: 'VIP',
    title: 'Keynote speaker arrived & verified',
    badge: 'Verified',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700',
  },
  {
    code: 'DESK B',
    title: 'Workshop badges ready for pickup',
    badge: 'Ready',
    dot: 'bg-brand-primary',
    pill: 'bg-brand-primary/10 text-brand-primary',
  },
  {
    code: 'ONLINE',
    title: 'Virtual lobby stream connected',
    badge: '42 live',
    dot: 'bg-brand-lavender',
    pill: 'bg-brand-lavender/15 text-brand-violet',
  },
];

const ROOM_ITEMS = [
  {
    code: '09:30',
    title: 'Opening Keynote · Main Hall',
    badge: 'Live',
    dot: 'bg-brand-magenta',
    pill: 'bg-brand-magenta/10 text-brand-magenta',
  },
  {
    code: '11:00',
    title: 'Operations Track · Room 204',
    badge: 'Up Next',
    dot: 'bg-brand-primary',
    pill: 'bg-brand-primary/10 text-brand-primary',
  },
  {
    code: '13:30',
    title: 'Networking Break · Courtyard',
    badge: 'Scheduled',
    dot: 'bg-brand-lavender',
    pill: 'bg-brand-lavender/15 text-brand-violet',
  },
  {
    code: '15:30',
    title: 'Hybrid Q&A · Auditorium + Web',
    badge: 'Online',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700',
  },
];

export function Hero({ onOpenContact, onExploreFeatures }: HeroProps) {
  const [mode, setMode] = useState<FeedMode>('desks');
  const [quickCount, setQuickCount] = useState(142);

  const visibleItems = mode === 'desks' ? DESK_ITEMS : ROOM_ITEMS;

  return (
    <section
      id="top"
      className="relative isolate overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-18 lg:pt-20"
    >
      {/* Subtle Editorial Dot Backdrop */}
      <div
        aria-hidden="true"
        className="bg-dot-editorial pointer-events-none absolute inset-0 -z-20"
      />

      {/* Brand Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 -z-10 h-[440px] w-[520px] rounded-full bg-gradient-to-bl from-brand-magenta/14 via-brand-lavender/12 to-transparent blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-20 -z-10 h-[360px] w-[400px] rounded-full bg-gradient-to-tr from-brand-primary/12 via-brand-violet/6 to-transparent blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column (7 cols) */}
          <div className="lg:col-span-7">
            <div className="animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-brand-border bg-white px-3.5 py-1.5 text-xs font-medium text-brand-body shadow-sm">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-brand-magenta" />
              <span>Built for on-site check-in desks &amp; online events</span>
            </div>

            <h1 className="animate-fade-in-up mt-5 font-display text-[2.1rem] font-bold leading-[1.09] tracking-[-0.03em] text-brand-heading [animation-delay:80ms] sm:mt-6 sm:text-5xl lg:text-[3.65rem] lg:leading-[1.08]">
              Orchestrate every event,
              <br />
              from{' '}
              <span className="relative inline-block text-gradient">
                door open
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 12"
                  className="absolute -bottom-1 left-0 w-full text-brand-magenta/40"
                  fill="none"
                >
                  <path
                    d="M2 9C55 3 145 2 198 8"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{' '}
              to wrap.
            </h1>

            <p className="animate-fade-in-up mt-6 max-w-xl text-base leading-relaxed text-brand-body [animation-delay:160ms] sm:text-lg">
              Keep registrations, room schedules, attendee check-ins, and live
              staff coordination inside one clean Event Desk—no scattered
              spreadsheets or manual follow-ups.
            </p>

            {/* CTA Buttons */}
            <div className="animate-fade-in-up mt-8 flex flex-col items-stretch gap-3.5 [animation-delay:240ms] sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onOpenContact('Get Started with Event Desk')}
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-brand px-7 py-3.5 text-sm font-semibold text-white shadow-glow transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95"
              >
                Get Started
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onExploreFeatures
                    ? onExploreFeatures()
                    : onOpenContact('Explore Features')
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-border bg-white px-7 py-3.5 text-sm font-semibold text-brand-heading shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-lavender/60 hover:bg-brand-surface"
              >
                Explore Features
              </button>
            </div>

            {/* Grounded Event Desk Highlights */}
            <div className="animate-fade-in-up mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-brand-body [animation-delay:320ms]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Unified registration hub
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Multi-desk QR check-ins
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                On-site &amp; online sync
              </span>
            </div>
          </div>

          {/* Right Signature Card: Interactive Desk Control Feed (5 cols) */}
          <div className="animate-fade-in-up [animation-delay:180ms] lg:col-span-5">
            <div className="relative rounded-3xl border border-brand-border bg-white p-5 shadow-xl shadow-brand-heading/5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-border pb-4">
                <div>
                  <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-brand-body/75">
                    Live Operations · 3 Desks
                  </span>
                  <h2 className="font-display text-lg font-bold text-brand-heading">
                    Desk Control Feed
                  </h2>
                </div>

                {/* Compact Desks / Rooms Switcher */}
                <div className="inline-flex items-center rounded-full border border-brand-border bg-brand-surface p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setMode('desks')}
                    className={`rounded-full px-3 py-1 transition-all ${
                      mode === 'desks'
                        ? 'bg-white text-brand-heading shadow-sm'
                        : 'text-brand-body hover:text-brand-heading'
                    }`}
                  >
                    Desks
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('rooms')}
                    className={`rounded-full px-3 py-1 transition-all ${
                      mode === 'rooms'
                        ? 'bg-white text-brand-heading shadow-sm'
                        : 'text-brand-body hover:text-brand-heading'
                    }`}
                  >
                    Rooms
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {visibleItems.map((item) => (
                  <div
                    key={item.code}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-brand-border/80 bg-brand-surface/50 px-3.5 py-3 transition-all duration-200 hover:translate-x-1 hover:bg-brand-surface"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-12 shrink-0 font-mono text-[11px] font-semibold text-brand-body/80">
                        {item.code}
                      </span>
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.dot}`} />
                      <span className="truncate text-xs font-semibold text-brand-heading sm:text-[13px]">
                        {item.title}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${item.pill}`}
                    >
                      {item.badge}
                    </span>
                  </div>
                ))}
              </div>

              {/* Interactive Quick Check-In Footer Bar */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-brand-border bg-brand-surface/75 px-4 py-2.5 text-xs">
                <div className="flex items-center gap-2 font-medium text-brand-body">
                  <Radio className="h-3.5 w-3.5 text-brand-primary" />
                  <span>
                    <strong className="font-mono font-bold text-brand-heading">
                      {quickCount}
                    </strong>{' '}
                    arrivals logged
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickCount((c) => c + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-brand px-3 py-1.5 text-[11px] font-bold text-white shadow-sm transition-transform active:scale-95"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  + Check In
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
