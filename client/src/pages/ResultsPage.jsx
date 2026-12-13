import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar, Heart, IndianRupee, MapPin, Search, SlidersHorizontal, Users } from 'lucide-react';
import { searchApi, userApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { DestinationSkeletonGrid, EmptyState, ErrorBanner } from '../components/common/StateFeedback';
import { FilterSidebar } from '../components/results/FilterSidebar';
import { ReviewsSection } from '../components/results/ReviewsSection';
import { SpotCard } from '../components/results/SpotCard';
import { StayCard } from '../components/results/StayCard';
import { TransportCard } from '../components/results/TransportCard';
import { WeatherWidget } from '../components/results/WeatherWidget';

const DEFAULT_FILTERS = {
  mode: 'all',
  stayType: 'all',
  maxStayPrice: '',
  amenities: [],
  spotCategory: 'all',
  sortBy: 'recommended',
};

export function ResultsPage() {
  const { isAuthenticated, token, user, updateUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialQuery = useMemo(
    () => ({
      from: searchParams.get('from') || '',
      to: searchParams.get('to') || '',
      startDate: searchParams.get('startDate') || '',
      endDate: searchParams.get('endDate') || '',
      travellers: searchParams.get('travellers') || '2',
      budget: searchParams.get('budget') || '15000',
    }),
    [searchParams]
  );

  const [queryDraft, setQueryDraft] = useState(initialQuery);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [activeTab, setActiveTab] = useState('all'); // all | transport | stays | spots
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const [selectedTransport, setSelectedTransport] = useState(null);
  const [selectedStay, setSelectedStay] = useState(null);

  useEffect(() => {
    setQueryDraft(initialQuery);
  }, [initialQuery]);

  const runSearch = useCallback(async (signal) => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const result = await searchApi.search(
        {
          from: initialQuery.from,
          to: initialQuery.to,
          startDate: initialQuery.startDate,
          endDate: initialQuery.endDate,
          travellers: initialQuery.travellers,
          budget: initialQuery.budget,
          mode: filters.mode,
          stayType: filters.stayType,
          maxStayPrice: filters.maxStayPrice || undefined,
          amenities: filters.amenities.length ? filters.amenities.join(',') : undefined,
          spotCategory: filters.spotCategory,
          sortBy: filters.sortBy,
        },
        signal
      );
      setData(result);
      setStatus('success');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setErrorMessage(err.message || 'Unable to load search results right now.');
      setStatus('error');
    }
  }, [initialQuery, filters]);

  useEffect(() => {
    const controller = new AbortController();
    runSearch(controller.signal);
    return () => controller.abort();
  }, [runSearch]);

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleQuerySubmit(e) {
    e.preventDefault();
    const next = new URLSearchParams();
    Object.entries(queryDraft).forEach(([k, v]) => {
      if (v) next.set(k, v);
    });
    setSelectedTransport(null);
    setSelectedStay(null);
    setSearchParams(next);
  }

  function handleProceedToItinerary() {
    if (!data?.destination) return;
    const params = new URLSearchParams({
      destination: data.destination.slug,
      from: initialQuery.from || 'Chennai',
      startDate: initialQuery.startDate,
      endDate: initialQuery.endDate,
      travellers: initialQuery.travellers,
      budget: initialQuery.budget,
      ...(selectedTransport ? { transportId: selectedTransport._id } : {}),
      ...(selectedStay ? { stayId: selectedStay._id } : {}),
    });
    navigate(`/itinerary?${params.toString()}`);
  }

  const travellersCount = Number(initialQuery.travellers) || 2;
  const nightsCount = data?.query?.nights || 2;
  const totalBudget = Number(initialQuery.budget) || 15000;

  const estimatedSelectedCost = useMemo(() => {
    let total = 0;
    if (selectedTransport) {
      total += selectedTransport.samplePrice * travellersCount;
    }
    if (selectedStay) {
      const rooms = Math.max(1, Math.ceil(travellersCount / (selectedStay.maxGuestsPerRoom || 2)));
      total += selectedStay.pricePerNight * nightsCount * rooms;
    }
    return total;
  }, [selectedTransport, selectedStay, travellersCount, nightsCount]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Editable Search Summary Bar */}
      <form
        onSubmit={handleQuerySubmit}
        className="rounded-2xl border border-sand-200 bg-white p-4 shadow-sm dark:border-obsidian-800 dark:bg-obsidian-900"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label htmlFor="res-from" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
              From
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-ink-500" aria-hidden="true" />
              <input
                id="res-from"
                type="text"
                value={queryDraft.from}
                onChange={(e) => setQueryDraft((p) => ({ ...p, from: e.target.value }))}
                placeholder="Chennai"
                className="w-full rounded-xl border border-sand-200 bg-sand-50 py-1.5 pl-8 pr-2.5 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
              />
            </div>
          </div>

          <div>
            <label htmlFor="res-to" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
              Destination
            </label>
            <input
              id="res-to"
              type="text"
              value={queryDraft.to}
              onChange={(e) => setQueryDraft((p) => ({ ...p, to: e.target.value }))}
              placeholder="Munnar, Goa, Jaipur..."
              className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-1.5 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
            />
          </div>

          <div>
            <label htmlFor="res-start" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
              Depart
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-ink-500" aria-hidden="true" />
              <input
                id="res-start"
                type="date"
                value={queryDraft.startDate}
                onChange={(e) => setQueryDraft((p) => ({ ...p, startDate: e.target.value }))}
                className="w-full rounded-xl border border-sand-200 bg-sand-50 py-1.5 pl-8 pr-2 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
              />
            </div>
          </div>

          <div>
            <label htmlFor="res-end" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
              Return
            </label>
            <input
              id="res-end"
              type="date"
              value={queryDraft.endDate}
              onChange={(e) => setQueryDraft((p) => ({ ...p, endDate: e.target.value }))}
              className="w-full rounded-xl border border-sand-200 bg-sand-50 px-2.5 py-1.5 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="res-travellers" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
                Travellers
              </label>
              <div className="relative">
                <Users className="pointer-events-none absolute left-2 top-2.5 h-3.5 w-3.5 text-ink-500" aria-hidden="true" />
                <input
                  id="res-travellers"
                  type="number"
                  min="1"
                  max="20"
                  value={queryDraft.travellers}
                  onChange={(e) => setQueryDraft((p) => ({ ...p, travellers: e.target.value }))}
                  className="w-full rounded-xl border border-sand-200 bg-sand-50 py-1.5 pl-7 pr-2 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
                />
              </div>
            </div>
            <div>
              <label htmlFor="res-budget" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
                Budget
              </label>
              <div className="relative">
                <IndianRupee className="pointer-events-none absolute left-2 top-2.5 h-3.5 w-3.5 text-ink-500" aria-hidden="true" />
                <input
                  id="res-budget"
                  type="number"
                  min="500"
                  step="500"
                  value={queryDraft.budget}
                  onChange={(e) => setQueryDraft((p) => ({ ...p, budget: e.target.value }))}
                  className="w-full rounded-xl border border-sand-200 bg-sand-50 py-1.5 pl-7 pr-2 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
                />
              </div>
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-terracotta-700 dark:bg-terracotta-500 dark:text-obsidian-950"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Update
            </button>
          </div>
        </div>
      </form>

      {/* Main Content */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Mobile filter toggle */}
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setShowMobileFilters((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-sand-200 bg-white px-4 py-2 text-sm font-semibold text-ink-900 dark:border-obsidian-800 dark:bg-obsidian-900 dark:text-sand-100"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            {showMobileFilters ? 'Hide Filters' : 'Filters & Sort'}
          </button>
        </div>

        {/* Left Filter Sidebar */}
        <div className={`${showMobileFilters ? 'block' : 'hidden'} lg:col-span-3 lg:block`}>
          <div className="lg:sticky lg:top-20">
            <FilterSidebar
              filters={filters}
              onChange={handleFilterChange}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />
          </div>
        </div>

        {/* Right Results Pane */}
        <div className="space-y-6 lg:col-span-9">
          {status === 'loading' ? <DestinationSkeletonGrid count={3} /> : null}

          {status === 'error' ? (
            <ErrorBanner
              title="Search request failed"
              message={errorMessage}
              onRetry={() => runSearch()}
            />
          ) : null}

          {status === 'success' && !data?.destination && initialQuery.to ? (
            <div className="space-y-6">
              <EmptyState
                title={`No exact catalog match for "${initialQuery.to}"`}
                description="Pick one of our seeded destinations below to explore transport sample prices, stays, weather, and itineraries."
              />
              {data?.availableDestinations?.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-3">
                  {data.availableDestinations.map((dest) => (
                    <Link
                      key={dest._id}
                      to={`/results?from=${encodeURIComponent(initialQuery.from || 'Chennai')}&to=${encodeURIComponent(dest.name)}&travellers=${travellersCount}&budget=${totalBudget}`}
                      className="rounded-2xl border border-sand-200 bg-white p-4 transition hover:border-terracotta-600/40 dark:border-obsidian-800 dark:bg-obsidian-900"
                    >
                      <h3 className="font-display text-lg font-bold text-ink-900 dark:text-sand-100">
                        {dest.name}
                      </h3>
                      <p className="text-xs text-coastal-600 dark:text-coastal-400">{dest.state}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-ink-500 dark:text-sand-300">
                        {dest.tagline}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {status === 'success' && (data?.destination || !initialQuery.to) ? (
            <>
              {/* Destination Header + Weather */}
              {data.destination ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-coastal-600 dark:text-coastal-400">
                          {data.destination.state}, {data.destination.country} · Best {data.destination.bestSeason}
                        </span>
                        <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 sm:text-3xl dark:text-sand-100">
                          {data.destination.name}
                        </h1>
                        <p className="mt-1 text-sm text-ink-500 dark:text-sand-300">
                          {data.destination.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={async () => {
                            if (!isAuthenticated) {
                              navigate('/login');
                              return;
                            }
                            const res = await userApi.toggleWishlist(token, data.destination._id);
                            updateUser({ ...user, wishlist: res.wishlist });
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-sand-200 bg-sand-50 px-4 py-3 text-sm font-semibold text-ink-900 hover:bg-sand-100 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              (user?.wishlist || []).some(
                                (id) => String(id) === String(data.destination._id)
                              )
                                ? 'fill-terracotta-600 text-terracotta-600 dark:fill-terracotta-500 dark:text-terracotta-500'
                                : ''
                            }`}
                          />
                          Wishlist
                        </button>
                        <button
                          type="button"
                          onClick={handleProceedToItinerary}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-terracotta-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-terracotta-700 dark:bg-terracotta-500 dark:text-obsidian-950"
                        >
                          Build Itinerary
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <WeatherWidget
                    coordinates={data.destination.coordinates}
                    destinationName={data.destination.name}
                  />
                </div>
              ) : null}

              {/* Selection & Budget Bar */}
              {data.destination ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-terracotta-600/25 bg-terracotta-600/5 px-4 py-3 text-xs sm:text-sm dark:border-terracotta-500/30 dark:bg-terracotta-500/10">
                  <div className="flex flex-wrap items-center gap-4">
                    <span>
                      <strong>Trip Budget:</strong> ₹{totalBudget.toLocaleString('en-IN')} ({travellersCount} pax · {nightsCount}N)
                    </span>
                    <span>
                      <strong>Selected Transit + Stay:</strong>{' '}
                      ₹{estimatedSelectedCost.toLocaleString('en-IN')}
                    </span>
                    <span className="font-semibold text-coastal-600 dark:text-coastal-400">
                      Remaining for food &amp; spots: ₹
                      {Math.max(0, totalBudget - estimatedSelectedCost).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleProceedToItinerary}
                    className="font-semibold text-terracotta-700 hover:underline dark:text-terracotta-500"
                  >
                    Generate Day Plan →
                  </button>
                </div>
              ) : null}

              {/* Category Tabs */}
              <div className="flex flex-wrap gap-2 border-b border-sand-200 pb-3 dark:border-obsidian-800" role="tablist">
                {[
                  { id: 'all', label: 'All Options' },
                  {
                    id: 'transport',
                    label: `Transport (${data.transportOptions?.length || 0})`,
                  },
                  { id: 'stays', label: `Stays (${data.stays?.length || 0})` },
                  { id: 'spots', label: `Spots (${data.spots?.length || 0})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                      activeTab === tab.id
                        ? 'bg-ink-900 text-sand-50 dark:bg-sand-100 dark:text-obsidian-950'
                        : 'bg-sand-100 text-ink-700 hover:bg-sand-200 dark:bg-obsidian-900 dark:text-sand-300 dark:hover:bg-obsidian-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Transport Section */}
              {(activeTab === 'all' || activeTab === 'transport') && (
                <section aria-label="Transport options" className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-ink-900 dark:text-sand-100">
                      Bus, Train &amp; Flight Options
                    </h2>
                    <span className="text-xs font-medium text-ink-500 dark:text-sand-300">
                      {data.meta?.priceDisclaimer}
                    </span>
                  </div>

                  {data.transportOptions?.length > 0 ? (
                    <div className="space-y-3">
                      {data.transportOptions.map((option) => (
                        <TransportCard
                          key={option._id}
                          option={option}
                          travellers={travellersCount}
                          selected={selectedTransport?._id === option._id}
                          onSelect={setSelectedTransport}
                        />
                      ))}
                    </div>
                  ) : data.alternativeTransports?.length > 0 ? (
                    <div className="space-y-3">
                      <p className="rounded-xl border border-sand-200 bg-sand-100/70 px-4 py-2.5 text-xs text-ink-700 dark:border-obsidian-800 dark:bg-obsidian-900 dark:text-sand-300">
                        No direct seeded route found from <strong>{initialQuery.from}</strong> for this filter. Showing sample transit options from nearby hubs:
                      </p>
                      {data.alternativeTransports.map((option) => (
                        <TransportCard
                          key={option._id}
                          option={option}
                          travellers={travellersCount}
                          selected={selectedTransport?._id === option._id}
                          onSelect={setSelectedTransport}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No transport options match these filters"
                      description="Try switching transport mode back to All or clearing origin filters."
                    />
                  )}
                </section>
              )}

              {/* Stays Section */}
              {(activeTab === 'all' || activeTab === 'stays') && (
                <section aria-label="Stays" className="space-y-3">
                  <h2 className="font-display text-xl font-bold text-ink-900 dark:text-sand-100">
                    Stays &amp; Hostels
                  </h2>
                  {data.stays?.length > 0 ? (
                    <div className="space-y-3">
                      {data.stays.map((stay) => (
                        <StayCard
                          key={stay._id}
                          stay={stay}
                          nights={nightsCount}
                          travellers={travellersCount}
                          selected={selectedStay?._id === stay._id}
                          onSelect={setSelectedStay}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No stays match your filters"
                      description="Increase max nightly budget or remove some amenity filters."
                    />
                  )}
                </section>
              )}

              {/* Spots Section */}
              {(activeTab === 'all' || activeTab === 'spots') && (
                <section aria-label="Attractions and spots" className="space-y-3">
                  <h2 className="font-display text-xl font-bold text-ink-900 dark:text-sand-100">
                    Sightseeing &amp; Local Spots
                  </h2>
                  {data.spots?.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {data.spots.map((spot) => (
                        <SpotCard key={spot._id} spot={spot} />
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No spots match this category"
                      description="Select All activities in the filter panel to see every spot."
                    />
                  )}
                </section>
              )}

              {data.destination ? (
                <ReviewsSection
                  targetType="destination"
                  targetId={data.destination._id}
                  targetName={data.destination.name}
                />
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
