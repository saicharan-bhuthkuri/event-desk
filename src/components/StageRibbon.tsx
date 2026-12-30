import { useState } from 'react';
import {
  ArrowRight,
  CalendarPlus,
  CheckCircle2,
  ClipboardCheck,
  QrCode,
  Radio,
} from 'lucide-react';
import { RUNBOOK_STEPS } from '../data/content';

const STEP_ICONS = [CalendarPlus, QrCode, Radio, ClipboardCheck];

export function StageRibbon() {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <section id="lifecycle" className="relative scroll-mt-20 overflow-hidden bg-brand-heading py-16 text-white sm:py-20">
      {/* Subtle light dot matrix texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage:
            'radial-gradient(ellipse 80% 70% at 50% 45%, #000 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 50% 45%, #000 35%, transparent 100%)',
        }}
      />

      {/* Ambient violet & magenta edge glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-16 h-80 w-80 rounded-full bg-brand-magenta/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-brand-lavender/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-purple-200 backdrop-blur-sm">
              The Event Lifecycle
            </span>
            <h2 className="mt-3.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:whitespace-nowrap">
              Four stages. One uninterrupted flow.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-white/75">
            Select a stage to inspect the checklist. Every desk stays on the
            same timeline from setup through close.
          </p>
        </div>

        {/* Pixel-Perfect Connected Horizontal Step Track (Desktop) */}
        <div className="mt-10 hidden grid-cols-4 gap-5 lg:grid">
          {RUNBOOK_STEPS.map((step, idx) => {
            const reached = idx <= activeIdx;
            const isCurrent = idx === activeIdx;
            const isLast = idx === RUNBOOK_STEPS.length - 1;
            const segmentActive = idx < activeIdx;

            return (
              <div key={step.id} className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Select stage ${idx + 1}: ${step.timeWindow}`}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold transition-all duration-300 ${
                    isCurrent
                      ? 'scale-110 bg-gradient-brand text-white shadow-glow ring-4 ring-brand-magenta/25'
                      : reached
                      ? 'bg-brand-primary text-white ring-2 ring-white/25'
                      : 'border border-white/25 bg-brand-heading text-white/70 hover:border-white/50 hover:text-white'
                  }`}
                >
                  0{idx + 1}
                </button>
                <span
                  className={`shrink-0 font-mono text-[11px] font-medium transition-colors ${
                    isCurrent ? 'text-white' : 'text-white/60'
                  }`}
                >
                  {step.timeWindow}
                </span>
                {!isLast && (
                  <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-white/15">
                    <div
                      className={`h-full bg-gradient-brand transition-all duration-500 ${
                        segmentActive ? 'w-full' : 'w-0'
                      }`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 4 Interactive Stage Cards */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {RUNBOOK_STEPS.map((step, idx) => {
            const Icon = STEP_ICONS[idx];
            const isActive = idx === activeIdx;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`group flex h-full flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-300 ${
                  isActive
                    ? '-translate-y-1 border-brand-magenta/55 bg-white/[0.11] shadow-[0_20px_44px_-16px_rgba(236,72,153,0.28)]'
                    : 'border-white/10 bg-white/[0.045] hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.08]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
                        isActive
                          ? 'bg-gradient-brand text-white shadow-glow'
                          : 'bg-white/10 text-purple-200 group-hover:bg-white/15'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-white/55 lg:hidden">
                      0{idx + 1} · {step.timeWindow}
                    </span>
                    <ArrowRight
                      className={`h-4 w-4 transition-all ${
                        isActive
                          ? 'translate-x-0.5 text-brand-magenta opacity-100'
                          : 'text-white/30 opacity-0 group-hover:opacity-100'
                      }`}
                    />
                  </div>

                  <h3 className="mt-5 font-display text-[17px] font-bold leading-snug text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/70 sm:text-[13px]">
                    {step.summary}
                  </p>
                </div>

                {/* Compact Deliverables Checklist aligned cleanly across all cards */}
                <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-4">
                  {step.checklist.map((item) => (
                    <li
                      key={item}
                      className={`flex items-start gap-2 text-xs leading-relaxed transition-colors ${
                        isActive ? 'text-white/95' : 'text-white/75'
                      }`}
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-brand-magenta' : 'text-brand-lavender/80'
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
