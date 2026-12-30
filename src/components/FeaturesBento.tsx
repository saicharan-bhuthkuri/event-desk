import {
  BellRing,
  CalendarDays,
  CheckSquare,
  Globe,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

export function FeaturesBento() {
  return (
    <section id="features" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-brand-border bg-brand-surface px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary">
            FEATURES
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-brand-heading sm:text-4xl">
            Everything you need to run your event
          </h2>
          <p className="mt-4 text-base text-brand-body sm:text-lg">
            Purpose-built tools that keep registrations, sessions, check-in
            desks, and team updates effortlessly aligned.
          </p>
        </div>

        {/* Cadence-style 6-Column Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-6">
          {/* 1. Featured Deep Indigo Card (col-span-3) */}
          <div className="group relative overflow-hidden rounded-3xl border border-brand-violet/60 bg-brand-heading p-7 text-white shadow-elevated transition-all duration-300 hover:-translate-y-1 md:col-span-3">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-brand text-white">
                <CalendarDays className="h-5 w-5" />
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-300">
                <ShieldCheck className="h-3 w-3" />
                Conflict-free
              </span>
            </div>
            <h3 className="mt-5 font-display text-xl font-bold text-white">
              Multi-Room Scheduling
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              Organize keynotes, workshops, breaks, and room changes in one
              shared timeline with instant conflict awareness across every desk.
            </p>
            {/* Mini dark UI illustration */}
            <div className="mt-6 space-y-2 rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <div className="flex items-center justify-between rounded-xl border-l-2 border-l-brand-magenta bg-white/10 px-3 py-2.5">
                <span className="text-xs font-semibold text-white">
                  Opening Keynote · Main Hall
                </span>
                <span className="rounded bg-brand-magenta/20 px-2 py-0.5 font-mono text-[10px] font-medium text-pink-200">
                  09:30 AM
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border-l-2 border-l-brand-lavender bg-white/10 px-3 py-2.5">
                <span className="text-xs font-semibold text-white">
                  Operations Track · Room 204
                </span>
                <span className="rounded bg-brand-lavender/25 px-2 py-0.5 font-mono text-[10px] font-medium text-purple-200">
                  11:00 AM
                </span>
              </div>
            </div>
          </div>

          {/* 2. Tactile White Card: Registration & Check-In (col-span-3) */}
          <div className="tactile-card tactile-card-hover group relative overflow-hidden rounded-3xl p-7 md:col-span-3">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-surface text-brand-primary ring-1 ring-brand-border transition-colors group-hover:bg-brand-primary group-hover:text-white">
                <CheckSquare className="h-5 w-5" />
              </div>
              <span className="font-mono text-xs font-medium text-brand-body/80">
                2 of 3 checked in
              </span>
            </div>
            <h3 className="mt-5 font-display text-xl font-bold text-brand-heading">
              Registration &amp; Check-In
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-brand-body">
              Keep participant lists, pass categories, and door check-ins inside
              one searchable directory so entrance desks never slow down.
            </p>
            {/* Mini UI illustration */}
            <div className="mt-6 space-y-2 rounded-2xl border border-brand-border bg-brand-surface/70 p-3.5">
              <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5 shadow-sm">
                <span className="flex items-center gap-2 text-xs text-brand-body line-through">
                  <span className="flex h-4 w-4 items-center justify-center rounded bg-brand-primary text-[10px] text-white">
                    ✓
                  </span>
                  Aarav Mehta · VIP Pass
                </span>
                <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700">
                  In · 09:05
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5 shadow-sm">
                <span className="flex items-center gap-2 text-xs font-semibold text-brand-heading">
                  <span className="h-4 w-4 rounded border border-brand-lavender/60" />
                  Daniel Brooks · General
                </span>
                <span className="rounded bg-brand-magenta/10 px-2 py-0.5 font-mono text-[10px] font-medium text-brand-magenta">
                  Pending
                </span>
              </div>
            </div>
          </div>

          {/* 3. Live Activity Feed (col-span-2) with mini alert UI */}
          <div className="tactile-card tactile-card-hover group rounded-3xl p-7 md:col-span-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-magenta/10 text-brand-magenta transition-colors group-hover:bg-brand-magenta group-hover:text-white">
              <BellRing className="h-5 w-5" />
            </div>
            <h3 className="mt-5 font-display text-lg font-bold text-brand-heading">
              Live Activity Feed
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-brand-body">
              Track arrival counts, room status, and desk updates as they happen
              so organizers stay one step ahead.
            </p>
            <div className="mt-5 rounded-2xl border border-brand-magenta/20 bg-brand-magenta/[0.06] p-3 text-xs text-brand-heading">
              <div className="flex items-center justify-between font-semibold">
                <span>Keynote starts in 15m</span>
                <span className="font-mono text-[10px] text-brand-magenta">
                  Hall 1
                </span>
              </div>
              <div className="mt-2 flex gap-2 text-[10px] font-semibold">
                <span className="rounded-md bg-white px-2 py-1 text-brand-primary shadow-sm">
                  View Room
                </span>
                <span className="rounded-md bg-brand-magenta px-2 py-1 text-white">
                  Notify Desk
                </span>
              </div>
            </div>
          </div>

          {/* 4. On-Site & Online Desks (col-span-2) with mini slots UI */}
          <div className="tactile-card tactile-card-hover group rounded-3xl p-7 md:col-span-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-lavender/15 text-brand-primary transition-colors group-hover:bg-brand-primary group-hover:text-white">
              <Globe className="h-5 w-5" />
            </div>
            <h3 className="mt-5 font-display text-lg font-bold text-brand-heading">
              On-Site &amp; Online
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-brand-body">
              Run physical entrance gates and virtual lobbies together using the
              exact same organized participant hub.
            </p>
            <div className="mt-5 rounded-2xl border border-brand-border bg-brand-surface/75 p-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-body/75">
                Active Channels
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="rounded-lg border border-brand-lavender/35 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-brand-primary">
                  Gate A · B
                </span>
                <span className="rounded-lg border border-brand-magenta/25 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-brand-magenta">
                  Online Lobby
                </span>
              </div>
            </div>
          </div>

          {/* 5. Synced Every Desk (col-span-2) — Soft Lavender-Emerald Accent Card */}
          <div className="group rounded-3xl border border-emerald-200 bg-emerald-50/60 p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-900/10 md:col-span-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <RefreshCw className="h-5 w-5" />
            </div>
            <h3 className="mt-5 font-display text-lg font-bold text-brand-heading">
              Synced Every Desk
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-emerald-950/75">
              Every volunteer and coordinator sees live changes instantly—no
              re-sharing files or outdated spreadsheets.
            </p>
            <div className="mt-5 flex items-center justify-between rounded-2xl border border-emerald-200/80 bg-white px-3.5 py-3 text-xs">
              <div>
                <p className="font-semibold text-brand-heading">3 desks linked</p>
                <p className="text-[10px] text-brand-body">Main · Gate B · Web</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
