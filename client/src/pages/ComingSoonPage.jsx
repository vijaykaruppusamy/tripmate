import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export function ComingSoonPage({ title, phaseHint }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const queryEntries = Array.from(params.entries());

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-sand-200 bg-white p-8 shadow-warm dark:border-obsidian-800 dark:bg-obsidian-900 dark:shadow-warm-dark">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-600/10 text-terracotta-600 dark:bg-terracotta-500/15 dark:text-terracotta-500">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="mt-5 font-display text-3xl font-bold text-ink-900 dark:text-sand-100">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500 dark:text-sand-300">
          {phaseHint ||
            'This page is queued for the next build phase once you approve the Home page design.'}
        </p>

        {queryEntries.length > 0 ? (
          <div className="mt-6 rounded-2xl border border-sand-200 bg-sand-50 p-4 dark:border-obsidian-800 dark:bg-obsidian-950">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-sand-300">
              Captured Search Parameters
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              {queryEntries.map(([key, value]) => (
                <div key={key}>
                  <dt className="text-xs text-ink-500 dark:text-sand-300">{key}</dt>
                  <dd className="font-semibold text-ink-900 dark:text-sand-100">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}

        <div className="mt-7">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-terracotta-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-terracotta-700 dark:bg-terracotta-500 dark:text-obsidian-950"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
