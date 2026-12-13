import { useState } from 'react';
import { ArrowDown, ArrowUp, Clock, MapPin, Plus, Trash2, Utensils } from 'lucide-react';

export function DayTimeline({
  days = [],
  travellers = 2,
  availableSpots = [],
  focusedSpotTitle,
  onFocusSpot,
  onReorderSpot,
  onRemoveSpot,
  onAddSpot,
}) {
  const [addingForDay, setAddingForDay] = useState(null);

  const scheduledTitles = new Set(
    days.flatMap((d) => (d.items || []).map((item) => item.title))
  );

  return (
    <div className="space-y-5">
      {days.map((day) => {
        const unscheduledSpots = availableSpots.filter(
          (spot) => !scheduledTitles.has(spot.name)
        );
        const spotOptions = unscheduledSpots.length > 0 ? unscheduledSpots : availableSpots;

        return (
          <section
            key={day.dayNumber}
            aria-label={`Day ${day.dayNumber} schedule`}
            className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-100 pb-3.5 dark:border-obsidian-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-terracotta-600 px-2.5 py-0.5 text-xs font-bold text-white dark:bg-terracotta-500 dark:text-obsidian-950">
                    Day {day.dayNumber}
                  </span>
                  <span className="text-xs font-medium text-ink-500 dark:text-sand-300">
                    {day.date}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-ink-900 dark:text-sand-100">
                  {day.theme}
                </h3>
              </div>

              <div className="text-right">
                <p className="text-xs text-ink-500 dark:text-sand-300">Day total</p>
                <p className="text-base font-bold text-ink-900 dark:text-sand-100">
                  ₹{Number(day.dayTotalCost || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {day.items?.length > 0 ? (
              <ol className="mt-4 space-y-3">
                {day.items.map((item, idx) => {
                  const isFocused = focusedSpotTitle === item.title;
                  const entryTotal = (item.entryFee || 0) * travellers;

                  return (
                    <li
                      key={`${day.dayNumber}-${item.title}-${idx}`}
                      className={`rounded-xl border p-3.5 transition ${
                        isFocused
                          ? 'border-terracotta-600 bg-terracotta-600/5 dark:border-terracotta-500 dark:bg-terracotta-500/10'
                          : 'border-sand-100 bg-sand-50/70 dark:border-obsidian-800 dark:bg-obsidian-950'
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <button
                          type="button"
                          onClick={() => onFocusSpot?.(item.title)}
                          className="text-left focus:outline-none"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-bold uppercase text-coastal-600 dark:text-coastal-400">
                              {item.startTime || '10:00'} · {item.timeSlot || 'day'}
                            </span>
                            {item.category ? (
                              <span className="rounded-full bg-sand-200/70 px-2 py-0.5 text-[11px] capitalize text-ink-700 dark:bg-obsidian-800 dark:text-sand-300">
                                {item.category}
                              </span>
                            ) : null}
                          </div>
                          <h4 className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink-900 hover:text-terracotta-600 dark:text-sand-100 dark:hover:text-terracotta-500">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
                            {item.title}
                          </h4>
                          {item.notes ? (
                            <p className="mt-1 text-xs text-ink-500 dark:text-sand-300">
                              {item.notes}
                            </p>
                          ) : null}
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-ink-700 dark:text-sand-300">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {item.durationMins || 90} mins
                            </span>
                            <span>
                              {item.entryFee > 0
                                ? `Entry: ₹${item.entryFee}/person (₹${entryTotal} group)`
                                : 'Free entry'}
                            </span>
                          </div>
                        </button>

                        <div className="flex items-center gap-1 self-end sm:self-start">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onReorderSpot(day.dayNumber, idx, idx - 1)}
                            aria-label={`Move ${item.title} earlier`}
                            className="rounded-lg border border-sand-200 bg-white p-1.5 text-ink-700 hover:bg-sand-100 disabled:opacity-35 dark:border-obsidian-800 dark:bg-obsidian-900 dark:text-sand-200"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === day.items.length - 1}
                            onClick={() => onReorderSpot(day.dayNumber, idx, idx + 1)}
                            aria-label={`Move ${item.title} later`}
                            className="rounded-lg border border-sand-200 bg-white p-1.5 text-ink-700 hover:bg-sand-100 disabled:opacity-35 dark:border-obsidian-800 dark:bg-obsidian-900 dark:text-sand-200"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveSpot(day.dayNumber, idx)}
                            aria-label={`Remove ${item.title} from Day ${day.dayNumber}`}
                            className="rounded-lg border border-sand-200 bg-white p-1.5 text-terracotta-700 hover:bg-terracotta-600/10 dark:border-obsidian-800 dark:bg-obsidian-900 dark:text-terracotta-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-sand-200 px-4 py-4 text-xs text-ink-500 dark:border-obsidian-800 dark:text-sand-300">
                Free leisure day — add an attraction below or keep it relaxed for local cafes.
              </p>
            )}

            {/* Day Allowances + Add Spot */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-sand-100 pt-3 text-xs dark:border-obsidian-800">
              <div className="flex flex-wrap items-center gap-3 text-ink-500 dark:text-sand-300">
                <span className="inline-flex items-center gap-1">
                  <Utensils className="h-3.5 w-3.5 text-saffron-600 dark:text-saffron-400" aria-hidden="true" />
                  Food est: ₹{Number(day.foodBudget || 0).toLocaleString('en-IN')}
                </span>
                <span>
                  Local commute: ₹{Number(day.localTravelBudget || 0).toLocaleString('en-IN')}
                </span>
              </div>

              {spotOptions.length > 0 ? (
                addingForDay === day.dayNumber ? (
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Select a spot to add to Day ${day.dayNumber}`}
                      defaultValue=""
                      onChange={(e) => {
                        const spotId = e.target.value;
                        if (!spotId) return;
                        const spot = availableSpots.find((s) => String(s._id) === spotId);
                        if (spot) onAddSpot(day.dayNumber, spot);
                        setAddingForDay(null);
                      }}
                      className="rounded-lg border border-sand-200 bg-sand-50 px-2.5 py-1 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                    >
                      <option value="">Choose a spot...</option>
                      {spotOptions.map((spot) => (
                        <option key={spot._id} value={spot._id}>
                          {spot.name} ({spot.entryFee > 0 ? `₹${spot.entryFee}` : 'Free'})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setAddingForDay(null)}
                      className="text-xs font-medium text-ink-500 hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingForDay(day.dayNumber)}
                    className="inline-flex items-center gap-1 rounded-lg bg-sand-100 px-2.5 py-1 text-xs font-semibold text-ink-900 hover:bg-sand-200 dark:bg-obsidian-800 dark:text-sand-100"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add spot
                  </button>
                )
              ) : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}
