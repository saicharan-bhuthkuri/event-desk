import { useState, type FormEvent } from 'react';
import { ArrowRight, Loader2, ShieldCheck, User } from 'lucide-react';
import type { DemoUser } from '../data/platformData';
import {
  loginApi,
  registerApi,
  setStoredToken,
  toDemoUser,
} from '../lib/api';

interface LoginPageProps {
  onLogin: (user: DemoUser) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await loginApi(email.trim(), password)
          : await registerApi(name.trim(), email.trim(), password);
      setStoredToken(res.token);
      onLogin(toDemoUser(res.user));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Make sure the backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative flex min-h-[78vh] items-center bg-brand-surface/50 py-14 sm:py-20">
      <div
        aria-hidden="true"
        className="bg-dot-editorial pointer-events-none absolute inset-0 -z-10"
      />

      <div className="mx-auto w-full max-w-md px-4">
        <div className="overflow-hidden rounded-3xl border border-brand-border bg-white p-7 shadow-elevated sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-surface p-1.5 ring-1 ring-brand-border">
              <img
                src="/event-desk-mark.png"
                alt="Event Desk"
                className="h-full w-full object-contain"
              />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-brand-heading">
              {mode === 'login' ? 'Sign in to Event Desk' : 'Create your account'}
            </h1>
            <p className="mt-1 text-xs text-brand-body">
              Connected securely to your Event Desk database.
            </p>
          </div>

          {/* Login / Sign Up Switch */}
          <div className="mt-6 grid grid-cols-2 rounded-xl bg-brand-surface p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
                mode === 'login'
                  ? 'bg-white text-brand-heading shadow-sm'
                  : 'text-brand-body'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition-all ${
                mode === 'signup'
                  ? 'bg-white text-brand-heading shadow-sm'
                  : 'text-brand-body'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Sign Up
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-bold text-brand-heading"
                >
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-3.5 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-bold text-brand-heading"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-3.5 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-pass"
                className="block text-xs font-bold text-brand-heading"
              >
                Password
              </label>
              <input
                id="auth-pass"
                type="password"
                required
                minLength={mode === 'signup' ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'Minimum 8 characters' : '••••••••'}
                className="mt-1 w-full rounded-xl border border-brand-border bg-brand-surface/40 px-3.5 py-2.5 text-sm text-brand-heading focus:border-brand-primary focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand px-5 py-3 text-sm font-semibold text-white shadow-glow transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-[11px] text-brand-body">
            New accounts are created as Participant. Admin &amp; Developer
            roles are verified directly against Turso.
          </p>
        </div>
      </div>
    </section>
  );
}
