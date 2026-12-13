import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Compass, Users } from 'lucide-react';
import { tripApi } from '../api/endpoints';
import { DestinationSkeletonGrid, ErrorBanner } from '../components/common/StateFeedback';
import { ItineraryMap } from '../components/itinerary/ItineraryMap';

export function SharedTripPage() {
  const { shareToken } = useParams();
  const [trip, setTrip] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setStatus('loading');
    tripApi
      .getShared(shareToken)
      .then((res) => {
        setTrip(res.trip);
        setStatus('success');
      })
      .catch((err) => {
        setErrorMessage(err.message || 'Shared trip link is unavailable.');
        setStatus('error');
      });
  }, [shareToken]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {status === 'loading' ? <DestinationSkeletonGrid count={2} /> : null}
      {status === 'error' ? <ErrorBanner title="Shared Trip Unavailable" message={errorMessage} /> : null}

      {status === 'success' && trip ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-sand-200 bg-white p-6 dark:border-obsidian-800 dark:bg-obsidian-900">
            <span className="inline-flex items-center gap-1 rounded-full bg-coastal-600/10 px-3 py-1 text-xs font-semibold text-coastal-600 dark:bg-coastal-400/15 dark:text-coastal-400">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Shared TripMate Plan · By {trip.user?.name || 'Traveler'}
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink-900 dark:text-sand-100">
              {trip.title}
            </h1>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-ink-500 dark:text-sand-300">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {trip.startDate} to {trip.endDate}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> {trip.travellers} travellers
              </span>
              <span>
                Est. Total: <strong>₹{Number(trip.budgetBreakdown?.grandTotal || trip.totalBudget).toLocaleString('en-IN')}</strong>
              </span>
            </div>
          </div>

          <ItineraryMap
            destination={trip.destination}
            days={trip.days}
            selectedStay={trip.selectedStay}
          />

          <div className="space-y-4">
            {trip.days?.map((day) => (
              <section
                key={day.dayNumber}
                className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900"
              >
                <h2 className="font-display text-lg font-bold">
                  Day {day.dayNumber}: {day.theme} ({day.date})
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-ink-700 dark:text-sand-200">
                  {day.items?.map((item, idx) => (
                    <li key={idx} className="rounded-xl bg-sand-50 px-3.5 py-2 dark:bg-obsidian-950">
                      <strong>{item.startTime}</strong> · {item.title}{' '}
                      <span className="text-xs text-ink-500">
                        ({item.entryFee > 0 ? `₹${item.entryFee}` : 'Free'})
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="text-center">
            <Link
              to="/"
              className="inline-flex rounded-xl bg-terracotta-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Plan Your Own Trip on TripMate
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
