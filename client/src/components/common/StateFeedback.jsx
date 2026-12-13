import { AlertCircle, Compass, RefreshCw } from 'lucide-react';

export function DestinationSkeletonGrid({ count = 3 }) {
  return (
    <div
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      role="status"
      aria-label="Loading destinations"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-sand-200 bg-white p-4 shadow-sm dark:border-obsidian-800 dark:bg-obsidian-900"
        >
          <div className="h-44 w-full animate-pulse rounded-xl bg-sand-200 dark:bg-obsidian-800" />
          <div className="mt-4 h-5 w-2/3 animate-pulse rounded bg-sand-200 dark:bg-obsidian-800" />
          <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-sand-100 dark:bg-obsidian-850" />
          <div className="mt-4 flex justify-between">
            <div className="h-6 w-24 animate-pulse rounded-full bg-sand-100 dark:bg-obsidian-850" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-sand-100 dark:bg-obsidian-850" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sand-300 bg-white/80 px-6 py-12 text-center dark:border-obsidian-800 dark:bg-obsidian-900/60"
      role="status"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sand-100 text-terracotta-600 dark:bg-obsidian-800 dark:text-terracotta-500">
        <Compass className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-ink-900 dark:text-sand-100">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-ink-500 dark:text-sand-300">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorBanner({ title = 'Unable to load right now', message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-terracotta-600/30 bg-terracotta-600/10 p-5 text-ink-900 sm:flex-row sm:items-center dark:border-terracotta-500/30 dark:bg-terracotta-500/10 dark:text-sand-100"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-terracotta-700 dark:text-terracotta-500"
          aria-hidden="true"
        />
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="mt-1 text-sm text-ink-700 dark:text-sand-200">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-terracotta-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-terracotta-700 dark:bg-terracotta-500 dark:text-obsidian-950 dark:hover:bg-terracotta-600 dark:hover:text-white"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Retry
        </button>
      ) : null}
    </div>
  );
}
