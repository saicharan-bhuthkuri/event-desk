import { useState, useEffect, useRef } from 'react';
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { DemoUser } from '../data/platformData';
import type { PageRoute } from '../routes';

interface NavbarProps {
  activeRoute: PageRoute;
  user: DemoUser | null;
  onNavigate: (route: PageRoute) => void;
  onLogout: () => void;
}

const PLATFORM_DROPDOWN: { label: string; route: PageRoute; desc: string }[] = [
  { label: 'Features', route: 'features', desc: 'Registration, scheduling & check-ins' },
  { label: 'Solutions', route: 'solutions', desc: 'Setups for campus, summits & hybrid' },
  { label: 'Templates', route: 'templates', desc: 'Ready-to-run event desk blueprints' },
];

export function Navbar({ activeRoute, user, onNavigate, onLogout }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const go = (route: PageRoute) => {
    setMobileOpen(false);
    setDropdownOpen(false);
    onNavigate(route);
  };

  const isPlatformActive =
    activeRoute === 'features' ||
    activeRoute === 'solutions' ||
    activeRoute === 'templates';

  const linkClass = (active: boolean) =>
    `whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium transition-all ${
      active
        ? 'bg-brand-heading text-white shadow-sm'
        : 'text-brand-body hover:bg-brand-surface hover:text-brand-heading'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-brand-border bg-white/95 shadow-soft backdrop-blur-xl'
          : 'border-b border-brand-border/60 bg-white/80 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => go('home')}
          className="group flex shrink-0 items-center gap-2.5 focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-brand-border transition-transform duration-200 group-hover:scale-105">
            <img
              src="/event-desk-mark.png"
              alt="Event Desk logo"
              className="h-full w-full object-contain"
            />
          </div>
          <span className="font-display text-[17px] font-bold tracking-tight text-brand-heading">
            Event <span className="text-gradient">Desk</span>
          </span>
        </button>

        {/* Desktop Pill Nav */}
        <nav
          className="hidden items-center gap-0.5 rounded-full border border-brand-border bg-white px-1.5 py-1 shadow-sm xl:flex"
          aria-label="Main"
        >
          <button
            type="button"
            onClick={() => go('home')}
            className={linkClass(activeRoute === 'home')}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => go('events')}
            className={linkClass(
              activeRoute === 'events' || activeRoute === 'event-detail'
            )}
          >
            Events &amp; Hackathons
          </button>
          <button
            type="button"
            onClick={() => go('circulars')}
            className={linkClass(activeRoute === 'circulars')}
          >
            Circulars
          </button>
          <button
            type="button"
            onClick={() => go('verify')}
            className={linkClass(activeRoute === 'verify')}
          >
            Verify
          </button>

          {/* Platform Dropdown */}
          <div className="relative" ref={dropRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium transition-all ${
                isPlatformActive
                  ? 'bg-brand-heading text-white shadow-sm'
                  : 'text-brand-body hover:bg-brand-surface hover:text-brand-heading'
              }`}
              aria-expanded={dropdownOpen}
            >
              Platform
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 top-full mt-2 w-64 rounded-2xl border border-brand-border bg-white p-2 shadow-elevated">
                {PLATFORM_DROPDOWN.map((item) => (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => go(item.route)}
                    className={`w-full rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                      activeRoute === item.route
                        ? 'bg-brand-surface text-brand-primary'
                        : 'hover:bg-brand-surface/75'
                    }`}
                  >
                    <div className="text-xs font-bold text-brand-heading">
                      {item.label}
                    </div>
                    <div className="mt-0.5 text-[11px] text-brand-body">
                      {item.desc}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => go('resources')}
            className={linkClass(activeRoute === 'resources')}
          >
            Resources
          </button>
          <button
            type="button"
            onClick={() => go('live-desk')}
            className={linkClass(activeRoute === 'live-desk')}
          >
            Live Desk
          </button>
        </nav>

        {/* Right Actions */}
        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => go(user.role === 'admin' ? 'admin' : 'dashboard')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-heading px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-violet"
              >
                {user.role === 'admin' ? (
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-magenta" />
                ) : (
                  <LayoutDashboard className="h-3.5 w-3.5 text-brand-lavender" />
                )}
                {user.role === 'admin' ? 'Admin' : 'Dashboard'}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 rounded-xl border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-body hover:bg-brand-surface hover:text-brand-heading"
              >
                <LogOut className="h-3.5 w-3.5" />
                Exit
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => go('login')}
              className="rounded-xl bg-gradient-brand px-5 py-2 text-sm font-semibold text-white shadow-glow transition-all hover:-translate-y-0.5 hover:opacity-95"
            >
              Login
            </button>
          )}
        </div>

        {/* Mobile / Tablet Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border bg-white text-brand-heading xl:hidden"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="max-h-[80vh] overflow-y-auto border-t border-brand-border bg-white px-4 py-4 shadow-elevated xl:hidden">
          <nav className="grid grid-cols-2 gap-1.5">
            {(
              [
                ['Home', 'home'],
                ['Events & Hackathons', 'events'],
                ['Circulars', 'circulars'],
                ['Verify', 'verify'],
                ['Features', 'features'],
                ['Solutions', 'solutions'],
                ['Templates', 'templates'],
                ['Resources', 'resources'],
                ['Live Desk', 'live-desk'],
                ['Workflow', 'workflow'],
                ['Gallery', 'gallery'],
                ['Partners', 'partners'],
                ['About', 'about'],
                ['FAQ', 'faq'],
                ['Contact', 'contact'],
              ] as [string, PageRoute][]
            ).map(([label, route]) => (
              <button
                key={route}
                type="button"
                onClick={() => go(route)}
                className={`rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                  activeRoute === route
                    ? 'bg-brand-heading text-white'
                    : 'bg-brand-surface/60 text-brand-heading hover:bg-brand-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="mt-4 flex gap-2 border-t border-brand-border pt-4">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => go(user.role === 'admin' ? 'admin' : 'dashboard')}
                  className="flex-1 rounded-xl bg-brand-heading px-4 py-2.5 text-xs font-semibold text-white"
                >
                  {user.role === 'admin' ? 'Admin Panel' : 'Dashboard'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="rounded-xl border border-brand-border px-4 py-2.5 text-xs font-semibold text-brand-heading"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => go('login')}
                className="w-full rounded-xl bg-gradient-brand px-4 py-2.5 text-sm font-semibold text-white shadow-glow"
              >
                Login / Sign Up
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
