import { useState } from 'react';
import { BookOpen, CheckCircle2, Copy, Check } from 'lucide-react';
import { CallToAction } from '../components/CallToAction';
import type { PageRoute } from '../routes';

interface ResourcesPageProps {
  onNavigate: (route: PageRoute) => void;
}

const GUIDES = [
  {
    id: 'queue',
    tag: 'CHECK-IN',
    readTime: '3 min read',
    title: 'How to Keep Entrance Queues Moving Smoothly',
    summary:
      'Simple desk ratios, signage tips, and separate VIP/walk-in lanes so opening doors stays calm.',
    points: [
      'Separate pre-registered guests from walk-in registrations early.',
      'Equip at least one backup phone or tablet per 150 expected guests.',
      'Have a greeter verify pass visibility before attendees reach the table.',
      'Use one shared directory so any volunteer can assist any guest.',
    ],
  },
  {
    id: 'schedule',
    tag: 'SCHEDULING',
    readTime: '4 min read',
    title: 'Building a Conflict-Free Multi-Room Agenda',
    summary:
      'How to add buffers, coordinate host transitions, and handle last-minute room updates gracefully.',
    points: [
      'Leave 10–15 minute transition buffers between back-to-back sessions.',
      'Confirm speaker arrivals at a dedicated check-in point before their slot.',
      'Update a single master schedule rather than distributing static PDFs.',
      'Assign one room coordinator per track to log live start/end updates.',
    ],
  },
  {
    id: 'volunteers',
    tag: 'TEAM OPS',
    readTime: '3 min read',
    title: '5-Minute Briefing Sheet for Event Volunteers',
    summary:
      'Give staff a clear starting checklist so everyone knows their desk, owner, and escalation path.',
    points: [
      'Share the Event Desk link 24 hours before event day for a quick preview.',
      'Pair every station with one clear point of contact for urgent issues.',
      'Keep escalation rules simple: check-in snags go to the Desk Lead.',
      'Close each shift by ticking off completed run-sheet tasks.',
    ],
  },
];

export function ResourcesPage({ onNavigate }: ResourcesPageProps) {
  const [activeId, setActiveId] = useState(GUIDES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const current = GUIDES.find((g) => g.id === activeId) ?? GUIDES[0];

  const handleCopyChecklist = async () => {
    const text = `${current.title}\n\n${current.points.map((p) => `- [ ] ${p}`).join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(current.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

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
              RESOURCES &amp; PLAYBOOKS
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
              Practical guides for{' '}
              <span className="text-gradient">calmer event days.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-body sm:text-lg">
              Short, actionable playbooks you can read in minutes and share
              directly with your organizing team.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Guide Selector */}
            <div className="space-y-3 lg:col-span-5">
              {GUIDES.map((g) => {
                const active = g.id === activeId;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setActiveId(g.id)}
                    className={`w-full rounded-2xl border p-5 text-left transition-all ${
                      active
                        ? 'border-brand-primary/50 bg-brand-surface shadow-soft'
                        : 'border-brand-border bg-white hover:bg-brand-surface/40'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="font-semibold text-brand-magenta">
                        {g.tag}
                      </span>
                      <span className="text-brand-body/75">{g.readTime}</span>
                    </div>
                    <h2 className="mt-2 font-display text-base font-bold text-brand-heading">
                      {g.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-brand-body">
                      {g.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Guide Reader */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-brand-border bg-white p-7 shadow-elevated sm:p-9">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-border pb-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-surface px-3 py-1 font-mono text-xs font-semibold text-brand-primary">
                    <BookOpen className="h-3.5 w-3.5" />
                    {current.tag} · {current.readTime}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyChecklist}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-brand-surface px-3.5 py-2 text-xs font-semibold text-brand-heading hover:bg-white"
                  >
                    {copiedId === current.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied checklist
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-brand-primary" />
                        Copy checklist
                      </>
                    )}
                  </button>
                </div>

                <h3 className="mt-6 font-display text-2xl font-bold text-brand-heading sm:text-3xl">
                  {current.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-brand-body">
                  {current.summary}
                </p>

                <ul className="mt-7 space-y-3.5">
                  {current.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-3 rounded-2xl border border-brand-border bg-brand-surface/45 p-4 text-sm font-medium text-brand-heading"
                    >
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CallToAction onGetStarted={() => onNavigate('get-started')} />
    </div>
  );
}
