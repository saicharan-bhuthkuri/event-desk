import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import type { EventItem } from '../data/platformData';

interface EventDetailPageProps {
  event: EventItem;
  isRegistered: boolean;
  onRegister: (slug: string) => void;
  onBack: () => void;
}

export function EventDetailPage({
  event,
  isRegistered,
  onRegister,
  onBack,
}: EventDetailPageProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleRegisterClick = () => {
    onRegister(event.slug);
    setShowConfirm(true);
  };

  return (
    <div className="bg-white pb-20">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-surface/60 py-14 sm:py-16">
        <div
          aria-hidden="true"
          className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-brand-primary hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Events &amp; Hackathons
          </button>

          <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-heading px-3 py-1 font-mono text-[11px] font-semibold text-white">
                  {event.status}
                </span>
                <span className="rounded-full border border-brand-border bg-white px-3 py-1 font-mono text-[11px] font-semibold text-brand-primary">
                  {event.type} · {event.mode}
                </span>
                <span className="rounded-full bg-brand-magenta/10 px-3 py-1 font-mono text-[11px] font-bold text-brand-magenta">
                  Entry: {event.fee}
                </span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-brand-heading sm:text-5xl">
                {event.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-brand-body">
                {event.summary}
              </p>

              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-brand-heading">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-brand-primary" />
                  {event.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-brand-magenta" />
                  {event.location}
                </span>
              </div>
            </div>

            <div className="shrink-0">
              {isRegistered ? (
                <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-3.5 text-sm font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Registered
                </div>
              ) : event.status === 'Past' ? (
                <span className="inline-flex rounded-xl border border-brand-border bg-white px-6 py-3.5 text-sm font-semibold text-brand-body">
                  Event Concluded
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleRegisterClick}
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-brand px-7 py-3.5 text-sm font-bold text-white shadow-glow transition-all hover:-translate-y-0.5 hover:opacity-95"
                >
                  Register Now
                </button>
              )}
              {showConfirm && (
                <p className="mt-2 text-xs font-medium text-emerald-700">
                  Added to your Dashboard registrations!
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Details Grid */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Main Content */}
          <div className="space-y-10 lg:col-span-8">
            {/* Problem Statements / Tracks */}
            <div>
              <h2 className="font-display text-2xl font-bold text-brand-heading">
                Problem Statements &amp; Tracks
              </h2>
              <div className="mt-4 space-y-3">
                {event.problemStatements.map((ps) => (
                  <div
                    key={ps.code}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-brand-surface/45 px-5 py-4"
                  >
                    <div>
                      <span className="font-mono text-xs font-bold text-brand-magenta">
                        {ps.code}
                      </span>
                      <h3 className="mt-0.5 font-display text-base font-bold text-brand-heading">
                        {ps.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 font-mono text-[11px] font-semibold text-brand-primary ring-1 ring-brand-border">
                      {ps.track}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Schedule */}
            <div>
              <h2 className="font-display text-2xl font-bold text-brand-heading">
                Schedule
              </h2>
              <div className="mt-4 divide-y divide-brand-border overflow-hidden rounded-2xl border border-brand-border bg-white">
                {event.schedule.map((item) => (
                  <div
                    key={`${item.time}-${item.activity}`}
                    className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="font-mono text-xs font-semibold text-brand-primary">
                        {item.time}
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-brand-heading">
                        {item.activity}
                      </div>
                    </div>
                    <span className="w-fit rounded-md bg-brand-surface px-2.5 py-1 text-xs font-medium text-brand-body">
                      {item.venue}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Prizes & Rules */}
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-brand-border bg-brand-heading p-6 text-white shadow-elevated">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-brand-lavender">
                <Trophy className="h-4 w-4 text-brand-magenta" />
                Prizes &amp; Recognition
              </div>
              <div className="mt-4 space-y-3">
                {event.prizes.map((p) => (
                  <div
                    key={p.rank}
                    className="rounded-xl border border-white/10 bg-white/[0.06] p-3.5"
                  >
                    <div className="font-mono text-xs font-bold text-brand-magenta">
                      {p.rank}
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-white/90">
                      {p.reward}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-brand-border bg-brand-surface/55 p-6">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-brand-primary">
                <ShieldCheck className="h-4 w-4" />
                Rules &amp; Guidelines
              </div>
              <ul className="mt-4 space-y-2.5 text-sm text-brand-heading">
                {event.rules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
