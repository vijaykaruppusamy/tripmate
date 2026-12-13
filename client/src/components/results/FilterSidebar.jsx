import { SlidersHorizontal, RotateCcw } from 'lucide-react';

const AMENITY_OPTIONS = ['WiFi', 'Breakfast', 'AC', 'Parking', 'Pool'];

export function FilterSidebar({ filters, onChange, onReset }) {
  function toggleAmenity(amenity) {
    const exists = filters.amenities.includes(amenity);
    const next = exists
      ? filters.amenities.filter((item) => item !== amenity)
      : [...filters.amenities, amenity];
    onChange('amenities', next);
  }

  return (
    <aside
      aria-label="Filter and sort trip results"
      className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900"
    >
      <div className="flex items-center justify-between border-b border-sand-100 pb-3 dark:border-obsidian-800">
        <div className="flex items-center gap-2 font-semibold text-ink-900 dark:text-sand-100">
          <SlidersHorizontal className="h-4 w-4 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
          <span>Filters &amp; Sort</span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta-600 hover:underline dark:text-terracotta-500"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      <div className="mt-4 space-y-5">
        {/* Sort */}
        <div>
          <label
            htmlFor="filter-sort"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-sand-300"
          >
            Sort Results
          </label>
          <select
            id="filter-sort"
            value={filters.sortBy}
            onChange={(e) => onChange('sortBy', e.target.value)}
            className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-sm text-ink-900 focus:border-terracotta-600 focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
          >
            <option value="recommended">Recommended</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Top Rated</option>
            <option value="duration_asc">Fastest Transit</option>
          </select>
        </div>

        {/* Transport Mode */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-sand-300">
            Transport Mode
          </p>
          <div className="grid grid-cols-2 gap-2">
            {['all', 'bus', 'train', 'flight'].map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={filters.mode === mode}
                onClick={() => onChange('mode', mode)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  filters.mode === mode
                    ? 'bg-ink-900 text-sand-50 dark:bg-sand-100 dark:text-obsidian-950'
                    : 'border border-sand-200 bg-sand-50 text-ink-700 hover:bg-sand-100 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-300'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Stay Type */}
        <div>
          <label
            htmlFor="filter-stay-type"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-sand-300"
          >
            Stay Type
          </label>
          <select
            id="filter-stay-type"
            value={filters.stayType}
            onChange={(e) => onChange('stayType', e.target.value)}
            className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-sm capitalize text-ink-900 focus:border-terracotta-600 focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
          >
            <option value="all">All stay types</option>
            <option value="hostel">Hostel</option>
            <option value="homestay">Homestay</option>
            <option value="hotel">Hotel</option>
            <option value="resort">Resort</option>
          </select>
        </div>

        {/* Max Stay Price */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-sand-300">
            <label htmlFor="filter-max-stay">Max Stay / Night</label>
            <span className="text-ink-900 dark:text-sand-100">
              {filters.maxStayPrice ? `₹${Number(filters.maxStayPrice).toLocaleString('en-IN')}` : 'Any'}
            </span>
          </div>
          <input
            id="filter-max-stay"
            type="range"
            min="800"
            max="8500"
            step="250"
            value={filters.maxStayPrice || 8500}
            onChange={(e) => {
              const val = Number(e.target.value);
              onChange('maxStayPrice', val >= 8500 ? '' : String(val));
            }}
            className="w-full accent-terracotta-600 dark:accent-terracotta-500"
          />
        </div>

        {/* Amenities */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-sand-300">
            Stay Amenities
          </p>
          <div className="flex flex-wrap gap-1.5">
            {AMENITY_OPTIONS.map((amenity) => {
              const active = filters.amenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleAmenity(amenity)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-coastal-600 text-white dark:bg-coastal-400 dark:text-obsidian-950'
                      : 'border border-sand-200 bg-sand-50 text-ink-700 hover:bg-sand-100 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-300'
                  }`}
                >
                  {amenity}
                </button>
              );
            })}
          </div>
        </div>

        {/* Spot Category */}
        <div>
          <label
            htmlFor="filter-spot-category"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-sand-300"
          >
            Spot Category
          </label>
          <select
            id="filter-spot-category"
            value={filters.spotCategory}
            onChange={(e) => onChange('spotCategory', e.target.value)}
            className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-sm capitalize text-ink-900 focus:border-terracotta-600 focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
          >
            <option value="all">All activities</option>
            <option value="sightseeing">Sightseeing</option>
            <option value="nature">Nature</option>
            <option value="culture">Culture &amp; Heritage</option>
            <option value="food">Food &amp; Markets</option>
            <option value="adventure">Adventure</option>
            <option value="shopping">Shopping</option>
          </select>
        </div>
      </div>
    </aside>
  );
}
