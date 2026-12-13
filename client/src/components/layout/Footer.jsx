import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-sand-200 bg-sand-100/70 py-10 dark:border-obsidian-800 dark:bg-obsidian-900/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
            <span className="font-display text-lg font-bold text-ink-900 dark:text-sand-100">
              TripMate
            </span>
          </div>
          <p className="mt-1.5 text-sm text-ink-500 dark:text-sand-300">
            All-in-one MERN trip planner with budget itineraries, OpenStreetMap routes, and voice AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm text-ink-700 dark:text-sand-300">
          <Link to="/" className="hover:text-terracotta-600 dark:hover:text-terracotta-500">
            Home
          </Link>
          <Link to="/results" className="hover:text-terracotta-600 dark:hover:text-terracotta-500">
            Search Trips
          </Link>
          <Link to="/itinerary" className="hover:text-terracotta-600 dark:hover:text-terracotta-500">
            Itinerary
          </Link>
          <Link to="/my-trips" className="hover:text-terracotta-600 dark:hover:text-terracotta-500">
            My Trips
          </Link>
        </div>
      </div>
    </footer>
  );
}
