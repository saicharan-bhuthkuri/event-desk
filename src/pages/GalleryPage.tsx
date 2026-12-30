import { Award, Sparkles } from 'lucide-react';
import { GALLERY_HIGHLIGHTS } from '../data/platformData';
import { CallToAction } from '../components/CallToAction';
import type { PageRoute } from '../routes';

interface GalleryPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function GalleryPage({ onNavigate }: GalleryPageProps) {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-surface/55 py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-white px-3.5 py-1 font-mono text-xs font-medium uppercase tracking-wider text-brand-primary shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-brand-magenta" />
            GALLERY &amp; SHOWCASE
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-brand-heading sm:text-5xl">
            Highlights from our{' '}
            <span className="text-gradient">events &amp; programs</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-brand-body sm:text-lg">
            Moments, milestones, and standout moments across hackathons,
            workshops, and fellowship cohorts run on Event Desk.
          </p>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {GALLERY_HIGHLIGHTS.map((item) => (
              <div
                key={item.id}
                className="tactile-card tactile-card-hover overflow-hidden rounded-3xl"
              >
                <div
                  className={`relative flex h-44 items-end bg-gradient-to-br p-5 text-white ${item.tone}`}
                >
                  <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                    <Award className="h-4 w-4 text-white" />
                  </div>
                  <span className="rounded-full bg-white/20 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm">
                    {item.tag}
                  </span>
                </div>
                <div className="p-6">
                  <h2 className="font-display text-lg font-bold text-brand-heading">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-brand-body">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CallToAction onGetStarted={() => onNavigate('get-started')} />
    </div>
  );
}
