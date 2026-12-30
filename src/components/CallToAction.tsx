import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { CONTACT_EMAIL } from '../data/content';

interface CallToActionProps {
  onGetStarted?: () => void;
}

export function CallToAction({ onGetStarted }: CallToActionProps = {}) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    if (onGetStarted) {
      onGetStarted();
      return;
    }
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section id="cta" className="bg-white pb-20 pt-6 sm:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brand-heading px-6 py-16 text-center shadow-2xl shadow-brand-heading/20 sm:px-12 sm:py-20">
          {/* Brand purple & magenta ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-80 w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-brand opacity-35 blur-3xl"
          />

          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Ready to bring order to your next event?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/75">
              Start managing registrations, schedules, attendee check-ins, and
              live desk coordination in one calm workspace.
            </p>

            {submitted ? (
              <div className="mx-auto mt-8 inline-flex items-center gap-2.5 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-5 py-3.5 text-sm font-medium text-emerald-200">
                <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                <span>
                  Thanks! You&apos;re on the early-access list. We&apos;ll reach
                  out shortly.
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
              >
                <label htmlFor="cta-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="cta-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/50 focus:border-brand-magenta focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-brand-magenta/30"
                />
                <button
                  type="submit"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-brand px-6 py-3 text-sm font-semibold text-white shadow-glow transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </form>
            )}

            <p className="mt-4 font-mono text-xs text-white/55">
              Questions? Email{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-purple-200 underline decoration-white/30 underline-offset-2 hover:text-white"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
