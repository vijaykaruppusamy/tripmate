import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Compass, Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';

export function LoginRegisterPage({ defaultMode = 'login' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { saveSession } = useAuth();

  const [mode, setMode] = useState(
    location.pathname === '/register' ? 'register' : defaultMode
  );
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    preferredLanguage: 'en-IN',
  });

  const redirectTo = location.state?.from || '/';

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (serverError) setServerError('');
  }

  function validateClient() {
    const errs = {};
    if (mode === 'register' && form.name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }
    if (mode === 'login') {
      if (!form.password) errs.password = 'Password is required';
    } else {
      if (form.password.length < 8) {
        errs.password = 'Password must be at least 8 characters';
      } else if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
        errs.password = 'Include at least one letter and one number';
      }
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateClient()) return;

    setSubmitting(true);
    setServerError('');
    try {
      const data =
        mode === 'register'
          ? await authApi.register({
              name: form.name.trim(),
              email: form.email.trim().toLowerCase(),
              password: form.password,
              preferredLanguage: form.preferredLanguage,
            })
          : await authApi.login({
              email: form.email.trim().toLowerCase(),
              password: form.password,
            });

      saveSession(data.token, data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err.details?.length) {
        const mapped = {};
        err.details.forEach((d) => {
          mapped[d.field] = d.message;
        });
        setFieldErrors(mapped);
      }
      setServerError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="warm-hero-gradient flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md rounded-3xl border border-sand-200 bg-white p-7 shadow-warm sm:p-8 dark:border-obsidian-800 dark:bg-obsidian-900 dark:shadow-warm-dark">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-terracotta-600 text-white dark:bg-terracotta-500 dark:text-obsidian-950">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-sand-100">
              {mode === 'login' ? 'Welcome back' : 'Create your TripMate account'}
            </h1>
            <p className="text-xs text-ink-500 dark:text-sand-300">
              Save itineraries, split expenses, and unlock AI voice planning
            </p>
          </div>
        </div>

        {/* Mode Tabs */}
        <div
          className="mt-6 grid grid-cols-2 rounded-xl bg-sand-100 p-1 dark:bg-obsidian-950"
          role="tablist"
          aria-label="Authentication mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setFieldErrors({});
              setServerError('');
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'login'
                ? 'bg-white text-ink-900 shadow-sm dark:bg-obsidian-800 dark:text-sand-100'
                : 'text-ink-500 hover:text-ink-900 dark:text-sand-300'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setFieldErrors({});
              setServerError('');
            }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'register'
                ? 'bg-white text-ink-900 shadow-sm dark:bg-obsidian-800 dark:text-sand-100'
                : 'text-ink-500 hover:text-ink-900 dark:text-sand-300'
            }`}
          >
            Register
          </button>
        </div>

        {serverError ? (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-terracotta-600/30 bg-terracotta-600/10 px-4 py-3 text-sm font-medium text-terracotta-700 dark:border-terracotta-500/30 dark:bg-terracotta-500/10 dark:text-terracotta-500"
          >
            {serverError}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {mode === 'register' ? (
            <div>
              <label
                htmlFor="auth-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-700 dark:text-sand-200"
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-500 dark:text-sand-300"
                  aria-hidden="true"
                />
                <input
                  id="auth-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g. Karthik Sundar"
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-2.5 pl-10 pr-3 text-sm text-ink-900 focus:border-terracotta-600 focus:bg-white focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
                />
              </div>
              {fieldErrors.name ? (
                <p role="alert" className="mt-1 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
                  {fieldErrors.name}
                </p>
              ) : null}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-700 dark:text-sand-200"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-500 dark:text-sand-300"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="you@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
                className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-2.5 pl-10 pr-3 text-sm text-ink-900 focus:border-terracotta-600 focus:bg-white focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
              />
            </div>
            {fieldErrors.email ? (
              <p role="alert" className="mt-1 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-700 dark:text-sand-200"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-500 dark:text-sand-300"
                aria-hidden="true"
              />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder={mode === 'login' ? 'Enter password' : 'Min 8 chars, letters + numbers'}
                aria-invalid={Boolean(fieldErrors.password)}
                className="w-full rounded-xl border border-sand-200 bg-sand-50/70 py-2.5 pl-10 pr-10 text-sm text-ink-900 focus:border-terracotta-600 focus:bg-white focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 text-ink-500 hover:text-ink-900 dark:text-sand-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password ? (
              <p role="alert" className="mt-1 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          {mode === 'register' ? (
            <div>
              <label
                htmlFor="auth-language"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-700 dark:text-sand-200"
              >
                Preferred Voice &amp; Assistant Language
              </label>
              <select
                id="auth-language"
                value={form.preferredLanguage}
                onChange={(e) => updateField('preferredLanguage', e.target.value)}
                className="w-full rounded-xl border border-sand-200 bg-sand-50/70 px-3 py-2.5 text-sm text-ink-900 focus:border-terracotta-600 focus:bg-white focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
              >
                <option value="en-IN">English (India)</option>
                <option value="ta-IN">Tamil (தமிழ்)</option>
                <option value="hi-IN">Hindi (हिन्दी)</option>
              </select>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-terracotta-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-terracotta-700 disabled:opacity-60 dark:bg-terracotta-500 dark:text-obsidian-950 dark:hover:bg-terracotta-600 dark:hover:text-white"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-ink-500 dark:text-sand-300">
          Want to browse destinations first?{' '}
          <Link to="/" className="font-semibold text-terracotta-600 hover:underline dark:text-terracotta-500">
            Back to Home
          </Link>
        </p>
      </div>
    </section>
  );
}
