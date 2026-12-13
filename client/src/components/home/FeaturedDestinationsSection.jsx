import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Star } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { userApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { DestinationSkeletonGrid, EmptyState, ErrorBanner } from '../common/StateFeedback';

const CATEGORIES = ['all', 'hills', 'beach', 'heritage', 'spiritual'];

export function FeaturedDestinationsSection() {
  const { isAuthenticated, token, user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'empty' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  async function handleToggleWishlist(destId) {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await userApi.toggleWishlist(token, destId);
      updateUser({ ...user, wishlist: res.wishlist });
    } catch {
      // ignore transient error
    }
  }

  const fetchFeatured = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const data = await apiRequest('/destinations/featured');
      const items = data?.destinations || [];
      setDestinations(items);
      setStatus(items.length > 0 ? 'success' : 'empty');
    } catch (err) {
      setErrorMessage(
        err.message || 'Could not reach the TripMate destination catalog right now.'
      );
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    fetchFeatured();
  }, [fetchFeatured]);

  const filtered =
    selectedCategory === 'all'
      ? destinations
      : destinations.filter((item) => item.categories?.includes(selectedCategory));

  return (
    <section id="destinations" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-coastal-600 dark:text-coastal-400">
            Live Database Catalog
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink-900 sm:text-3xl dark:text-sand-100">
            Featured Indian Getaways
          </h2>
          <p className="mt-1.5 text-sm text-ink-500 dark:text-sand-300">
            Loaded directly from MongoDB Atlas with verified spots, stays, and daily budget estimates.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter featured destinations">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              aria-pressed={selectedCategory === category}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                selectedCategory === category
                  ? 'bg-ink-900 text-sand-50 dark:bg-sand-100 dark:text-obsidian-950'
                  : 'border border-sand-200 bg-white text-ink-700 hover:bg-sand-100 dark:border-obsidian-800 dark:bg-obsidian-900 dark:text-sand-300 dark:hover:bg-obsidian-800'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {status === 'loading' ? <DestinationSkeletonGrid count={3} /> : null}

      {status === 'error' ? (
        <ErrorBanner
          title="Database destinations unavailable"
          message={errorMessage}
          onRetry={fetchFeatured}
        />
      ) : null}

      {status === 'empty' ? (
        <EmptyState
          title="No destinations seeded yet"
          description="Your MongoDB Atlas connection is active, and featured destinations will appear here as soon as the catalog is seeded in Phase 2."
        />
      ) : null}

      {status === 'success' && filtered.length === 0 ? (
        <EmptyState
          title={`No ${selectedCategory} destinations found`}
          description="Try switching the category filter above to explore other featured routes."
          action={
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="rounded-xl bg-terracotta-600 px-4 py-2 text-sm font-semibold text-white hover:bg-terracotta-700"
            >
              Show all destinations
            </button>
          }
        />
      ) : null}

      {status === 'success' && filtered.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dest) => (
            <article
              key={dest._id || dest.slug}
              className="group overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-warm dark:border-obsidian-800 dark:bg-obsidian-900"
            >
              <div className="relative h-48 overflow-hidden bg-gradient-to-br from-coastal-600/20 via-sand-100 to-terracotta-600/20 dark:from-coastal-400/20 dark:via-obsidian-850 dark:to-terracotta-500/20">
                {dest.coverImage?.url ? (
                  <img
                    src={dest.coverImage.url}
                    alt={dest.coverImage.alt || dest.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : null}
                <button
                  type="button"
                  onClick={() => handleToggleWishlist(dest._id)}
                  aria-label={`Save ${dest.name} to wishlist`}
                  className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-obsidian-950/75 text-white backdrop-blur transition hover:scale-105"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      (user?.wishlist || []).some((id) => String(id) === String(dest._id))
                        ? 'fill-terracotta-500 text-terracotta-500'
                        : 'text-white'
                    }`}
                  />
                </button>
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-obsidian-950/80 px-2.5 py-1 text-xs font-semibold text-sand-100 backdrop-blur">
                  <Star className="h-3.5 w-3.5 fill-saffron-400 text-saffron-400" aria-hidden="true" />
                  {dest.avgRating?.toFixed(1) || '4.6'}
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-coastal-600 dark:text-coastal-400">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dest.state}</span>
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-ink-900 dark:text-sand-100">
                  {dest.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-ink-500 dark:text-sand-300">
                  {dest.tagline || dest.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-sand-100 pt-3.5 dark:border-obsidian-800">
                  <span className="text-xs font-medium text-ink-500 dark:text-sand-300">
                    From{' '}
                    <strong className="text-sm text-ink-900 dark:text-sand-100">
                      ₹{dest.estimatedDailyBudget?.budget?.toLocaleString('en-IN') || '1,800'}/day
                    </strong>
                  </span>
                  <Link
                    to={`/results?to=${encodeURIComponent(dest.name)}`}
                    className="text-sm font-semibold text-terracotta-600 hover:text-terracotta-700 dark:text-terracotta-500"
                  >
                    Plan trip →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
