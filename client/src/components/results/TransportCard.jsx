import { Bus, CheckCircle2, Clock, Plane, TrainFront } from 'lucide-react';
import { SamplePriceBadge } from '../common/SamplePriceBadge';

function formatDuration(mins) {
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return hours > 0 ? `${hours}h ${rem}m` : `${rem}m`;
}

function ModeIcon({ mode }) {
  if (mode === 'train') return <TrainFront className="h-5 w-5" aria-hidden="true" />;
  if (mode === 'flight') return <Plane className="h-5 w-5" aria-hidden="true" />;
  return <Bus className="h-5 w-5" aria-hidden="true" />;
}

export function TransportCard({ option, travellers, selected, onSelect }) {
  const totalSampleCost = option.samplePrice * travellers;

  return (
    <article
      className={`rounded-2xl border p-4 transition sm:p-5 ${
        selected
          ? 'border-terracotta-600 bg-terracotta-600/5 shadow-sm dark:border-terracotta-500 dark:bg-terracotta-500/10'
          : 'border-sand-200 bg-white hover:border-sand-300 dark:border-obsidian-800 dark:bg-obsidian-900'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sand-100 text-terracotta-600 dark:bg-obsidian-800 dark:text-terracotta-500">
            <ModeIcon mode={option.mode} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-coastal-600/10 px-2 py-0.5 text-[11px] font-bold uppercase text-coastal-600 dark:bg-coastal-400/15 dark:text-coastal-400">
                {option.mode}
              </span>
              <h3 className="text-base font-semibold text-ink-900 dark:text-sand-100">
                {option.operator}
              </h3>
              <SamplePriceBadge />
            </div>

            <p className="mt-1 text-xs text-ink-500 dark:text-sand-300">
              {option.fromCity} → {option.toCity} · {option.classType}
              {option.vehicleCode ? ` (${option.vehicleCode})` : ''}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-medium text-ink-700 dark:text-sand-200">
              <span>
                {option.departureTime} → {option.arrivalTime}
              </span>
              <span className="inline-flex items-center gap-1 text-ink-500 dark:text-sand-300">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDuration(option.durationMins)}
              </span>
            </div>

            {option.amenities?.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {option.amenities.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] text-ink-700 dark:bg-obsidian-850 dark:text-sand-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-sand-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0 dark:border-obsidian-800">
          <div className="sm:text-right">
            <p className="text-lg font-bold text-ink-900 dark:text-sand-100">
              ₹{option.samplePrice.toLocaleString('en-IN')}
              <span className="text-xs font-normal text-ink-500 dark:text-sand-300"> /person</span>
            </p>
            <p className="text-xs text-ink-500 dark:text-sand-300">
              Total ({travellers}): ₹{totalSampleCost.toLocaleString('en-IN')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelect(selected ? null : option)}
            aria-pressed={selected}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              selected
                ? 'bg-terracotta-600 text-white dark:bg-terracotta-500 dark:text-obsidian-950'
                : 'border border-sand-200 bg-sand-50 text-ink-900 hover:bg-sand-100 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100 dark:hover:bg-obsidian-800'
            }`}
          >
            {selected ? (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Selected
              </>
            ) : (
              'Select Transit'
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
