import { AlertTriangle, CheckCircle2, Loader2, Wallet } from 'lucide-react';
import { SamplePriceBadge } from '../common/SamplePriceBadge';

export function BudgetBreakdownCard({
  totalBudget,
  travellers,
  nights,
  stayRooms,
  budgetTier,
  budgetBreakdown,
  selectedTransport,
  selectedStay,
  availableTransports = [],
  availableStays = [],
  onSelectTransport,
  onSelectStay,
  recalculating,
}) {
  if (!budgetBreakdown) return null;

  const {
    transportTotal,
    stayTotal,
    activitiesTotal,
    foodTotal,
    localTravelTotal,
    grandTotal,
    remainingBudget,
    perPersonCost,
    withinBudget,
  } = budgetBreakdown;

  const categories = [
    { label: 'Transit (Sample price)', value: transportTotal, color: 'bg-terracotta-600 dark:bg-terracotta-500' },
    { label: `Stay (${nights}N · ${stayRooms || 1} room)`, value: stayTotal, color: 'bg-coastal-600 dark:bg-coastal-400' },
    { label: 'Food Allowance', value: foodTotal, color: 'bg-saffron-500' },
    { label: 'Local Commute', value: localTravelTotal, color: 'bg-ink-700 dark:bg-sand-300' },
    { label: 'Spot Entry Fees', value: activitiesTotal, color: 'bg-terracotta-700' },
  ];

  return (
    <section
      aria-label="Trip budget breakdown"
      className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-ink-900 dark:text-sand-100">
            Budget Breakdown
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {recalculating ? (
            <Loader2 className="h-4 w-4 animate-spin text-terracotta-600" aria-label="Recalculating" />
          ) : null}
          <span className="rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-ink-700 dark:bg-obsidian-800 dark:text-sand-200">
            {budgetTier} tier
          </span>
        </div>
      </div>

      {/* Summary Status */}
      <div
        className={`mt-4 rounded-xl border p-3.5 ${
          withinBudget
            ? 'border-coastal-600/30 bg-coastal-600/10 dark:border-coastal-400/30 dark:bg-coastal-400/10'
            : 'border-terracotta-600/35 bg-terracotta-600/10 dark:border-terracotta-500/35 dark:bg-terracotta-500/10'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            {withinBudget ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-coastal-600 dark:text-coastal-400" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-terracotta-700 dark:text-terracotta-500" aria-hidden="true" />
            )}
            <span className="text-xs font-semibold text-ink-900 dark:text-sand-100">
              {withinBudget
                ? `Fits your ₹${Number(totalBudget).toLocaleString('en-IN')} budget`
                : `Over budget by ₹${Math.abs(remainingBudget).toLocaleString('en-IN')}`}
            </span>
          </div>
          <span className="text-xs font-bold text-ink-900 dark:text-sand-100">
            ₹{perPersonCost.toLocaleString('en-IN')}/pax
          </span>
        </div>
        <div className="mt-2 flex items-baseline justify-between">
          <span className="text-xs text-ink-700 dark:text-sand-200">
            Estimated Total ({travellers} travellers)
          </span>
          <span className="text-xl font-bold text-ink-900 dark:text-sand-100">
            ₹{grandTotal.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Category Progress Rows */}
      <div className="mt-4 space-y-2.5">
        {categories.map((cat) => {
          const pct = grandTotal > 0 ? Math.round((cat.value / grandTotal) * 100) : 0;
          return (
            <div key={cat.label}>
              <div className="flex justify-between text-xs">
                <span className="text-ink-700 dark:text-sand-300">{cat.label}</span>
                <span className="font-semibold text-ink-900 dark:text-sand-100">
                  ₹{cat.value.toLocaleString('en-IN')} ({pct}%)
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-sand-100 dark:bg-obsidian-800">
                <div className={`h-full ${cat.color}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Switch Stay & Transit */}
      <div className="mt-5 space-y-3 border-t border-sand-100 pt-4 dark:border-obsidian-800">
        {availableTransports.length > 0 ? (
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="budget-switch-transit"
                className="text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-sand-300"
              >
                Transit Option
              </label>
              <SamplePriceBadge />
            </div>
            <select
              id="budget-switch-transit"
              value={selectedTransport?._id || ''}
              onChange={(e) => {
                const chosen = availableTransports.find((t) => t._id === e.target.value) || null;
                onSelectTransport(chosen);
              }}
              className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs text-ink-900 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
            >
              <option value="">No transit selected (₹0)</option>
              {availableTransports.map((t) => (
                <option key={t._id} value={t._id}>
                  [{t.mode.toUpperCase()}] {t.fromCity} · {t.operator} — ₹
                  {t.samplePrice.toLocaleString('en-IN')}/pax
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {availableStays.length > 0 && nights > 0 ? (
          <div>
            <label
              htmlFor="budget-switch-stay"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-sand-300"
            >
              Stay Option
            </label>
            <select
              id="budget-switch-stay"
              value={selectedStay?._id || ''}
              onChange={(e) => {
                const chosen = availableStays.find((s) => s._id === e.target.value) || null;
                onSelectStay(chosen);
              }}
              className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs text-ink-900 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
            >
              <option value="">No stay selected (₹0)</option>
              {availableStays.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.type}) — ₹{s.pricePerNight.toLocaleString('en-IN')}/night
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>
    </section>
  );
}
