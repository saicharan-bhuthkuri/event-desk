import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import type { EventItem } from '../data/platformData';
import {
  fetchAllRegistrationsApi,
  type RegistrationRecord,
} from '../lib/api';
import { BrandSelect } from './BrandSelect';

interface ParticipantsPanelProps {
  events: EventItem[];
}

const DEPARTMENTS = [
  'All Departments',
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

function csvEscape(value: string): string {
  const safe = String(value ?? '').replace(/"/g, '""');
  return `"${safe}"`;
}

function htmlEscape(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function ParticipantsPanel({ events }: ParticipantsPanelProps) {
  const [rows, setRows] = useState<RegistrationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('All Events');
  const [deptFilter, setDeptFilter] = useState<string>('All Departments');
  const [selected, setSelected] = useState<RegistrationRecord | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAllRegistrationsApi();
      setRows(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load participants.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const eventOptions = useMemo(() => {
    const names = Array.from(
      new Set([
        ...events.map((e) => e.title),
        ...rows.map((r) => r.eventTitle),
      ])
    ).filter(Boolean);
    return ['All Events', ...names];
  }, [events, rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (eventFilter !== 'All Events' && r.eventTitle !== eventFilter) {
        return false;
      }
      if (deptFilter !== 'All Departments' && r.department !== deptFilter) {
        return false;
      }
      if (!q) return true;
      return (
        r.fullName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.mobileNumber.toLowerCase().includes(q) ||
        r.institution.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.designation.toLowerCase().includes(q) ||
        r.eventTitle.toLowerCase().includes(q)
      );
    });
  }, [rows, query, eventFilter, deptFilter]);

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Event',
      'Full Name',
      'Email',
      'Mobile',
      'Gender',
      'Date of Birth',
      'Qualification',
      'Institution',
      'Department',
      'Designation',
      'Experience',
      'Status',
      'Registered At',
    ];
    const lines = [
      headers.map(csvEscape).join(','),
      ...filtered.map((r) =>
        [
          r.id,
          r.eventTitle,
          r.fullName,
          r.email,
          r.mobileNumber,
          r.gender,
          r.dateOfBirth,
          r.qualification,
          r.institution,
          r.department,
          r.designation,
          r.experience,
          r.status,
          r.createdAt,
        ]
          .map(csvEscape)
          .join(',')
      ),
    ];

    const blob = new Blob([lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `event-desk-participants-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = () => {
    const headers = [
      'ID',
      'Event',
      'Full Name',
      'Email',
      'Mobile',
      'Gender',
      'Date of Birth',
      'Qualification',
      'Institution',
      'Department',
      'Designation',
      'Experience',
      'Status',
      'Registered At',
    ];
    const tableRows = filtered
      .map(
        (r) => `<tr>${[
          r.id,
          r.eventTitle,
          r.fullName,
          r.email,
          r.mobileNumber,
          r.gender,
          r.dateOfBirth,
          r.qualification,
          r.institution,
          r.department,
          r.designation,
          r.experience,
          r.status,
          r.createdAt,
        ]
          .map((cell) => `<td>${htmlEscape(cell)}</td>`)
          .join('')}</tr>`
      )
      .join('');

    const html = `<html><head><meta charset="utf-8" /></head><body><table border="1"><thead><tr>${headers
      .map((h) => `<th style="background:#280659;color:#ffffff">${htmlEscape(h)}</th>`)
      .join('')}</tr></thead><tbody>${tableRows}</tbody></table></body></html>`;

    const blob = new Blob([html], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `event-desk-participants-${new Date().toISOString().slice(0, 10)}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header & Export Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-brand-heading">
            Participants ({filtered.length})
          </h2>
          <p className="mt-0.5 text-xs text-brand-body">
            Live registrations fetched from Turso · {rows.length} total records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-brand-surface px-3.5 py-2 text-xs font-semibold text-brand-heading hover:bg-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-brand-primary ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-heading shadow-sm hover:bg-brand-surface disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-brand-primary" />
            Export CSV
          </button>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-brand px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export Excel
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-brand-border bg-white p-4 shadow-sm md:grid-cols-12 md:items-center">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-body/55" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, mobile, college..."
            aria-label="Search participants"
            className="w-full rounded-xl border border-brand-border bg-brand-surface/40 py-2.5 pl-9 pr-3 text-xs text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>
        <div className="md:col-span-4 [&>div]:mt-0">
          <BrandSelect
            ariaLabel="Filter by event"
            value={eventFilter}
            options={eventOptions}
            onChange={setEventFilter}
          />
        </div>
        <div className="md:col-span-3 [&>div]:mt-0">
          <BrandSelect
            ariaLabel="Filter by department"
            value={deptFilter}
            options={DEPARTMENTS}
            onChange={setDeptFilter}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Participants Table */}
      <div className="overflow-hidden rounded-3xl border border-brand-border bg-white shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-sm text-brand-body">
            <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
            <span className="mt-3 font-medium">Loading participants from Turso...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-surface text-brand-primary ring-1 ring-brand-border">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-brand-heading">
              {rows.length === 0
                ? 'No registrations yet'
                : 'No participants match your filters'}
            </h3>
            <p className="mt-1.5 max-w-md text-xs text-brand-body sm:text-sm">
              {rows.length === 0
                ? 'Once attendees submit an event registration form, their details will appear here automatically.'
                : 'Try adjusting your search query, event filter, or department filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead className="bg-brand-surface/75 text-[11px] font-bold uppercase tracking-wider text-brand-body">
                <tr>
                  <th className="px-5 py-3.5">Participant</th>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Institution &amp; Dept</th>
                  <th className="px-5 py-3.5">Designation</th>
                  <th className="px-5 py-3.5">Mobile</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-brand-surface/35">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-brand-heading">
                        {r.fullName || 'Unnamed'}
                      </div>
                      <div className="text-xs text-brand-body">{r.email}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-brand-surface px-2.5 py-1 text-xs font-semibold text-brand-primary ring-1 ring-brand-border">
                        {r.eventTitle}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="max-w-[200px] truncate text-xs font-semibold text-brand-heading">
                        {r.institution || '—'}
                      </div>
                      <div className="font-mono text-[11px] text-brand-body">
                        {r.department || '—'}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-brand-body">
                      <div>{r.designation || '—'}</div>
                      <div className="text-[11px] text-brand-body/75">
                        {r.experience || ''}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-brand-heading">
                      {r.mobileNumber || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(r)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-surface"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Full Registration Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-heading/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-brand-border bg-white p-6 shadow-elevated sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-brand-border pb-4">
              <div>
                <span className="rounded-full bg-brand-surface px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-brand-primary">
                  {selected.eventTitle}
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold text-brand-heading">
                  {selected.fullName}
                </h3>
                <p className="text-xs text-brand-body">{selected.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-border text-brand-body hover:bg-brand-surface"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                ['Mobile Number', selected.mobileNumber],
                ['Gender', selected.gender],
                ['Date of Birth', selected.dateOfBirth],
                ['Qualification', selected.qualification],
                ['Institution / College', selected.institution],
                ['Department / Discipline', selected.department],
                ['Designation', selected.designation],
                ['Experience', selected.experience],
                ['Registration Status', selected.status],
                ['Registered At', selected.createdAt],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-xl border border-brand-border bg-brand-surface/45 px-4 py-3"
                >
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-body/70">
                    {label}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-brand-heading">
                    {val || '—'}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5 border-t border-brand-border pt-4 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                WhatsApp Notice Confirmed
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Declaration Confirmed
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
