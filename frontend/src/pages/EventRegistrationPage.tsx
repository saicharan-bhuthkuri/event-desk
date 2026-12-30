import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import type { EventItem } from '../data/platformData';
import { submitEventRegistrationApi } from '../lib/api';
import { BrandSelect } from '../components/BrandSelect';
import { BrandDatePicker } from '../components/BrandDatePicker';

interface EventRegistrationPageProps {
  event: EventItem;
  onBack: () => void;
  onSuccess: (slug: string) => void;
}

const GENDERS = ['Male', 'Female', 'Other'] as const;

const DEPARTMENTS = [
  'CSE',
  'ECE',
  'EEE',
  'AI & ML',
  'AI & DS',
  'CSM',
  'MBA',
  'H&S',
  'Other',
] as const;

const DESIGNATIONS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Research Scholar',
  'Industry Professional',
  'Other',
] as const;

export function EventRegistrationPage({
  event,
  onBack,
  onSuccess,
}: EventRegistrationPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [qualification, setQualification] = useState('');
  const [institution, setInstitution] = useState('');
  const [department, setDepartment] = useState<string>('CSE');
  const [designation, setDesignation] = useState<string>('Assistant Professor');
  const [experience, setExperience] = useState('');
  const [whatsappConfirmed, setWhatsappConfirmed] = useState(false);
  const [declarationConfirmed, setDeclarationConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const personalComplete = Boolean(
    fullName.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
      /^\d{10}$/.test(mobileNumber.trim()) &&
      gender &&
      dateOfBirth
  );
  const academicComplete = Boolean(
    qualification.trim() &&
      institution.trim() &&
      department &&
      designation &&
      experience.trim()
  );
  const confirmComplete = whatsappConfirmed && declarationConfirmed;
  const isFormComplete =
    personalComplete && academicComplete && confirmComplete;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^\d{10}$/.test(mobileNumber.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!whatsappConfirmed || !declarationConfirmed) {
      setError('Please tick both required confirmation checkboxes to submit.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitEventRegistrationApi(event.slug, {
        fullName: fullName.trim(),
        email: email.trim(),
        mobileNumber: mobileNumber.trim(),
        gender,
        dateOfBirth,
        qualification: qualification.trim(),
        institution: institution.trim(),
        department,
        designation,
        experience: experience.trim(),
        whatsappConfirmed,
        declarationConfirmed,
      });
      setSubmittedId(res.id);
      onSuccess(event.slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit registration.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <section className="min-h-[75vh] bg-brand-surface/50 py-16">
        <div className="mx-auto max-w-2xl px-4">
          <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-elevated sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="mt-5 font-display text-3xl font-bold text-brand-heading">
              Registration Confirmed!
            </h1>
            <p className="mt-2 text-sm text-brand-body sm:text-base">
              Your registration for{' '}
              <strong className="text-brand-heading">{event.title}</strong> has
              been saved to the Event Desk database.
            </p>
            <div className="mt-5 inline-flex rounded-xl border border-brand-border bg-brand-surface px-4 py-2 font-mono text-xs font-semibold text-brand-primary">
              Reference ID: {submittedId.slice(0, 8).toUpperCase()}
            </div>

            {event.whatsappGroupLink && (
              <div className="mt-6">
                <a
                  href={event.whatsappGroupLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Join Official WhatsApp Group
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            <div className="mt-7">
              <button
                type="button"
                onClick={onBack}
                className="rounded-xl border border-brand-border bg-brand-surface px-5 py-2.5 text-sm font-semibold text-brand-heading hover:bg-white"
              >
                Back to Event Page
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const inputClass =
    'mt-1.5 block w-full min-w-0 max-w-full rounded-xl border border-brand-border bg-brand-surface/35 px-4 py-2.5 text-sm text-brand-heading placeholder:text-brand-body/50 transition-all hover:border-brand-lavender/60 focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-lavender/20';

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-brand-surface/45 pb-20">
      <div
        aria-hidden="true"
        className="bg-dot-editorial pointer-events-none absolute inset-x-0 top-0 h-72 opacity-60"
      />

      <div className="relative mx-auto w-full min-w-0 max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-brand-border bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-heading shadow-sm transition-colors hover:bg-brand-surface"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-brand-primary" />
          <span className="truncate">Back to {event.title}</span>
        </button>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Sticky Event Summary & Step Progress */}
          <aside className="min-w-0 space-y-5 lg:sticky lg:top-24 lg:col-span-4">
            <div className="w-full min-w-0 overflow-hidden rounded-3xl border border-brand-border bg-white shadow-soft">
              {event.bannerUrl ? (
                <img
                  src={event.bannerUrl}
                  alt={event.title}
                  className="h-44 w-full border-b border-brand-border object-cover"
                />
              ) : (
                <div className="flex h-36 items-center justify-center bg-gradient-to-br from-brand-heading via-brand-violet to-brand-primary text-white">
                  <Calendar className="h-12 w-12 opacity-85" />
                </div>
              )}

              <div className="min-w-0 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-brand-surface px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-brand-primary ring-1 ring-brand-border">
                    {event.type}
                  </span>
                  <span className="rounded-full bg-brand-magenta/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand-magenta">
                    {event.fee}
                  </span>
                </div>

                <h1 className="mt-3 break-words font-display text-2xl font-bold leading-snug text-brand-heading">
                  {event.title}
                </h1>

                <div className="mt-4 space-y-2.5 text-xs font-medium text-brand-body">
                  <div className="flex min-w-0 items-center gap-2">
                    <Calendar className="h-4 w-4 shrink-0 text-brand-primary" />
                    <span className="min-w-0 break-words">{event.date}</span>
                  </div>
                  <div className="flex min-w-0 items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-magenta" />
                    <span className="min-w-0 break-words">
                      {event.location} ({event.mode})
                    </span>
                  </div>
                </div>

                {event.pdfUrl && (
                  <a
                    href={event.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    download={event.pdfName || `${event.slug}.pdf`}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-surface px-4 py-2.5 text-xs font-semibold text-brand-heading transition-colors hover:bg-white"
                  >
                    <Download className="h-3.5 w-3.5 text-brand-primary" />
                    Download Brochure PDF
                  </a>
                )}
              </div>
            </div>

            {/* Live Section Progress Card */}
            <div className="hidden rounded-3xl border border-brand-border bg-white p-5 shadow-sm lg:block">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-brand-body/75">
                Registration Progress
              </div>
              <div className="mt-3.5 space-y-2.5 text-xs font-semibold">
                {[
                  { num: '01', label: 'Personal Details', done: personalComplete },
                  { num: '02', label: 'Academic & Professional', done: academicComplete },
                  { num: '03', label: 'Updates & Declaration', done: confirmComplete },
                ].map((s) => (
                  <div
                    key={s.num}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 ${
                      s.done
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-brand-surface/65 text-brand-body'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold">
                        {s.num}
                      </span>
                      {s.label}
                    </span>
                    {s.done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Registration Form Card */}
          <form
            onSubmit={handleSubmit}
            className="w-full min-w-0 space-y-8 rounded-3xl border border-brand-border bg-white p-5 shadow-elevated sm:p-9 lg:col-span-8"
          >
            <div className="border-b border-brand-border pb-5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-brand-magenta">
                Participant Registration Form
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-brand-heading">
                Complete your details
              </h2>
              <p className="mt-1 text-xs text-brand-body sm:text-sm">
                Fields marked with * are required to confirm your seat and issue
                verified certificates.
              </p>
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                {error}
              </div>
            )}

            {/* 01 Personal Details */}
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-brand font-mono text-[11px] font-bold text-white">
                  01
                </span>
                <h3 className="font-display text-lg font-bold text-brand-heading">
                  Personal Details
                </h3>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0 sm:col-span-2">
                  <label className="block text-xs font-bold text-brand-heading">
                    Full Name (as per ID proof) *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name exactly as on ID proof"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold text-brand-heading">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@institution.edu"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold text-brand-heading">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    title="Please enter exactly 10 digits"
                    value={mobileNumber}
                    onChange={(e) =>
                      setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    placeholder="9876543210"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold text-brand-heading">
                    Gender *
                  </label>
                  <BrandSelect
                    ariaLabel="Gender"
                    value={gender}
                    options={GENDERS}
                    onChange={setGender}
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold text-brand-heading">
                    Date of Birth *
                  </label>
                  <BrandDatePicker
                    ariaLabel="Date of Birth"
                    required
                    value={dateOfBirth}
                    onChange={setDateOfBirth}
                  />
                </div>
              </div>
            </div>

            {/* 02 Academic & Professional */}
            <div className="border-t border-brand-border pt-7">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-brand font-mono text-[11px] font-bold text-white">
                  02
                </span>
                <h3 className="font-display text-lg font-bold text-brand-heading">
                  Academic &amp; Professional Details
                </h3>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label className="block text-xs font-bold text-brand-heading">
                    Educational Qualification *
                  </label>
                  <input
                    type="text"
                    required
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="e.g., M.Tech, Ph.D., B.Tech, MBA"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold text-brand-heading">
                    Institution / College Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="Enter your college or organization"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold text-brand-heading">
                    Department / Discipline *
                  </label>
                  <BrandSelect
                    ariaLabel="Department or Discipline"
                    value={department}
                    options={DEPARTMENTS}
                    onChange={setDepartment}
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-xs font-bold text-brand-heading">
                    Designation *
                  </label>
                  <BrandSelect
                    ariaLabel="Designation"
                    value={designation}
                    options={DESIGNATIONS}
                    onChange={setDesignation}
                  />
                </div>

                <div className="min-w-0 sm:col-span-2">
                  <label className="block text-xs font-bold text-brand-heading">
                    Teaching / Professional Experience *
                  </label>
                  <input
                    type="text"
                    required
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g., 5 Years Teaching / 3 Years Industry"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* 03 Updates & Declaration */}
            <div className="border-t border-brand-border pt-7">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-brand font-mono text-[11px] font-bold text-white">
                  03
                </span>
                <h3 className="font-display text-lg font-bold text-brand-heading">
                  Updates &amp; Declaration
                </h3>
              </div>

              <div className="mt-4 min-w-0 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2 text-sm font-bold text-emerald-900">
                    <MessageCircle className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="min-w-0">WhatsApp Group &amp; Update Notice</span>
                  </div>
                  {event.whatsappGroupLink && (
                    <a
                      href={event.whatsappGroupLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                    >
                      Join WhatsApp Group
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  )}
                </div>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-emerald-950/85 [overflow-wrap:anywhere]">
                  {event.whatsappNotice ||
                    'All official schedule updates, session links, and important announcements for this event will be shared via the official WhatsApp group.'}
                </p>

                <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs font-semibold text-emerald-950 sm:text-sm">
                  <input
                    type="checkbox"
                    required
                    checked={whatsappConfirmed}
                    onChange={(e) => setWhatsappConfirmed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="min-w-0">
                    I confirm that I have read the WhatsApp update notice and
                    will join the group for official event updates. *
                  </span>
                </label>
              </div>

              <div className="mt-4 min-w-0 rounded-2xl border border-brand-border bg-brand-surface/65 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-brand-heading">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-brand-primary" />
                  <span>Declaration</span>
                </div>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-brand-body [overflow-wrap:anywhere]">
                  {event.declarationText ||
                    'I hereby declare that all the details furnished above are true and correct to the best of my knowledge, and I agree to abide by the rules and guidelines of this event.'}
                </p>

                <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs font-semibold text-brand-heading sm:text-sm">
                  <input
                    type="checkbox"
                    required
                    checked={declarationConfirmed}
                    onChange={(e) => setDeclarationConfirmed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-brand-lavender text-brand-primary focus:ring-brand-primary"
                  />
                  <span className="min-w-0">
                    I agree to the declaration stated above and confirm my
                    registration details are accurate. *
                  </span>
                </label>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-brand-border pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <span className="text-center text-xs font-medium text-brand-body/75 sm:text-left">
                {isFormComplete
                  ? 'All required fields complete — ready to submit.'
                  : 'Complete all required fields (*) to enable submission.'}
              </span>
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={onBack}
                  className="w-full rounded-xl border border-brand-border bg-brand-surface px-5 py-3 text-sm font-semibold text-brand-heading hover:bg-white sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !isFormComplete}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand px-7 py-3 text-sm font-bold text-white shadow-glow transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none sm:w-auto"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit Registration
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
