import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  MapPin,
  MessageCircle,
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
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-brand-surface/40 pb-20">
      {/* Subtle header wash */}
      <div className="border-b border-brand-border bg-white pb-10 pt-6 sm:pt-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-surface/60 px-3.5 py-1.5 text-xs font-semibold text-brand-heading transition-colors hover:bg-brand-surface"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-brand-primary" />
            Back to Events &amp; Hackathons
          </button>

          {/* Unified Event Hero Card */}
          <div className="mt-5 overflow-hidden rounded-3xl border border-brand-border bg-white shadow-soft">
            {event.bannerUrl && (
              <div className="relative h-56 w-full overflow-hidden border-b border-brand-border bg-brand-surface sm:h-72 lg:h-80">
                <img
                  src={event.bannerUrl}
                  alt={event.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-brand-heading/90 px-3 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur-sm">
                    {event.status}
                  </span>
                  <span className="rounded-full bg-white/95 px-3 py-1 font-mono text-[11px] font-semibold text-brand-primary shadow-sm backdrop-blur-sm">
                    {event.type} · {event.mode}
                  </span>
                </div>
              </div>
            )}

            <div className="p-6 sm:p-8 lg:p-9">
              {!event.bannerUrl && (
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-brand-heading px-3 py-1 font-mono text-[11px] font-semibold text-white">
                    {event.status}
                  </span>
                  <span className="rounded-full border border-brand-border bg-brand-surface px-3 py-1 font-mono text-[11px] font-semibold text-brand-primary">
                    {event.type} · {event.mode}
                  </span>
                </div>
              )}

              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
                <div className="min-w-0 max-w-3xl flex-1">
                  <h1 className="break-words font-display text-3xl font-bold tracking-tight text-brand-heading sm:text-4xl lg:text-5xl">
                    {event.title}
                  </h1>
                  <p className="mt-3.5 whitespace-pre-line break-words text-sm leading-relaxed text-brand-body sm:text-base">
                    {event.summary}
                  </p>
                </div>

                <span className="inline-flex w-fit shrink-0 rounded-full bg-brand-magenta/10 px-4 py-1.5 font-mono text-xs font-bold text-brand-magenta ring-1 ring-brand-magenta/20">
                  Entry: {event.fee}
                </span>
              </div>

              {/* Metadata + Actions Bar */}
              <div className="mt-7 flex flex-col justify-between gap-4 border-t border-brand-border pt-6 lg:flex-row lg:items-center">
                <div className="flex flex-wrap gap-2.5 text-xs font-medium text-brand-heading">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-surface px-3.5 py-2 ring-1 ring-brand-border">
                    <Calendar className="h-4 w-4 text-brand-primary" />
                    {event.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-surface px-3.5 py-2 ring-1 ring-brand-border">
                    <MapPin className="h-4 w-4 text-brand-magenta" />
                    {event.location}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {event.whatsappGroupLink && (
                    <a
                      href={event.whatsappGroupLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100 sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4 text-emerald-600" />
                      WhatsApp
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {event.pdfUrl && (
                    <a
                      href={event.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      download={event.pdfName || `${event.slug}.pdf`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-4 py-2.5 text-xs font-semibold text-brand-heading shadow-sm transition-colors hover:bg-brand-surface sm:text-sm"
                    >
                      <Download className="h-4 w-4 text-brand-primary" />
                      Brochure PDF
                    </a>
                  )}
                  {isRegistered ? (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-bold text-emerald-700 sm:text-sm">
                      <CheckCircle2 className="h-4 w-4" />
                      Registered
                    </div>
                  ) : event.status === 'Past' ? (
                    <span className="inline-flex rounded-xl border border-brand-border bg-brand-surface px-5 py-2.5 text-xs font-semibold text-brand-body sm:text-sm">
                      Event Concluded
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRegister(event.slug)}
                      className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-brand px-6 py-2.5 text-xs font-bold text-white shadow-glow transition-all hover:-translate-y-0.5 hover:opacity-95 sm:text-sm"
                    >
                      Register Now
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <section className="mx-auto w-full min-w-0 max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Main Content */}
          <div className="min-w-0 space-y-8 lg:col-span-8">
            <div className="rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:p-7">
              <h2 className="font-display text-xl font-bold text-brand-heading sm:text-2xl">
                Problem Statements &amp; Tracks
              </h2>
              <div className="mt-4 space-y-3">
                {event.problemStatements.map((ps) => (
                  <div
                    key={ps.code}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-brand-surface/50 px-5 py-4"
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

            <div className="rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:p-7">
              <h2 className="font-display text-xl font-bold text-brand-heading sm:text-2xl">
                Schedule
              </h2>
              <div className="mt-4 divide-y divide-brand-border overflow-hidden rounded-2xl border border-brand-border">
                {event.schedule.map((item) => (
                  <div
                    key={`${item.time}-${item.activity}`}
                    className="flex flex-col justify-between gap-2 bg-white px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="font-mono text-xs font-semibold text-brand-primary">
                        {item.time}
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-brand-heading">
                        {item.activity}
                      </div>
                    </div>
                    <span className="w-fit rounded-lg bg-brand-surface px-3 py-1 text-xs font-semibold text-brand-body ring-1 ring-brand-border">
                      {item.venue}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="min-w-0 space-y-6 lg:sticky lg:top-24 lg:col-span-4">
            <div className="rounded-3xl border border-brand-violet/50 bg-brand-heading p-6 text-white shadow-elevated">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-purple-200">
                <Trophy className="h-4 w-4 text-brand-magenta" />
                Prizes &amp; Recognition
              </div>
              <div className="mt-4 space-y-3">
                {event.prizes.map((p) => (
                  <div
                    key={p.rank}
                    className="rounded-xl border border-white/10 bg-white/[0.07] p-3.5"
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

            <div className="rounded-3xl border border-brand-border bg-white p-6 shadow-sm">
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
          </aside>
        </div>
      </section>
    </div>
  );
}
