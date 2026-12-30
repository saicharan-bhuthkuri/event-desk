import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

interface BrandDatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  required?: boolean;
  ariaLabel?: string;
  placeholder?: string;
  maxYear?: number;
  minYear?: number;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function toIso(year: number, monthIndex: number, day: number) {
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

function formatDisplay(iso: string) {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

export function BrandDatePicker({
  value,
  onChange,
  required,
  ariaLabel = 'Date',
  placeholder = 'dd-mm-yyyy',
  maxYear,
  minYear = 1940,
}: BrandDatePickerProps) {
  const today = useMemo(() => new Date(), []);
  const resolvedMaxYear = maxYear ?? today.getFullYear();

  const parseValue = (iso: string) => {
    const parts = iso.split('-').map(Number);
    if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
      return { year: parts[0], month: parts[1] - 1, day: parts[2] };
    }
    return null;
  };

  const parsed = parseValue(value);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(parsed?.year ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? today.getMonth());
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = resolvedMaxYear; y >= minYear; y--) {
      list.push(y);
    }
    return list;
  }, [resolvedMaxYear, minYear]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: { year: number; month: number; day: number; inMonth: boolean }[] = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      const m = viewMonth === 0 ? 11 : viewMonth - 1;
      const y = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({ year: y, month: m, day: daysInPrevMonth - i, inMonth: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ year: viewYear, month: viewMonth, day: d, inMonth: true });
    }

    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      const m = viewMonth === 11 ? 0 : viewMonth + 1;
      const y = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({ year: y, month: m, day: d, inMonth: false });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      if (viewYear > minYear) {
        setViewYear((y) => y - 1);
        setViewMonth(11);
      }
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      if (viewYear < resolvedMaxYear) {
        setViewYear((y) => y + 1);
        setViewMonth(0);
      }
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (year: number, month: number, day: number) => {
    onChange(toIso(year, month, day));
    setViewYear(year);
    setViewMonth(month);
    setOpen(false);
  };

  const handleToday = () => {
    const y = today.getFullYear();
    const m = today.getMonth();
    const d = today.getDate();
    onChange(toIso(y, m, d));
    setViewYear(y);
    setViewMonth(m);
    setOpen(false);
  };

  const todayIso = toIso(today.getFullYear(), today.getMonth(), today.getDate());

  return (
    <div className="relative mt-1.5 min-w-0" ref={ref}>
      {/* Hidden native input for HTML required form validation */}
      <input
        type="text"
        tabIndex={-1}
        aria-hidden="true"
        required={required}
        value={value}
        onChange={() => {}}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
      />

      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left text-sm transition-all ${
          open
            ? 'border-brand-primary bg-white ring-2 ring-brand-lavender/20'
            : 'border-brand-border bg-brand-surface/35 hover:border-brand-lavender/60 hover:bg-white'
        }`}
      >
        <span
          className={`truncate ${
            value ? 'font-medium text-brand-heading' : 'text-brand-body/50'
          }`}
        >
          {value ? formatDisplay(value) : placeholder}
        </span>
        <Calendar
          className={`h-4 w-4 shrink-0 transition-colors ${
            open ? 'text-brand-magenta' : 'text-brand-primary'
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 w-full min-w-[272px] max-w-[320px] rounded-2xl border border-brand-border bg-white p-3.5 shadow-elevated sm:right-auto sm:w-[304px]">
          {/* Month & Year Controls */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <select
                aria-label="Select month"
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="min-w-0 flex-1 rounded-lg border border-brand-border bg-brand-surface/60 py-1.5 pl-2.5 text-xs font-bold text-brand-heading focus:border-brand-primary focus:outline-none"
              >
                {MONTHS.map((m, idx) => (
                  <option key={m} value={idx}>
                    {m.slice(0, 3)}
                  </option>
                ))}
              </select>

              <select
                aria-label="Select year"
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="w-[78px] shrink-0 rounded-lg border border-brand-border bg-brand-surface/60 py-1.5 pl-2 text-xs font-bold text-brand-heading focus:border-brand-primary focus:outline-none"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={goPrevMonth}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-heading transition-colors hover:border-brand-lavender hover:bg-brand-surface hover:text-brand-primary"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={goNextMonth}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-heading transition-colors hover:border-brand-lavender hover:bg-brand-surface hover:text-brand-primary"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="mt-3 grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-brand-body/65"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day Grid */}
          <div className="mt-1 grid grid-cols-7 gap-1">
            {calendarCells.map((cell) => {
              const cellIso = toIso(cell.year, cell.month, cell.day);
              const isSelected = cellIso === value;
              const isToday = cellIso === todayIso;

              return (
                <button
                  key={cellIso}
                  type="button"
                  onClick={() => handleSelectDay(cell.year, cell.month, cell.day)}
                  className={`flex h-9 w-full items-center justify-center rounded-xl text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-gradient-brand font-bold text-white shadow-sm'
                      : isToday
                        ? 'bg-brand-surface font-bold text-brand-primary ring-1 ring-brand-primary/40 hover:bg-brand-lavender/20'
                        : cell.inMonth
                          ? 'text-brand-heading hover:bg-brand-surface hover:text-brand-primary'
                          : 'text-brand-body/35 hover:bg-brand-surface/60 hover:text-brand-body/70'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Footer Actions */}
          <div className="mt-3 flex items-center justify-between border-t border-brand-border pt-2.5">
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              className="rounded-lg px-2.5 py-1 text-xs font-semibold text-brand-body transition-colors hover:bg-brand-surface hover:text-brand-magenta"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="rounded-lg bg-brand-surface px-3 py-1 text-xs font-bold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
