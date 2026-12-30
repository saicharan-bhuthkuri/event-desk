import { Layers, ShieldCheck, Sparkles, Zap } from 'lucide-react';

const BENEFITS = [
  {
    number: '01',
    icon: Layers,
    title: 'Zero Scattered Spreadsheets',
    description:
      'Replace multiple form links, CSV files, and printed lists with one clean directory shared by every desk.',
  },
  {
    number: '02',
    icon: Zap,
    title: 'Faster Check-Ins & Coordination',
    description:
      'Search participants, mark arrivals, and adjust room schedules in seconds from any laptop, tablet, or phone.',
  },
  {
    number: '03',
    icon: ShieldCheck,
    title: 'Built for Calm Event Days',
    description:
      'Give organizers, hosts, and volunteers clear visibility into what is live, who has arrived, and what comes next.',
  },
];

export function WhyEventDesk() {
  return (
    <section
      id="about"
      className="border-y border-brand-border bg-brand-surface/55 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary">
              WHY EVENT DESK
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-brand-heading sm:text-4xl">
              Designed to bring calm to busy event operations
            </h2>
            <p className="mt-4 text-base leading-relaxed text-brand-body">
              Running an event shouldn&apos;t require juggling five separate
              tools and constant chat threads. Event Desk brings every core desk
              workflow together in one clear workspace.
            </p>

            <div className="mt-8 space-y-4">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="group flex gap-4 rounded-2xl border border-transparent p-3 transition-colors hover:border-brand-border hover:bg-white"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-white text-brand-primary shadow-sm transition-colors group-hover:border-brand-lavender/60 group-hover:bg-brand-surface">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-brand-magenta">
                          {benefit.number}
                        </span>
                        <h3 className="font-display text-base font-bold text-brand-heading">
                          {benefit.title}
                        </h3>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-brand-body">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Tactile Clarity Snapshot Card */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl border border-brand-border bg-gradient-to-br from-white via-brand-surface to-brand-magenta/[0.06] p-6 shadow-elevated sm:p-8">
              <div className="animate-float-slow mb-6 inline-flex items-center gap-2 rounded-full border border-brand-border bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-primary shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-brand-magenta" />
                Event Day Clarity Snapshot
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-body/80">
                      Before Event Desk
                    </span>
                    <span className="rounded-full bg-brand-magenta/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand-magenta">
                      Fragmented
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      'Multiple CSVs',
                      'Printed Sign-In Sheets',
                      'Scattered Chats',
                      'Outdated PDFs',
                    ].map((item) => (
                      <span
                        key={item}
                        className="rounded-lg border border-brand-border bg-brand-surface px-2.5 py-1 text-xs font-medium text-brand-body"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-brand-lavender/45 bg-white p-5 shadow-lg shadow-brand-primary/10">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-primary">
                      With Event Desk
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      100% In Sync
                    </span>
                  </div>
                  <p className="mt-2.5 font-display text-lg font-bold text-brand-heading">
                    One unified hub for on-site &amp; online desks
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-xl border border-brand-border bg-brand-surface p-3">
                      <div className="font-display text-lg font-bold text-brand-primary">
                        &lt; 1s
                      </div>
                      <div className="text-[11px] text-brand-body">Desk check-in</div>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                      <div className="font-display text-lg font-bold text-emerald-700">
                        0
                      </div>
                      <div className="text-[11px] text-brand-body">Double bookings</div>
                    </div>
                    <div className="rounded-xl border border-brand-magenta/25 bg-brand-magenta/[0.06] p-3">
                      <div className="font-display text-lg font-bold text-brand-magenta">
                        Live
                      </div>
                      <div className="text-[11px] text-brand-body">Team sync</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
