import { useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Copy, Mail, Send } from 'lucide-react';
import { CONTACT_EMAIL } from '../data/content';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [format, setFormat] = useState('On-Site Event');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="bg-brand-surface/45 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Info */}
          <div className="lg:col-span-5">
            <span className="inline-flex rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
              CONTACT
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading">
              Talk to <span className="text-gradient">Event Desk</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-brand-body">
              Have a question about setting up your registration desk, running
              hybrid check-ins, or coordinating your next event? Send us a note
              and our team will get back to you.
            </p>

            <div className="mt-8 rounded-3xl border border-brand-border bg-white p-6 shadow-soft">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-body/75">
                Official Email
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex items-center gap-2 text-sm font-bold text-brand-primary hover:text-brand-magenta"
                >
                  <Mail className="h-4 w-4" />
                  {CONTACT_EMAIL}
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-lg bg-brand-surface px-3 py-1.5 text-xs font-semibold text-brand-heading hover:bg-brand-border/60"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-brand-primary" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-brand-border bg-white p-7 shadow-elevated sm:p-9">
              {sent ? (
                <div className="py-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-bold text-brand-heading">
                    Message sent!
                  </h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-brand-body">
                    Thanks, <strong>{name || 'there'}</strong>. We&apos;ll reply
                    to <strong>{email}</strong> shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="mt-6 rounded-xl border border-brand-border bg-brand-surface px-5 py-2.5 text-sm font-semibold text-brand-heading"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="c-name"
                        className="block text-xs font-bold text-brand-heading"
                      >
                        Full Name
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="c-email"
                        className="block text-xs font-bold text-brand-heading"
                      >
                        Email Address
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="c-format"
                      className="block text-xs font-bold text-brand-heading"
                    >
                      Event Format
                    </label>
                    <select
                      id="c-format"
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                    >
                      <option>On-Site Event</option>
                      <option>Online Event</option>
                      <option>Hybrid Event</option>
                      <option>College / Campus Event</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="c-msg"
                      className="block text-xs font-bold text-brand-heading"
                    >
                      Message
                    </label>
                    <textarea
                      id="c-msg"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your event, estimated guests, or desk needs..."
                      className="mt-1.5 w-full resize-none rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition-opacity hover:opacity-95"
                  >
                    <Send className="h-4 w-4" />
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
