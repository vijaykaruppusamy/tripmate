import { BedDouble, CheckCircle2, MapPin, Star } from 'lucide-react';

export function StayCard({ stay, nights, travellers, selected, onSelect }) {
  const roomsNeeded = Math.max(1, Math.ceil(travellers / (stay.maxGuestsPerRoom || 2)));
  const estimatedStayTotal = stay.pricePerNight * nights * roomsNeeded;

  return (
    <article
      className={`rounded-2xl border p-4 transition sm:p-5 ${
        selected
          ? 'border-terracotta-600 bg-terracotta-600/5 shadow-sm dark:border-terracotta-500 dark:bg-terracotta-500/10'
          : 'border-sand-200 bg-white hover:border-sand-300 dark:border-obsidian-800 dark:bg-obsidian-900'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-sand-100 px-2 py-0.5 text-[11px] font-bold uppercase text-ink-700 dark:bg-obsidian-800 dark:text-sand-200">
              <BedDouble className="h-3 w-3" aria-hidden="true" />
              {stay.type}
            </span>
            <span className="rounded-md bg-coastal-600/10 px-2 py-0.5 text-[11px] font-semibold capitalize text-coastal-600 dark:bg-coastal-400/15 dark:text-coastal-400">
              {stay.budgetTier} tier
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-900 dark:text-sand-100">
              <Star className="h-3.5 w-3.5 fill-saffron-400 text-saffron-400" aria-hidden="true" />
              {stay.rating?.toFixed(1) || '4.3'}
            </span>
          </div>

          <h3 className="text-lg font-semibold text-ink-900 dark:text-sand-100">{stay.name}</h3>

          {stay.address ? (
            <p className="flex items-center gap-1 text-xs text-ink-500 dark:text-sand-300">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {stay.address}
            </p>
          ) : null}

          {stay.amenities?.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {stay.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] text-ink-700 dark:bg-obsidian-850 dark:text-sand-300"
                >
                  {amenity}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-sand-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0 dark:border-obsidian-800">
          <div className="sm:text-right">
            <p className="text-lg font-bold text-ink-900 dark:text-sand-100">
              ₹{stay.pricePerNight.toLocaleString('en-IN')}
              <span className="text-xs font-normal text-ink-500 dark:text-sand-300"> /night</span>
            </p>
            <p className="text-xs text-ink-500 dark:text-sand-300">
              Est. {nights}N · {roomsNeeded} {roomsNeeded === 1 ? 'room' : 'rooms'}: ₹
              {estimatedStayTotal.toLocaleString('en-IN')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelect(selected ? null : stay)}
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
              'Select Stay'
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
