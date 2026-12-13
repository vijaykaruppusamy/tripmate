import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, MessageSquarePlus, Star, Trash2 } from 'lucide-react';
import { reviewApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { ImageUploader } from '../common/ImageUploader';

export function ReviewsSection({ targetType = 'destination', targetId, targetName }) {
  const { isAuthenticated, token, user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    if (!targetId) return;
    setLoading(true);
    setError('');
    try {
      const params =
        targetType === 'destination' ? { destinationId: targetId } : { stayId: targetId };
      const res = await reviewApi.list(params);
      setReviews(res.reviews || []);
    } catch (err) {
      setError(err.message || 'Could not load reviews.');
    } finally {
      setLoading(false);
    }
  }, [targetType, targetId]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!comment.trim() || comment.trim().length < 5) {
      setError('Please write at least 5 characters for your review.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await reviewApi.create(token, {
        targetType,
        ...(targetType === 'destination' ? { destinationId: targetId } : { stayId: targetId }),
        rating,
        title: title.trim(),
        comment: comment.trim(),
        photos,
      });
      setTitle('');
      setComment('');
      setPhotos([]);
      await loadReviews();
    } catch (err) {
      setError(err.message || 'Could not submit review.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(reviewId) {
    try {
      await reviewApi.remove(token, reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
    } catch (err) {
      setError(err.message || 'Failed to delete review.');
    }
  }

  return (
    <section
      aria-label={`Traveler reviews for ${targetName}`}
      className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-ink-900 dark:text-sand-100">
            Traveler Reviews · {targetName}
          </h2>
          <p className="text-xs text-ink-500 dark:text-sand-300">
            Verified experiences from TripMate travelers ({reviews.length})
          </p>
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-3 rounded-xl bg-terracotta-600/10 px-3 py-2 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
          {error}
        </p>
      ) : null}

      {/* Review Form */}
      {isAuthenticated ? (
        <form
          onSubmit={handleSubmit}
          className="mt-4 rounded-xl border border-sand-200 bg-sand-50/80 p-4 dark:border-obsidian-800 dark:bg-obsidian-950"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-900 dark:text-sand-100">
              <MessageSquarePlus className="h-4 w-4 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
              Share your experience
            </span>
            <div className="flex items-center gap-1" role="group" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5`}
                  className="p-0.5"
                >
                  <Star
                    className={`h-4 w-4 ${
                      star <= rating
                        ? 'fill-saffron-400 text-saffron-400'
                        : 'text-sand-300 dark:text-obsidian-800'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short headline (optional)"
              className="rounded-xl border border-sand-200 bg-white px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-900"
            />
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What stood out about spots, food, or stays?"
              className="rounded-xl border border-sand-200 bg-white px-3 py-2 text-xs sm:col-span-2 dark:border-obsidian-800 dark:bg-obsidian-900"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <ImageUploader
              folder="reviews"
              label={`Attach Photo (${photos.length})`}
              onUploaded={({ url, s3Key }) =>
                setPhotos((prev) => [...prev, { url, s3Key }])
              }
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-700 disabled:opacity-60 dark:bg-terracotta-500 dark:text-obsidian-950"
            >
              {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              Post Review
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-sand-200 px-4 py-3 text-xs text-ink-500 dark:border-obsidian-800 dark:text-sand-300">
          <Link to="/login" className="font-semibold text-terracotta-600 hover:underline dark:text-terracotta-500">
            Sign in
          </Link>{' '}
          to write or manage a review for {targetName}.
        </p>
      )}

      {/* Review List */}
      <div className="mt-4 space-y-3">
        {loading ? (
          <p className="text-xs text-ink-500">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="text-xs text-ink-500 dark:text-sand-300">
            No traveler reviews yet. Be the first to review {targetName}!
          </p>
        ) : (
          reviews.map((rev) => {
            const canDelete =
              isAuthenticated &&
              (String(rev.user?._id) === String(user?.id) || user?.role === 'admin');
            return (
              <article
                key={rev._id}
                className="rounded-xl border border-sand-100 bg-sand-50/60 p-3.5 dark:border-obsidian-800 dark:bg-obsidian-950"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-ink-900 dark:text-sand-100">
                        {rev.user?.name || 'Traveler'}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-saffron-600 dark:text-saffron-400">
                        <Star className="h-3.5 w-3.5 fill-saffron-400 text-saffron-400" />
                        {rev.rating}
                      </span>
                    </div>
                    {rev.title ? (
                      <h3 className="mt-1 text-sm font-semibold text-ink-900 dark:text-sand-100">
                        {rev.title}
                      </h3>
                    ) : null}
                    <p className="mt-1 text-xs leading-relaxed text-ink-700 dark:text-sand-300">
                      {rev.comment}
                    </p>
                    {rev.photos?.length > 0 ? (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {rev.photos.map((photo, pIdx) => (
                          <img
                            key={pIdx}
                            src={photo.url}
                            alt={`Review photo ${pIdx + 1}`}
                            className="h-16 w-20 rounded-lg border border-sand-200 object-cover dark:border-obsidian-800"
                          />
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {canDelete ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(rev._id)}
                      aria-label="Delete review"
                      className="rounded-lg p-1.5 text-terracotta-700 hover:bg-terracotta-600/10 dark:text-terracotta-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
