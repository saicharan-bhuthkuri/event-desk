import { useState, useMemo } from 'react';
import { Download, FileText, Search, X } from 'lucide-react';
import type { CircularItem } from '../data/platformData';

interface CircularsPageProps {
  circulars: CircularItem[];
}

const CATEGORIES = ['All', 'Announcement', 'Schedule', 'Results', 'Guidelines'] as const;

export function CircularsPage({ circulars }: CircularsPageProps) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState<CircularItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return circulars.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.refNo.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q)
      );
    });
  }, [circulars, category, query]);

  const handleDownloadText = (c: CircularItem) => {
    const content = [
      'EVENT DESK — OFFICIAL CIRCULAR',
      `Reference: ${c.refNo}`,
      `Date: ${c.date}`,
      `Category: ${c.category}`,
      '',
      c.title,
      '-'.repeat(c.title.length),
      '',
      ...c.body.map((p) => `${p}\n`),
      'Issued by Event Desk Operations Team',
      'event.desk.official@gmail.com',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${c.refNo.replace(/\//g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white pb-20">
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-surface/55 py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
              CIRCULARS &amp; NOTICE BOARD
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
              Official <span className="text-gradient">circulars &amp; notices</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base text-brand-body sm:text-lg">
              Search official announcements, schedule updates, results, and
              verification guidelines issued by Event Desk.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-4 shadow-soft md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    category === cat
                      ? 'bg-brand-heading text-white'
                      : 'bg-brand-surface text-brand-body hover:text-brand-heading'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-body/55" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title or reference ID..."
                aria-label="Search circulars"
                className="w-full rounded-xl border border-brand-border bg-brand-surface/40 py-2 pl-9 pr-3 text-sm text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-lavender/50 bg-brand-surface/45 px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-primary shadow-sm ring-1 ring-brand-border">
                <FileText className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-brand-heading">
                {circulars.length === 0
                  ? 'No circulars published yet'
                  : 'No matching circulars found'}
              </h2>
              <p className="mt-2 max-w-md text-sm text-brand-body">
                {circulars.length === 0
                  ? 'Official announcements, schedule updates, results, and guidelines published from the Admin Console will appear here live.'
                  : 'Try adjusting your search query or switching back to all categories.'}
              </p>
              {circulars.length > 0 && (query || category !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                  }}
                  className="mt-5 rounded-xl border border-brand-border bg-white px-4 py-2 text-xs font-semibold text-brand-heading shadow-sm hover:bg-brand-surface"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            filtered.map((c) => (
              <article
                key={c.id}
                className="tactile-card tactile-card-hover flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-brand-primary">
                      {c.refNo}
                    </span>
                    <span className="rounded-full bg-brand-surface px-2.5 py-0.5 font-mono text-[10px] font-semibold text-brand-magenta ring-1 ring-brand-border">
                      {c.category}
                    </span>
                    <span className="font-mono text-[11px] text-brand-body/75">
                      {c.date}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold text-brand-heading">
                    {c.title}
                  </h2>
                  <p className="mt-1 text-sm text-brand-body">{c.summary}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreview(c)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-heading hover:bg-white"
                  >
                    <FileText className="h-3.5 w-3.5 text-brand-primary" />
                    Read Notice
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadText(c)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-brand px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {/* Printable Notice Modal */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-heading/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreview(null)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl border border-brand-border bg-white p-7 shadow-elevated sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-brand-border pb-4">
              <div>
                <div className="font-mono text-xs font-semibold text-brand-primary">
                  {preview.refNo} · {preview.date}
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold text-brand-heading">
                  {preview.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                aria-label="Close notice"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-border text-brand-body hover:bg-brand-surface"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-brand-body">
              {preview.body.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-5">
              <span className="font-mono text-xs text-brand-body">
                Issued by Event Desk Operations Team
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-xl border border-brand-border bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-heading"
                >
                  Print PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadText(preview)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-brand px-4 py-2 text-xs font-semibold text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
