import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookmarkCheck, Calendar, Loader2, RefreshCw, Sparkles, Users } from 'lucide-react';
import { destinationApi, itineraryApi, tripApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { DestinationSkeletonGrid, ErrorBanner } from '../components/common/StateFeedback';
import { BudgetBreakdownCard } from '../components/itinerary/BudgetBreakdownCard';
import { DayTimeline } from '../components/itinerary/DayTimeline';
import { ItineraryMap } from '../components/itinerary/ItineraryMap';

function getDefaultDates() {
  const start = new Date();
  start.setDate(start.getDate() + 7);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

export function ItineraryPage() {
  const { isAuthenticated, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const defaults = useMemo(() => getDefaultDates(), []);

  const paramsConfig = useMemo(
    () => ({
      destination: searchParams.get('destination') || 'munnar',
      fromCity: searchParams.get('from') || 'Chennai',
      startDate: searchParams.get('startDate') || defaults.startDate,
      endDate: searchParams.get('endDate') || defaults.endDate,
      travellers: Number(searchParams.get('travellers')) || 2,
      totalBudget: Number(searchParams.get('budget')) || 15000,
      pace: searchParams.get('pace') || 'balanced',
      transportId: searchParams.get('transportId') || undefined,
      stayId: searchParams.get('stayId') || undefined,
    }),
    [searchParams, defaults]
  );

  const [controls, setControls] = useState(paramsConfig);
  const [destinationsList, setDestinationsList] = useState([]);
  const [itinerary, setItinerary] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [recalculating, setRecalculating] = useState(false);
  const [savingTrip, setSavingTrip] = useState(false);
  const [focusedSpotTitle, setFocusedSpotTitle] = useState('');

  useEffect(() => {
    setControls(paramsConfig);
  }, [paramsConfig]);

  useEffect(() => {
    destinationApi
      .list()
      .then((res) => setDestinationsList(res.destinations || []))
      .catch(() => {});
  }, []);

  const loadItinerary = useCallback(
    async (signal) => {
      setStatus('loading');
      setErrorMessage('');
      try {
        const res = await itineraryApi.generate(paramsConfig, signal);
        setItinerary(res.itinerary);
        const firstTitle = res.itinerary?.days?.[0]?.items?.[0]?.title || '';
        setFocusedSpotTitle(firstTitle);
        setStatus('success');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setErrorMessage(err.message || 'Unable to generate itinerary.');
        setStatus('error');
      }
    },
    [paramsConfig]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadItinerary(controller.signal);
    return () => controller.abort();
  }, [loadItinerary]);

  async function syncRecalculation(nextDays, nextTransport, nextStay) {
    if (!itinerary) return;
    setRecalculating(true);
    try {
      const updated = await itineraryApi.recalculate({
        totalBudget: itinerary.totalBudget,
        travellers: itinerary.travellers,
        nights: itinerary.nights,
        selectedTransport: nextTransport
          ? { _id: nextTransport._id, samplePrice: nextTransport.samplePrice }
          : null,
        selectedStay: nextStay
          ? {
              _id: nextStay._id,
              pricePerNight: nextStay.pricePerNight,
              maxGuestsPerRoom: nextStay.maxGuestsPerRoom,
            }
          : null,
        days: nextDays,
      });

      setItinerary((prev) => ({
        ...prev,
        selectedTransport: nextTransport,
        selectedStay: nextStay,
        stayRooms: updated.stayRooms,
        days: updated.days,
        budgetBreakdown: updated.budgetBreakdown,
      }));
    } catch (err) {
      setErrorMessage(err.message || 'Failed to recalculate budget.');
    } finally {
      setRecalculating(false);
    }
  }

  function handleReorderSpot(dayNumber, fromIdx, toIdx) {
    if (!itinerary) return;
    const nextDays = itinerary.days.map((day) => {
      if (day.dayNumber !== dayNumber) return day;
      const items = [...day.items];
      const [moved] = items.splice(fromIdx, 1);
      items.splice(toIdx, 0, moved);
      return { ...day, items };
    });
    syncRecalculation(nextDays, itinerary.selectedTransport, itinerary.selectedStay);
  }

  function handleRemoveSpot(dayNumber, itemIdx) {
    if (!itinerary) return;
    const nextDays = itinerary.days.map((day) => {
      if (day.dayNumber !== dayNumber) return day;
      const items = day.items.filter((_, i) => i !== itemIdx);
      return { ...day, items };
    });
    syncRecalculation(nextDays, itinerary.selectedTransport, itinerary.selectedStay);
  }

  function handleAddSpot(dayNumber, spot) {
    if (!itinerary) return;
    const newItem = {
      spotId: spot._id,
      title: spot.name,
      category: spot.category,
      timeSlot: spot.bestTimeOfDay === 'any' ? 'afternoon' : spot.bestTimeOfDay,
      startTime: '15:00',
      durationMins: spot.avgDurationMins || 90,
      entryFee: spot.entryFee || 0,
      estimatedCost: spot.entryFee || 0,
      coordinates: spot.coordinates,
      notes: spot.description || '',
    };

    const nextDays = itinerary.days.map((day) => {
      if (day.dayNumber !== dayNumber) return day;
      return { ...day, items: [...day.items, newItem] };
    });
    setFocusedSpotTitle(spot.name);
    syncRecalculation(nextDays, itinerary.selectedTransport, itinerary.selectedStay);
  }

  function handleRegenerateSubmit(e) {
    e.preventDefault();
    const next = new URLSearchParams({
      destination: controls.destination,
      from: controls.fromCity,
      startDate: controls.startDate,
      endDate: controls.endDate,
      travellers: String(controls.travellers),
      budget: String(controls.totalBudget),
      pace: controls.pace,
    });
    setSearchParams(next);
  }

  async function handleSaveTrip() {
    if (!itinerary) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }

    setSavingTrip(true);
    setErrorMessage('');
    try {
      const res = await tripApi.create(token, {
        title: itinerary.title,
        fromCity: itinerary.fromCity,
        destinationId: itinerary.destination._id,
        startDate: itinerary.startDate,
        endDate: itinerary.endDate,
        nights: itinerary.nights,
        travellers: itinerary.travellers,
        totalBudget: itinerary.totalBudget,
        budgetTier: itinerary.budgetTier,
        selectedTransport: itinerary.selectedTransport,
        selectedStay: itinerary.selectedStay,
        days: itinerary.days,
        budgetBreakdown: itinerary.budgetBreakdown,
      });
      navigate(`/my-trips?tripId=${res.trip._id}`);
    } catch (err) {
      setErrorMessage(err.message || 'Could not save trip.');
    } finally {
      setSavingTrip(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top Planner Controls */}
      <form
        onSubmit={handleRegenerateSubmit}
        className="rounded-2xl border border-sand-200 bg-white p-4 shadow-sm dark:border-obsidian-800 dark:bg-obsidian-900"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          <div>
            <label htmlFor="itin-dest" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
              Destination
            </label>
            <select
              id="itin-dest"
              value={controls.destination}
              onChange={(e) => setControls((p) => ({ ...p, destination: e.target.value }))}
              className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-1.5 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
            >
              {destinationsList.length > 0 ? (
                destinationsList.map((d) => (
                  <option key={d._id} value={d.slug}>
                    {d.name} ({d.state})
                  </option>
                ))
              ) : (
                <option value={controls.destination}>{controls.destination}</option>
              )}
            </select>
          </div>

          <div>
            <label htmlFor="itin-from" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
              From
            </label>
            <input
              id="itin-from"
              type="text"
              value={controls.fromCity}
              onChange={(e) => setControls((p) => ({ ...p, fromCity: e.target.value }))}
              className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-1.5 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
            />
          </div>

          <div>
            <label htmlFor="itin-start" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
              Start
            </label>
            <input
              id="itin-start"
              type="date"
              value={controls.startDate}
              onChange={(e) => setControls((p) => ({ ...p, startDate: e.target.value }))}
              className="w-full rounded-xl border border-sand-200 bg-sand-50 px-2.5 py-1.5 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
            />
          </div>

          <div>
            <label htmlFor="itin-end" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
              End
            </label>
            <input
              id="itin-end"
              type="date"
              value={controls.endDate}
              min={controls.startDate}
              onChange={(e) => setControls((p) => ({ ...p, endDate: e.target.value }))}
              className="w-full rounded-xl border border-sand-200 bg-sand-50 px-2.5 py-1.5 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
            />
          </div>

          <div>
            <label htmlFor="itin-budget" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
              Budget (₹)
            </label>
            <input
              id="itin-budget"
              type="number"
              min="1000"
              step="500"
              value={controls.totalBudget}
              onChange={(e) => setControls((p) => ({ ...p, totalBudget: Number(e.target.value) }))}
              className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-1.5 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
            />
          </div>

          <div>
            <label htmlFor="itin-pace" className="mb-1 block text-[11px] font-semibold uppercase text-ink-500 dark:text-sand-300">
              Pace · {controls.travellers} Pax
            </label>
            <div className="flex gap-1.5">
              <select
                id="itin-pace"
                value={controls.pace}
                onChange={(e) => setControls((p) => ({ ...p, pace: e.target.value }))}
                className="w-full rounded-xl border border-sand-200 bg-sand-50 px-2 py-1.5 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
              >
                <option value="relaxed">Relaxed</option>
                <option value="balanced">Balanced</option>
                <option value="packed">Packed</option>
              </select>
              <input
                aria-label="Travellers count"
                type="number"
                min="1"
                max="20"
                value={controls.travellers}
                onChange={(e) =>
                  setControls((p) => ({ ...p, travellers: Number(e.target.value) || 1 }))
                }
                className="w-16 rounded-xl border border-sand-200 bg-sand-50 px-2 py-1.5 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
              />
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-terracotta-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-terracotta-700 dark:bg-terracotta-500 dark:text-obsidian-950"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Generate
            </button>
          </div>
        </div>
      </form>

      {/* Content */}
      <div className="mt-6">
        {status === 'loading' ? <DestinationSkeletonGrid count={3} /> : null}

        {status === 'error' ? (
          <ErrorBanner
            title="Could not build itinerary"
            message={errorMessage}
            onRetry={() => loadItinerary()}
          />
        ) : null}

        {status === 'success' && itinerary ? (
          <div className="space-y-6">
            {/* Title Header */}
            <div className="flex flex-col gap-4 rounded-2xl border border-sand-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between dark:border-obsidian-800 dark:bg-obsidian-900">
              <div>
                <Link
                  to={`/results?from=${encodeURIComponent(itinerary.fromCity)}&to=${encodeURIComponent(itinerary.destination.name)}&startDate=${itinerary.startDate}&endDate=${itinerary.endDate}&travellers=${itinerary.travellers}&budget=${itinerary.totalBudget}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-coastal-600 hover:underline dark:text-coastal-400"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Back to Stays &amp; Transit Results
                </Link>
                <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 sm:text-3xl dark:text-sand-100">
                  {itinerary.title}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-ink-500 dark:text-sand-300">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {itinerary.startDate} to {itinerary.endDate} ({itinerary.daysCount} days ·{' '}
                    {itinerary.nights} nights)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {itinerary.travellers} travellers · From {itinerary.fromCity}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start">
                <button
                  type="button"
                  onClick={() => loadItinerary()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sand-200 bg-sand-50 px-4 py-2 text-xs font-semibold text-ink-900 hover:bg-sand-100 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset Plan
                </button>
                <button
                  type="button"
                  disabled={savingTrip}
                  onClick={handleSaveTrip}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-coastal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-coastal-700 disabled:opacity-60 dark:bg-coastal-400 dark:text-obsidian-950"
                >
                  {savingTrip ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  Save to My Trips
                </button>
              </div>
            </div>

            {/* Two-column Timeline + Map/Budget */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <DayTimeline
                  days={itinerary.days}
                  travellers={itinerary.travellers}
                  availableSpots={itinerary.availableSpots}
                  focusedSpotTitle={focusedSpotTitle}
                  onFocusSpot={setFocusedSpotTitle}
                  onReorderSpot={handleReorderSpot}
                  onRemoveSpot={handleRemoveSpot}
                  onAddSpot={handleAddSpot}
                />
              </div>

              <div className="space-y-6 lg:col-span-5">
                <div className="space-y-6 lg:sticky lg:top-20">
                  <ItineraryMap
                    destination={itinerary.destination}
                    days={itinerary.days}
                    selectedStay={itinerary.selectedStay}
                    focusedSpotTitle={focusedSpotTitle}
                  />

                  <BudgetBreakdownCard
                    totalBudget={itinerary.totalBudget}
                    travellers={itinerary.travellers}
                    nights={itinerary.nights}
                    stayRooms={itinerary.stayRooms}
                    budgetTier={itinerary.budgetTier}
                    budgetBreakdown={itinerary.budgetBreakdown}
                    selectedTransport={itinerary.selectedTransport}
                    selectedStay={itinerary.selectedStay}
                    availableTransports={itinerary.availableTransports}
                    availableStays={itinerary.availableStays}
                    recalculating={recalculating}
                    onSelectTransport={(nextTransport) =>
                      syncRecalculation(
                        itinerary.days,
                        nextTransport,
                        itinerary.selectedStay
                      )
                    }
                    onSelectStay={(nextStay) =>
                      syncRecalculation(
                        itinerary.days,
                        itinerary.selectedTransport,
                        nextStay
                      )
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
