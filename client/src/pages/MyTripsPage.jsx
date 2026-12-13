import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Compass, Plus, Trash2, Users } from 'lucide-react';
import { tripApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { DestinationSkeletonGrid, EmptyState, ErrorBanner } from '../components/common/StateFeedback';
import { ImageUploader } from '../components/common/ImageUploader';
import { SamplePriceBadge } from '../components/common/SamplePriceBadge';
import { ItineraryMap } from '../components/itinerary/ItineraryMap';
import { ExpenseSplitter } from '../components/trips/ExpenseSplitter';
import { RazorpayCheckoutButton } from '../components/trips/RazorpayCheckoutButton';
import { ShareTripCard } from '../components/trips/ShareTripModal';

export function MyTripsPage() {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [trips, setTrips] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // overview | expenses | share

  const selectedId = searchParams.get('tripId');

  const fetchTrips = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const res = await tripApi.list(token);
      const list = res.trips || [];
      setTrips(list);
      setStatus(list.length > 0 ? 'success' : 'empty');
    } catch (err) {
      setErrorMessage(err.message || 'Could not load your saved trips.');
      setStatus('error');
    }
  }, [token]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const activeTrip =
    trips.find((t) => t._id === selectedId) || trips[0] || null;

  function handleTripUpdated(updatedTrip) {
    setTrips((prev) =>
      prev.map((item) => (item._id === updatedTrip._id ? updatedTrip : item))
    );
  }

  async function handleDeleteTrip(tripId) {
    try {
      await tripApi.remove(token, tripId);
      const remaining = trips.filter((t) => t._id !== tripId);
      setTrips(remaining);
      if (remaining.length === 0) setStatus('empty');
      if (selectedId === tripId) {
        setSearchParams({});
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to delete trip.');
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl dark:text-sand-100">
            My Trips &amp; Expense Split
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-sand-300">
            Manage saved itineraries, split shared bills with friends, share public links, or test-book.
          </p>
        </div>

        <Link
          to="/itinerary"
          className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-terracotta-700 dark:bg-terracotta-500 dark:text-obsidian-950"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Plan New Trip
        </Link>
      </div>

      {status === 'loading' ? <DestinationSkeletonGrid count={3} /> : null}

      {status === 'error' ? (
        <ErrorBanner title="Failed to load trips" message={errorMessage} onRetry={fetchTrips} />
      ) : null}

      {status === 'empty' ? (
        <EmptyState
          title="No saved trips yet"
          description="Generate a budget itinerary and click 'Save to My Trips' to unlock expense splitting, sharing, and test checkout."
          action={
            <Link
              to="/itinerary"
              className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Build Your First Itinerary
            </Link>
          }
        />
      ) : null}

      {status === 'success' && activeTrip ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Trip Selector List */}
          <aside className="space-y-3 lg:col-span-4">
            {trips.map((trip) => {
              const isSelected = trip._id === activeTrip._id;
              return (
                <div
                  key={trip._id}
                  className={`rounded-2xl border p-4 transition ${
                    isSelected
                      ? 'border-terracotta-600 bg-terracotta-600/5 dark:border-terracotta-500 dark:bg-terracotta-500/10'
                      : 'border-sand-200 bg-white dark:border-obsidian-800 dark:bg-obsidian-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSearchParams({ tripId: trip._id })}
                      className="flex-1 text-left"
                    >
                      <span className="inline-block rounded-full bg-coastal-600/10 px-2 py-0.5 text-[10px] font-bold uppercase text-coastal-600 dark:bg-coastal-400/15 dark:text-coastal-400">
                        {trip.status}
                      </span>
                      <h2 className="mt-1 font-display text-lg font-bold text-ink-900 dark:text-sand-100">
                        {trip.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-ink-500 dark:text-sand-300">
                        {trip.fromCity} → {trip.destination?.name}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-ink-700 dark:text-sand-300">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {trip.startDate}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3 w-3" /> {trip.travellers} pax
                        </span>
                        <span className="font-semibold">
                          ₹{Number(trip.budgetBreakdown?.grandTotal || trip.totalBudget).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteTrip(trip._id)}
                      aria-label={`Delete ${trip.title}`}
                      className="rounded-lg p-1.5 text-terracotta-700 hover:bg-terracotta-600/10 dark:text-terracotta-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </aside>

          {/* Active Trip Details */}
          <div className="space-y-5 lg:col-span-8">
            <div className="flex flex-wrap gap-2 border-b border-sand-200 pb-3 dark:border-obsidian-800" role="tablist">
              {[
                { id: 'overview', label: 'Itinerary & Map' },
                { id: 'expenses', label: `Expense Split (${activeTrip.expenses?.length || 0})` },
                { id: 'share', label: 'Book & Share' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    activeTab === tab.id
                      ? 'bg-ink-900 text-sand-50 dark:bg-sand-100 dark:text-obsidian-950'
                      : 'bg-sand-100 text-ink-700 hover:bg-sand-200 dark:bg-obsidian-900 dark:text-sand-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'overview' ? (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-sand-200 bg-white p-4 dark:border-obsidian-800 dark:bg-obsidian-900">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase text-ink-500 dark:text-sand-300">
                        Selected Transit
                      </span>
                      <SamplePriceBadge />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold">
                      {activeTrip.selectedTransport?.operator
                        ? `${activeTrip.selectedTransport.mode?.toUpperCase()} · ${activeTrip.selectedTransport.operator}`
                        : 'No transit attached'}
                    </p>
                    <p className="text-xs text-ink-500 dark:text-sand-300">
                      Est. ₹{Number(activeTrip.budgetBreakdown?.transportTotal || 0).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-sand-200 bg-white p-4 dark:border-obsidian-800 dark:bg-obsidian-900">
                    <span className="text-xs font-semibold uppercase text-ink-500 dark:text-sand-300">
                      Selected Stay
                    </span>
                    <p className="mt-1.5 text-sm font-semibold">
                      {activeTrip.selectedStay?.name || 'No stay attached'}
                    </p>
                    <p className="text-xs text-ink-500 dark:text-sand-300">
                      Est. ₹{Number(activeTrip.budgetBreakdown?.stayTotal || 0).toLocaleString('en-IN')} ({activeTrip.nights} nights)
                    </p>
                  </div>
                </div>

                <ItineraryMap
                  destination={activeTrip.destination}
                  days={activeTrip.days}
                  selectedStay={activeTrip.selectedStay}
                />

                <div className="space-y-3">
                  {activeTrip.days?.map((day) => (
                    <div
                      key={day.dayNumber}
                      className="rounded-2xl border border-sand-200 bg-white p-4 dark:border-obsidian-800 dark:bg-obsidian-900"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-ink-900 dark:text-sand-100">
                          Day {day.dayNumber}: {day.theme}
                        </h3>
                        <span className="text-xs font-bold">
                          ₹{Number(day.dayTotalCost || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <ul className="mt-2 space-y-1 text-xs text-ink-700 dark:text-sand-300">
                        {day.items?.map((item, idx) => (
                          <li key={idx}>
                            • <strong>{item.startTime}</strong> — {item.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Trip Memories Gallery (AWS S3 Presigned Uploads) */}
                <section className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-ink-900 dark:text-sand-100">
                        Trip Photos ({activeTrip.photos?.length || 0})
                      </h3>
                      <p className="text-xs text-ink-500 dark:text-sand-300">
                        Direct browser-to-S3 uploads via presigned URLs.
                      </p>
                    </div>
                    <ImageUploader
                      folder="trips"
                      label="Add Trip Photo"
                      onUploaded={async ({ url, s3Key }) => {
                        const res = await tripApi.addPhoto(token, activeTrip._id, {
                          url,
                          s3Key,
                          caption: activeTrip.title,
                        });
                        handleTripUpdated(res.trip);
                      }}
                    />
                  </div>

                  {activeTrip.photos?.length > 0 ? (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {activeTrip.photos.map((photo) => (
                        <div
                          key={photo._id}
                          className="group relative overflow-hidden rounded-xl border border-sand-200 dark:border-obsidian-800"
                        >
                          <img
                            src={photo.url}
                            alt={photo.caption || activeTrip.title}
                            className="h-32 w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await tripApi.deletePhoto(
                                token,
                                activeTrip._id,
                                photo._id
                              );
                              handleTripUpdated(res.trip);
                            }}
                            aria-label="Delete trip photo"
                            className="absolute right-2 top-2 rounded-lg bg-obsidian-950/75 p-1 text-white opacity-90 hover:bg-terracotta-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </section>
              </div>
            ) : null}

            {activeTab === 'expenses' ? (
              <ExpenseSplitter trip={activeTrip} onTripUpdated={handleTripUpdated} />
            ) : null}

            {activeTab === 'share' ? (
              <div className="space-y-5">
                <ShareTripCard trip={activeTrip} onShareUpdated={handleTripUpdated} />
                <RazorpayCheckoutButton
                  trip={activeTrip}
                  onBookingComplete={() =>
                    handleTripUpdated({ ...activeTrip, status: 'booked' })
                  }
                />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
