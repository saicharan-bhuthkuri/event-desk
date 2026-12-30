import { Handshake, Mail } from 'lucide-react';
import { PARTNER_GROUPS } from '../data/platformData';
import { CONTACT_EMAIL } from '../data/content';
import type { PageRoute } from '../routes';

interface PartnersPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function PartnersPage({ onNavigate }: PartnersPageProps) {
  return (
    <div className="bg-white pb-20">
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-surface/55 py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
            <Handshake className="h-3.5 w-3.5 text-brand-magenta" />
            PARTNERS &amp; SPONSORS
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
            Supporting communities that{' '}
            <span className="text-gradient">run great events</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-brand-body sm:text-lg">
            Event Desk collaborates with colleges, student chapters, and
            community organizations to make events, hackathons, and credential
            verification seamless.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-12 px-4 pt-16 sm:px-6 lg:px-8">
        {PARTNER_GROUPS.map((group) => (
          <div key={group.category}>
            <h2 className="font-display text-2xl font-bold text-brand-heading">
              {group.category}
            </h2>
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {group.items.map((item) => (
                <div
                  key={item.name}
                  className="tactile-card tactile-card-hover rounded-3xl p-6"
                >
                  <div className="font-display text-lg font-bold text-brand-heading">
                    {item.name}
                  </div>
                  <p className="mt-1.5 text-sm text-brand-body">{item.note}</p>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Become a Partner Card */}
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-brand-heading p-8 text-white shadow-elevated sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl">
            <h3 className="font-display text-2xl font-bold text-white">
              Interested in partnering with Event Desk?
            </h3>
            <p className="mt-2 text-sm text-white/75">
              Reach out to collaborate on campus hackathons, programs, or
              verified certificate workflows.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow"
            >
              <Mail className="h-4 w-4" />
              Email Us
            </a>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
            >
              Contact Form
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
