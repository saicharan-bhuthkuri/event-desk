import { Mail } from 'lucide-react';
import { CONTACT_EMAIL } from '../data/content';
import type { PageRoute } from '../routes';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-brand-border bg-brand-surface">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2.5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-brand-border">
                <img
                  src="/event-desk-mark.png"
                  alt="Event Desk logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="font-display text-lg font-bold tracking-tight text-brand-heading">
                Event <span className="text-gradient">Desk</span>
              </span>
            </button>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-body">
              One unified platform for events, hackathons, circulars,
              check-ins, verified certificates, and offer letters.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-sm text-brand-body">
              <Mail className="h-4 w-4 text-brand-primary" />
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-medium transition-colors hover:text-brand-heading"
              >
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>

          {/* Structured Footer Columns matching spec */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-heading">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-brand-body">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    Contact
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('gallery')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    Gallery
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('partners')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    Partners
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('faq')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    FAQ
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-heading">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-brand-body">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('events')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    Events &amp; Hackathons
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('circulars')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    Circulars
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('verify')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    Verify Credential
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('live-desk')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    Live Desk
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('login')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    Login / Portal
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-heading">
                Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-brand-body">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('privacy')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('terms')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('refund-policy')}
                    className="transition-colors hover:text-brand-heading"
                  >
                    Refund Policy
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-brand-border pt-6 text-xs text-brand-body sm:flex-row">
          <p>&copy; {CURRENT_YEAR} Event Desk. All rights reserved.</p>
          <p className="font-mono text-[11px] text-brand-body/80">
            Events · Circulars · Certificates · Offer Letters
          </p>
        </div>
      </div>
    </footer>
  );
}
