import { Link, Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-terracotta-600" aria-label="Loading session" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return children;
}

export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-terracotta-600" aria-label="Checking permissions" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-sand-200 bg-white p-8 dark:border-obsidian-800 dark:bg-obsidian-900">
          <ShieldAlert className="mx-auto h-10 w-10 text-terracotta-600" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl font-bold">Admin Access Required</h1>
          <p className="mt-2 text-sm text-ink-500 dark:text-sand-300">
            Your account has standard traveler access. Only administrators can manage catalog data.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex rounded-xl bg-terracotta-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Return Home
          </Link>
        </div>
      </section>
    );
  }

  return children;
}
