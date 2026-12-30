import { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown } from 'lucide-react';

interface BrandSelectProps<T extends string> {
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  ariaLabel?: string;
}

export function BrandSelect<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: BrandSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <div className="relative mt-1.5 min-w-0" ref={ref}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium text-brand-heading transition-all ${
          open
            ? 'border-brand-primary bg-white ring-2 ring-brand-lavender/25'
            : 'border-brand-border bg-brand-surface/40 hover:border-brand-lavender/60 hover:bg-white'
        }`}
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-brand-primary transition-transform duration-150 ${
            open ? 'rotate-180 text-brand-magenta' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-2xl border border-brand-border bg-white p-1.5 shadow-elevated">
          {options.map((opt) => {
            const selected = opt === value;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                  selected
                    ? 'bg-gradient-brand font-semibold text-white'
                    : 'font-medium text-brand-heading hover:bg-brand-surface hover:text-brand-primary'
                }`}
              >
                <span>{opt}</span>
                {selected && <Check className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
