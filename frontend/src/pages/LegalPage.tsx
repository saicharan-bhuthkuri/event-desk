import { CONTACT_EMAIL } from '../data/content';
import type { PageRoute } from '../routes';

type LegalRoute = 'privacy' | 'terms' | 'refund-policy';

interface LegalPageProps {
  active: LegalRoute;
  onNavigate: (route: PageRoute) => void;
}

const LEGAL_CONTENT: Record<
  LegalRoute,
  { title: string; updated: string; sections: { heading: string; text: string }[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Last updated: December 30, 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        text: 'Event Desk collects basic participant and organizer details provided during registration, login, or contact inquiries—such as name, email address, event selections, and check-in timestamps.',
      },
      {
        heading: '2. How We Use Information',
        text: 'We use this information solely to manage event registrations, coordinate check-in desks, send official circulars, and issue verifiable digital certificates and offer letters.',
      },
      {
        heading: '3. Public Credential Verification',
        text: 'When a third party enters a certificate or offer letter Verification ID on our Verify page, only the essential confirmation details (credential ID, holder name, program title, issue date, and validity status) are displayed.',
      },
      {
        heading: '4. Contact & Data Requests',
        text: `To request correction or removal of your data, email us directly at ${CONTACT_EMAIL}.`,
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: 'Last updated: December 30, 2026',
    sections: [
      {
        heading: '1. Platform Use',
        text: 'By registering for an event, program, or workspace on Event Desk, you agree to provide accurate participant details and follow event-specific rules and guidelines.',
      },
      {
        heading: '2. Certificates & Offer Letters',
        text: 'Digital certificates and offer letters are issued only to eligible participants who meet attendance, submission, or fellowship completion requirements.',
      },
      {
        heading: '3. Acceptable Conduct',
        text: 'Participants, volunteers, and organizers must maintain respectful conduct across both on-site venues and online lobbies. Misuse of verification IDs or impersonation is strictly prohibited.',
      },
      {
        heading: '4. Updates to Terms',
        text: 'Event Desk may update these terms periodically to reflect new platform features or program requirements.',
      },
    ],
  },
  'refund-policy': {
    title: 'Refund & Cancellation Policy',
    updated: 'Last updated: December 30, 2026',
    sections: [
      {
        heading: '1. Free Events & Programs',
        text: 'Most community workshops, hackathons, and programs hosted on Event Desk are free to attend; you may cancel your registration at any time through the Dashboard or by contacting our team.',
      },
      {
        heading: '2. Paid Event Registrations',
        text: 'For events or summits that charge a registration fee, cancellation requests submitted at least 7 days prior to the event date are eligible for a full refund.',
      },
      {
        heading: '3. Event Rescheduling or Cancellation',
        text: 'If an organizer cancels or significantly reschedules a paid event, registered participants will be notified via official circular and offered either a transfer or a full refund.',
      },
      {
        heading: '4. How to Request a Refund',
        text: `Email ${CONTACT_EMAIL} with your registered email address, event name, and payment reference to initiate a review.`,
      },
    ],
  },
};

export function LegalPage({ active, onNavigate }: LegalPageProps) {
  const doc = LEGAL_CONTENT[active];

  return (
    <div className="bg-brand-surface/40 py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2">
          {(
            [
              { route: 'privacy', label: 'Privacy Policy' },
              { route: 'terms', label: 'Terms & Conditions' },
              { route: 'refund-policy', label: 'Refund Policy' },
            ] as const
          ).map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigate(item.route)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                active === item.route
                  ? 'bg-brand-heading text-white shadow-sm'
                  : 'border border-brand-border bg-white text-brand-body hover:text-brand-heading'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <article className="rounded-3xl border border-brand-border bg-white p-8 shadow-soft sm:p-10">
          <p className="font-mono text-xs text-brand-body/75">{doc.updated}</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-brand-heading sm:text-4xl">
            {doc.title}
          </h1>

          <div className="mt-8 space-y-7 border-t border-brand-border pt-7">
            {doc.sections.map((sec) => (
              <section key={sec.heading}>
                <h2 className="font-display text-lg font-bold text-brand-heading">
                  {sec.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-brand-body sm:text-[15px]">
                  {sec.text}
                </p>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
