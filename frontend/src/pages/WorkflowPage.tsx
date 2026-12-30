import {
  Building2,
  Globe,
  GraduationCap,
  Presentation,
} from 'lucide-react';
import { StageRibbon } from '../components/StageRibbon';
import { CallToAction } from '../components/CallToAction';
import { USE_CASES, type UseCaseItem } from '../data/content';
import type { PageRoute } from '../routes';

interface WorkflowPageProps {
  onNavigate: (route: PageRoute) => void;
}

const USE_CASE_ICONS: Record<UseCaseItem['icon'], typeof Globe> = {
  graduationCap: GraduationCap,
  building: Building2,
  presentation: Presentation,
  globe: Globe,
};

export function WorkflowPage({ onNavigate }: WorkflowPageProps) {
  return (
    <div>
      {/* Header */}
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-surface/55 py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
              WORKFLOW
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
              From first signup to{' '}
              <span className="text-gradient">smooth wrap-up.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-body sm:text-lg">
              See how Event Desk structures every phase of an event—so your
              organizers and volunteers move in sync from setup through final
              attendance reports.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 4-Stage Deep Indigo Track */}
      <StageRibbon />

      {/* Use Cases */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-brand-border bg-brand-surface px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary">
              USE CASES
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-brand-heading sm:text-4xl">
              Designed for every kind of event team
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {USE_CASES.map((item) => {
              const Icon = USE_CASE_ICONS[item.icon];
              return (
                <div
                  key={item.id}
                  className="tactile-card tactile-card-hover flex flex-col justify-between rounded-3xl p-6"
                >
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-surface text-brand-primary ring-1 ring-brand-border">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 font-display text-base font-bold text-brand-heading">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-brand-body">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-brand-border pt-4">
                    {item.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-md bg-brand-surface px-2 py-0.5 font-mono text-[10px] font-semibold text-brand-primary"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CallToAction onGetStarted={() => onNavigate('get-started')} />
    </div>
  );
}
