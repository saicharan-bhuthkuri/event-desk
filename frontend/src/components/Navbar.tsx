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

const PRIMARY_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Events', route: 'events' },
  { label: 'Features', route: 'features' },
  { label: 'Solutions', route: 'solutions' },
  { label: 'Templates', route: 'templates' },
  { label: 'Resources', route: 'resources' },
  { label: 'Live Desk', route: 'live-desk' },
];

export function Navbar({ activeRoute, user, onNavigate, onLogout }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const go = (route: PageRoute) => {
    setMobileOpen(false);
    setAccountOpen(false);
    onNavigate(route);
  };

  const isStaff = user?.role === 'admin' || user?.role === 'developer';
  const roleLabel =
    user?.role === 'developer'
      ? 'Developer'
      : user?.role === 'admin'
      ? 'Admin'
      : 'Participant';
  const userInitials = user
    ? user.name
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '';

  const linkClass = (active: boolean) =>
    `whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] transition-all duration-200 ${
      active
        ? 'bg-gradient-brand font-semibold text-white shadow-sm shadow-brand-primary/25'
        : 'font-medium text-brand-body hover:bg-brand-surface hover:text-brand-heading'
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
        {/* Brand (flex-1 so center pill is optically dead-center) */}
        <div className="flex shrink-0 items-center lg:flex-1">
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
        </div>

        {/* Truly Centered Direct Pill Nav (No Dropdown) */}
        <nav
          className="hidden items-center gap-0.5 rounded-full border border-brand-border/90 bg-white/95 p-1 shadow-[0_2px_12px_-4px_rgba(40,6,89,0.08)] lg:flex"
          aria-label="Main"
        >
          {PRIMARY_LINKS.map((item) => {
            const active =
              item.route === 'events'
                ? activeRoute === 'events' ||
                  activeRoute === 'event-detail' ||
                  activeRoute === 'event-register'
                : activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => go(item.route)}
                className={linkClass(active)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions (flex-1 justify-end for optical centering) */}
        <div className="hidden shrink-0 items-center justify-end gap-2 lg:flex lg:flex-1">
          {user ? (
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-expanded={accountOpen}
                className="group inline-flex items-center gap-2 rounded-full border border-brand-border bg-white py-1 pl-1 pr-2.5 shadow-sm transition-all hover:border-brand-lavender/60 hover:bg-brand-surface/70"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-brand text-[11px] font-bold text-white shadow-sm">
                  {userInitials}
                </div>
                <span className="max-w-[110px] truncate text-xs font-semibold text-brand-heading">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-brand-body transition-transform ${
                    accountOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-brand-border bg-white shadow-elevated">
                  <div className="border-b border-brand-border bg-brand-surface/65 px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-brand-heading">
                        {user.name}
                      </span>
                      <span className="shrink-0 rounded-full bg-brand-heading px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white">
                        {roleLabel}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-brand-body">
                      {user.email}
                    </div>
                  </div>

                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={() => go(isStaff ? 'admin' : 'dashboard')}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-brand-heading transition-colors hover:bg-brand-surface"
                    >
                      {isStaff ? (
                        <ShieldCheck className="h-4 w-4 text-brand-magenta" />
                      ) : (
                        <LayoutDashboard className="h-4 w-4 text-brand-primary" />
                      )}
                      {isStaff ? `${roleLabel} Console` : 'My Dashboard'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        onLogout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border bg-white text-brand-heading lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-x-0 bottom-0 top-[68px] z-40 bg-brand-heading/35 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="max-h-[78vh] overflow-y-auto border-b border-brand-border bg-white px-4 py-4 shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="grid grid-cols-2 gap-2">
              {(
                [
                  ['Home', 'home'],
                  ['Events', 'events'],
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
                  className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                    activeRoute === route
                      ? 'bg-gradient-brand text-white shadow-sm'
                      : 'bg-brand-surface/65 text-brand-heading hover:bg-brand-surface'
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
                    onClick={() => go(isStaff ? 'admin' : 'dashboard')}
                    className="flex-1 rounded-xl bg-brand-heading px-4 py-2.5 text-xs font-semibold text-white"
                  >
                    {isStaff ? `${roleLabel} Console` : 'Dashboard'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => go('login')}
                  className="w-full rounded-xl bg-gradient-brand px-4 py-3 text-sm font-semibold text-white shadow-glow"
                >
                  Login / Sign Up
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
