import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  QrCode,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { VerifiedCredential } from '../data/platformData';
import { verifyCredentialApi } from '../lib/api';

interface VerifyPageProps {
  credentials: VerifiedCredential[];
}

export function VerifyPage({ credentials }: VerifyPageProps) {
  const [inputId, setInputId] = useState('');
  const [searchedId, setSearchedId] = useState<string | null>(null);
  const [result, setResult] = useState<VerifiedCredential | null>(null);
  const [loading, setLoading] = useState(false);

  const runVerify = async (rawId: string) => {
    const clean = rawId.trim();
    if (!clean) return;
    setSearchedId(clean);
    setLoading(true);
    try {
      const apiMatch = await verifyCredentialApi(clean);
      if (apiMatch) {
        setResult(apiMatch);
      } else {
        const local =
          credentials.find((c) => c.id.toLowerCase() === clean.toLowerCase()) ??
          null;
        setResult(local);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runVerify(inputId);
  };

  const quickTry = (id: string) => {
    setInputId(id);
    void runVerify(id);
  };

  return (
    <div className="min-h-[76vh] bg-brand-surface/45 py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            PUBLIC VERIFICATION
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
            Verify a <span className="text-gradient">Certificate or Offer Letter</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-brand-body">
            Employers, colleges, and participants can enter any Event Desk
            credential ID below to confirm its authenticity live against Turso.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 rounded-3xl border border-brand-border bg-white p-4 shadow-elevated sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-body/55" />
            <input
              type="text"
              value={inputId}
              onChange={(e) => setInputId(e.target.value)}
              placeholder="Enter ID (e.g. ED-CERT-2026-1042)"
              aria-label="Credential verification ID"
              className="w-full rounded-2xl border border-brand-border bg-brand-surface/45 py-3 pl-11 pr-4 font-mono text-sm text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-brand px-7 py-3 text-sm font-bold text-white shadow-glow hover:opacity-95 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <QrCode className="h-4 w-4" />
            )}
            Verify ID
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-brand-body">Try sample ID:</span>
          {credentials.slice(0, 3).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => quickTry(c.id)}
              className="rounded-lg border border-brand-border bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-brand-primary hover:border-brand-primary"
            >
              {c.id}
            </button>
          ))}
        </div>

        {searchedId && !loading && (
          <div className="mx-auto mt-10 max-w-2xl">
            {result ? (
              <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-elevated">
                <div className="flex items-center justify-between bg-emerald-600 px-6 py-4 text-white">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="font-display text-base font-bold">
                      Verified Authentic {result.kind}
                    </span>
                  </div>
                  <span className="rounded-full bg-white/20 px-3 py-0.5 font-mono text-[11px] font-semibold uppercase">
                    {result.status}
                  </span>
                </div>

                <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-7">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-brand-body/70">
                      Credential ID
                    </div>
                    <div className="mt-1 font-mono text-sm font-bold text-brand-primary">
                      {result.id}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-brand-body/70">
                      Issued Date
                    </div>
                    <div className="mt-1 text-sm font-semibold text-brand-heading">
                      {result.issuedDate}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-brand-body/70">
                      Recipient Name
                    </div>
                    <div className="mt-1 font-display text-lg font-bold text-brand-heading">
                      {result.holderName}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-brand-body/70">
                      Program / Role
                    </div>
                    <div className="mt-1 text-sm font-semibold text-brand-heading">
                      {result.program}
                    </div>
                    <div className="text-xs text-brand-body">
                      {result.roleOrAward}
                    </div>
                  </div>
                  <div className="border-t border-brand-border pt-4 text-xs text-brand-body sm:col-span-2">
                    Issued by{' '}
                    <strong className="text-brand-heading">{result.issuer}</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-900">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <h2 className="font-display text-base font-bold">
                    No matching record found
                  </h2>
                  <p className="mt-1 text-sm text-rose-800/85">
                    We could not locate a certificate or offer letter with ID{' '}
                    <strong className="font-mono">{searchedId}</strong>.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
