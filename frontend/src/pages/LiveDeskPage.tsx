import { useState, useMemo } from 'react';
import {
  Calendar,
  Check,
  CheckSquare,
  LayoutGrid,
  ListChecks,
  Plus,
  Search,
  Square,
  UserCheck,
} from 'lucide-react';
import {
  INITIAL_ATTENDEES,
  RUN_SHEET_ITEMS,
  SCHEDULE_SESSIONS,
  type AttendeeRecord,
} from '../data/content';

type ViewKey = 'overview' | 'checkin' | 'schedule' | 'runsheet';

const SIDEBAR_ITEMS: { key: ViewKey; label: string; icon: typeof LayoutGrid }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutGrid },
  { key: 'checkin', label: 'Check-In Desk', icon: UserCheck },
  { key: 'schedule', label: 'Schedule', icon: Calendar },
  { key: 'runsheet', label: 'Run Sheet', icon: ListChecks },
];

export function LiveDeskPage() {
  const [view, setView] = useState<ViewKey>('overview');
  const [attendees, setAttendees] = useState<AttendeeRecord[]>(INITIAL_ATTENDEES);
  const [query, setQuery] = useState('');
  const [tasks, setTasks] = useState(RUN_SHEET_ITEMS);
  const [newTask, setNewTask] = useState('');

  const checkedInCount = useMemo(
    () => attendees.filter((a) => a.status === 'Checked In').length,
    [attendees]
  );

  const doneCount = useMemo(() => tasks.filter((t) => t.done).length, [tasks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return attendees;
    return attendees.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.ticket.toLowerCase().includes(q) ||
        a.desk.toLowerCase().includes(q)
    );
  }, [attendees, query]);

  const toggleCheckIn = (id: string) => {
    setAttendees((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const nextIn = a.status !== 'Checked In';
        return {
          ...a,
          status: nextIn ? 'Checked In' : 'Confirmed',
          time: nextIn ? 'Just now' : 'Pending',
        };
      })
    );
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newTask.trim();
    if (!label) return;
    setTasks((prev) => [
      ...prev,
      { id: `r-${Date.now()}`, label, owner: 'Ops Team', done: false },
    ]);
    setNewTask('');
  };

  return (
    <section className="min-h-[80vh] bg-brand-surface/50 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
              <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-emerald-500" />
              INTERACTIVE DEMO
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-brand-heading sm:text-4xl">
              Live Desk Console
            </h1>
            <p className="mt-2 text-sm text-brand-body sm:text-base">
              Test attendee check-ins, browse sessions, and add run-sheet tasks
              right inside your browser.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-semibold text-emerald-700">
            Sample Event · Annual Workshop Day
          </span>
        </div>

        {/* Full Workspace App Frame */}
        <div className="overflow-hidden rounded-3xl border border-brand-border bg-white shadow-elevated">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-border bg-brand-surface/65 px-5 py-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-border" />
                <span className="h-2.5 w-2.5 rounded-full bg-brand-border" />
                <span className="h-2.5 w-2.5 rounded-full bg-brand-border" />
              </div>
              <div className="h-4 w-px bg-brand-border" />
              <div className="flex items-center gap-2">
                <img
                  src="/event-desk-mark.png"
                  alt=""
                  className="h-4 w-4 object-contain"
                />
                <span className="font-display text-xs font-bold text-brand-heading">
                  Event Desk Workspace
                </span>
              </div>
            </div>
            <span className="font-mono text-[11px] font-medium text-brand-body">
              {checkedInCount}/{attendees.length} Checked In · {doneCount}/{tasks.length} Tasks Done
            </span>
          </div>

          <div className="grid min-h-[500px] md:grid-cols-12">
            {/* Sidebar */}
            <aside className="border-b border-brand-border bg-brand-surface/35 p-4 md:col-span-3 md:border-b-0 md:border-r lg:col-span-2">
              <div className="flex gap-1.5 overflow-x-auto md:flex-col">
                {SIDEBAR_ITEMS.map(({ key, label, icon: Icon }) => {
                  const active = view === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setView(key)}
                      className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all md:w-full ${
                        active
                          ? 'bg-white text-brand-heading shadow-sm ring-1 ring-brand-border'
                          : 'text-brand-body hover:bg-white/70 hover:text-brand-heading'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          active ? 'text-brand-primary' : 'text-brand-body/65'
                        }`}
                      />
                      {label}
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Main Panel */}
            <div className="min-w-0 p-5 sm:p-6 md:col-span-9 lg:col-span-10">
              {/* KPI Strip */}
              <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-brand-body">
                      Checked In
                    </span>
                    <UserCheck className="h-4 w-4 text-brand-primary" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-brand-heading">
                    {checkedInCount}{' '}
                    <span className="text-sm font-normal text-brand-body">
                      / {attendees.length}
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-brand-surface">
                    <div
                      className="h-full rounded-full bg-gradient-brand transition-all duration-300"
                      style={{
                        width: `${Math.round((checkedInCount / attendees.length) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-brand-body">
                      Scheduled Sessions
                    </span>
                    <Calendar className="h-4 w-4 text-brand-magenta" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-brand-heading">
                    {SCHEDULE_SESSIONS.length}
                  </div>
                  <div className="mt-2 text-xs text-brand-body">
                    On-site &amp; online synced
                  </div>
                </div>

                <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-brand-body">
                      Run Sheet Progress
                    </span>
                    <ListChecks className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-brand-heading">
                    {doneCount}{' '}
                    <span className="text-sm font-normal text-brand-body">
                      / {tasks.length}
                    </span>
                  </div>
                  <div className="mt-2 text-xs font-medium text-emerald-700">
                    Click any task to toggle
                  </div>
                </div>
              </div>

              {(view === 'overview' || view === 'checkin') && (
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-lg font-bold text-brand-heading">
                      Attendee Directory
                    </h2>
                    <div className="relative w-full sm:w-64">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-body/55" />
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search name, email, desk..."
                        aria-label="Search attendees"
                        className="w-full rounded-xl border border-brand-border bg-brand-surface/40 py-2 pl-9 pr-3 text-sm text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-brand-border">
                    <table className="w-full min-w-[580px] border-collapse text-left text-sm">
                      <thead className="bg-brand-surface/70 text-[11px] font-bold uppercase tracking-wider text-brand-body">
                        <tr>
                          <th className="px-4 py-3">Participant</th>
                          <th className="px-4 py-3">Pass</th>
                          <th className="px-4 py-3">Assigned Desk</th>
                          <th className="px-4 py-3">Arrival</th>
                          <th className="px-4 py-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-border/80 bg-white">
                        {filtered.length === 0 ? (
                          <tr>
                            <td
                              colSpan={5}
                              className="px-4 py-10 text-center text-sm text-brand-body"
                            >
                              No participants match &ldquo;{query}&rdquo;.
                            </td>
                          </tr>
                        ) : (
                          filtered.map((p) => {
                            const isIn = p.status === 'Checked In';
                            return (
                              <tr key={p.id} className="hover:bg-brand-surface/35">
                                <td className="px-4 py-3.5">
                                  <div className="font-semibold text-brand-heading">
                                    {p.name}
                                  </div>
                                  <div className="text-xs text-brand-body">
                                    {p.email}
                                  </div>
                                </td>
                                <td className="px-4 py-3.5">
                                  <span className="rounded-md bg-brand-surface px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand-primary">
                                    {p.ticket}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 text-brand-body">
                                  {p.desk}
                                </td>
                                <td className="px-4 py-3.5 font-mono text-xs text-brand-body">
                                  {p.time}
                                </td>
                                <td className="px-4 py-3.5 text-right">
                                  <button
                                    type="button"
                                    onClick={() => toggleCheckIn(p.id)}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                                      isIn
                                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100'
                                        : 'bg-gradient-brand text-white shadow-sm hover:opacity-90'
                                    }`}
                                  >
                                    {isIn && <Check className="h-3.5 w-3.5" />}
                                    {isIn ? 'Checked In' : 'Check In'}
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {view === 'schedule' && (
                <div>
                  <h2 className="mb-4 font-display text-lg font-bold text-brand-heading">
                    Live Room Schedule
                  </h2>
                  <div className="space-y-3">
                    {SCHEDULE_SESSIONS.map((s) => (
                      <div
                        key={s.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-border bg-white p-5 shadow-sm"
                      >
                        <div>
                          <div className="font-mono text-xs font-semibold text-brand-primary">
                            {s.time} · {s.location}
                          </div>
                          <h3 className="mt-1 font-display text-base font-bold text-brand-heading">
                            {s.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-brand-body">
                            Host: {s.host}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                            s.status === 'In Progress'
                              ? 'bg-brand-magenta/10 text-brand-magenta'
                              : s.status === 'Up Next'
                              ? 'bg-brand-lavender/15 text-brand-primary'
                              : 'bg-brand-surface text-brand-body'
                          }`}
                        >
                          {s.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {view === 'runsheet' && (
                <div>
                  <h2 className="mb-4 font-display text-lg font-bold text-brand-heading">
                    Shared Desk Run Sheet
                  </h2>

                  <form onSubmit={handleAddTask} className="mb-4 flex gap-2.5">
                    <input
                      type="text"
                      value={newTask}
                      onChange={(e) => setNewTask(e.target.value)}
                      placeholder="Add a new event-day task..."
                      aria-label="New run sheet task"
                      className="flex-1 rounded-xl border border-brand-border bg-brand-surface/40 px-4 py-2.5 text-sm text-brand-heading placeholder:text-brand-body/55 focus:border-brand-primary focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95"
                    >
                      <Plus className="h-4 w-4" />
                      Add
                    </button>
                  </form>

                  <div className="space-y-2.5">
                    {tasks.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTask(t.id)}
                        className="flex w-full items-center justify-between gap-4 rounded-2xl border border-brand-border bg-white px-4 py-3.5 text-left transition-colors hover:bg-brand-surface/45"
                      >
                        <div className="flex items-center gap-3">
                          {t.done ? (
                            <CheckSquare className="h-5 w-5 shrink-0 text-brand-primary" />
                          ) : (
                            <Square className="h-5 w-5 shrink-0 text-brand-body/45" />
                          )}
                          <span
                            className={`text-sm font-medium ${
                              t.done
                                ? 'text-brand-body line-through'
                                : 'text-brand-heading'
                            }`}
                          >
                            {t.label}
                          </span>
                        </div>
                        <span className="shrink-0 rounded-md bg-brand-surface px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand-primary">
                          {t.owner}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
