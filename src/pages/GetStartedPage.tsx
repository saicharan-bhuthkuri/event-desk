import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { CONTACT_EMAIL } from '../data/content';
import type { PageRoute } from '../routes';

interface GetStartedPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function GetStartedPage({ onNavigate }: GetStartedPageProps) {
  const [org, setOrg] = useState('');
  const [email, setEmail] = useState('');
  const [eventName, setEventName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section className="relative flex min-h-[78vh] items-center bg-brand-surface/55 py-16">
      <div
        aria-hidden="true"
        className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
      />

      <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="lg:col-span-6">
          <span className="inline-flex rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
            GET STARTED
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading">
            Set up your first <span className="text-gradient">Event Desk</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-brand-body">
            Leave scattered spreadsheets behind. Share your event details and
            we&apos;ll help you launch your workspace cleanly.
          </p>

          <ul className="mt-6 space-y-3 text-sm font-medium text-brand-heading">
            {[
              'Registration & participant directory in one place',
              'Shared multi-room schedule across all staff desks',
              'Fast browser check-ins for on-site and online guests',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-brand-border bg-white p-7 shadow-elevated sm:p-8">
            {submitted ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold text-brand-heading">
                  You&apos;re on the list!
                </h2>
                <p className="mt-2 text-sm text-brand-body">
                  We received your request for <strong>{eventName || org}</strong>{' '}
                  and will email <strong>{email}</strong> shortly.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('live-desk')}
                    className="rounded-xl bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-glow"
                  >
                    Try Live Desk Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="rounded-xl border border-brand-border bg-brand-surface px-5 py-2.5 text-sm font-semibold text-brand-heading"
                  >
                    Back Home
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="gs-org"
                    className="block text-xs font-bold text-brand-heading"
                  >
                    Team or Organization
                  </label>
                  <input
                    id="gs-org"
                    type="text"
                    required
                    value={org}
                    onChange={(e) => setOrg(e.target.value)}
                    placeholder="e.g., Campus Tech Club"
                    className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="gs-event"
                    className="block text-xs font-bold text-brand-heading"
                  >
                    Upcoming Event Name
                  </label>
                  <input
                    id="gs-event"
                    type="text"
                    required
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="e.g., Annual Workshop Day"
                    className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="gs-email"
                    className="block text-xs font-bold text-brand-heading"
                  >
                    Work Email
                  </label>
                  <input
                    id="gs-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@organization.com"
                    className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:opacity-95"
                >
                  Request Access
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>

                <p className="text-center text-xs text-brand-body">
                  Or email{' '}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="font-semibold text-brand-primary hover:text-brand-magenta"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
