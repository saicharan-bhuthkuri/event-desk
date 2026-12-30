import { useState, useMemo } from 'react';
import { ChevronDown, Search, Mail } from 'lucide-react';
import { CONTACT_EMAIL } from '../data/content';
import type { PageRoute } from '../routes';

interface FaqPageProps {
  onNavigate: (route: PageRoute) => void;
}

const ALL_FAQS = [
  {
    category: 'Platform',
    question: 'Does Event Desk work for both on-site and online events?',
    answer:
      'Yes. Event Desk supports physical entrance check-in desks, online participant lobbies, and hybrid events inside a single organized hub with one unified guest directory.',
  },
  {
    category: 'Check-In',
    question: 'Do attendees need to download an app to check in?',
    answer:
      'No app download is required. Event Desk runs right in any modern browser on laptops, tablets, and phones—making setup effortless for both guests and volunteers.',
  },
  {
    category: 'Team',
    question: 'Can volunteers help with check-ins without editing the schedule?',
    answer:
      'Yes. You can give desk staff focused station access to mark arrivals and view room status without accidentally modifying master event details.',
  },
  {
    category: 'Scheduling',
    question: 'What happens when a session time or room changes last minute?',
    answer:
      'Updating a session in Event Desk updates the shared agenda everywhere immediately—so no team member is stuck reading an outdated PDF.',
  },
  {
    category: 'Data',
    question: 'Can we export attendee and check-in records after the event?',
    answer:
      'Yes. Once your event wraps up, you can review turnout summaries and export clean attendance data without spending hours fixing spreadsheets.',
  },
  {
    category: 'Support',
    question: 'How do we reach the Event Desk team for help or a demo?',
    answer:
      'Use our Contact page or email event.desk.official@gmail.com directly anytime and our team will follow up promptly.',
  },
];

export function FaqPage({ onNavigate }: FaqPageProps) {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_FAQS;
    return ALL_FAQS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="bg-white pb-20">
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-surface/55 py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
            HELP &amp; FAQ
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
            Frequently asked <span className="text-gradient">questions</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-brand-body">
            Find quick answers about setting up Event Desk, running entrance
            check-ins, and coordinating your team.
          </p>

          <div className="relative mx-auto mt-8 max-w-lg">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-body/55" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions..."
              aria-label="Search FAQs"
              className="w-full rounded-2xl border border-brand-border bg-white py-3.5 pl-11 pr-4 text-sm text-brand-heading shadow-soft placeholder:text-brand-body/55 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-lavender/20"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-brand-border py-12 text-center text-sm text-brand-body">
              No matching questions found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.question}
                  className={`overflow-hidden rounded-2xl border transition-all ${
                    isOpen
                      ? 'border-brand-lavender/60 bg-brand-surface/55 shadow-soft'
                      : 'border-brand-border bg-white hover:bg-brand-surface/30'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    aria-expanded={isOpen}
                  >
                    <div>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-magenta">
                        {item.category}
                      </span>
                      <div className="mt-1 font-display text-sm font-bold text-brand-heading sm:text-base">
                        {item.question}
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-brand-primary transition-transform ${
                        isOpen ? 'rotate-180 text-brand-magenta' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm leading-relaxed text-brand-body">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Still have questions card */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-3xl border border-brand-border bg-brand-surface/75 p-7 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-brand-heading">
              Still have a question?
            </h2>
            <p className="mt-1 text-sm text-brand-body">
              Email us at{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-brand-primary hover:text-brand-magenta"
              >
                {CONTACT_EMAIL}
              </a>{' '}
              or send a message.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-glow"
          >
            <Mail className="h-4 w-4" />
            Contact Us
          </button>
        </div>
      </section>
    </div>
  );
}
