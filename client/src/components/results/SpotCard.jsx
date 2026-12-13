import { Clock, Star, Ticket } from 'lucide-react';

export function SpotCard({ spot }) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-white p-4 dark:border-obsidian-800 dark:bg-obsidian-900">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-md bg-coastal-600/10 px-2 py-0.5 text-[11px] font-bold uppercase text-coastal-600 dark:bg-coastal-400/15 dark:text-coastal-400">
            {spot.category}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-900 dark:text-sand-100">
            <Star className="h-3.5 w-3.5 fill-saffron-400 text-saffron-400" aria-hidden="true" />
            {spot.rating?.toFixed(1) || '4.5'}
          </span>
        </div>

        <h3 className="mt-2 text-base font-semibold text-ink-900 dark:text-sand-100">
          {spot.name}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-500 dark:text-sand-300">
          {spot.description}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sand-100 pt-3 text-xs text-ink-700 dark:border-obsidian-800 dark:text-sand-300">
        <span className="inline-flex items-center gap-1 font-semibold">
          <Ticket className="h-3.5 w-3.5 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
          {spot.entryFee > 0 ? `₹${spot.entryFee} entry` : 'Free entry'}
        </span>
        <span className="inline-flex items-center gap-1 capitalize">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {spot.avgDurationMins}m · {spot.bestTimeOfDay}
        </span>
      </div>
    </article>
  );
}
