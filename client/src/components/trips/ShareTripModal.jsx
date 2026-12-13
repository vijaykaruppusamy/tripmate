import { useState } from 'react';
import { Check, Copy, Globe, Lock, Share2 } from 'lucide-react';
import { tripApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';

export function ShareTripCard({ trip, onShareUpdated }) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const shareUrl = trip.shareToken
    ? `${window.location.origin}/trips/shared/${trip.shareToken}`
    : '';

  async function handleToggleShare() {
    setLoading(true);
    setError('');
    try {
      const res = await tripApi.toggleShare(token, trip._id, !trip.isPublic);
      onShareUpdated({
        ...trip,
        isPublic: res.isPublic,
        shareToken: res.shareToken,
      });
    } catch (err) {
      setError(err.message || 'Could not update share settings.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-coastal-600/10 text-coastal-600 dark:bg-coastal-400/15 dark:text-coastal-400">
            <Share2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-semibold text-ink-900 dark:text-sand-100">
              Share Read-Only Itinerary
            </h3>
            <p className="text-xs text-ink-500 dark:text-sand-300">
              {trip.isPublic
                ? 'Anyone with this link can view your itinerary and map.'
                : 'Currently private. Enable sharing to generate a public link.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleToggleShare}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            trip.isPublic
              ? 'border border-sand-200 bg-sand-50 text-ink-900 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100'
              : 'bg-coastal-600 text-white hover:bg-coastal-700 dark:bg-coastal-400 dark:text-obsidian-950'
          }`}
        >
          {trip.isPublic ? (
            <>
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Make Private
            </>
          ) : (
            <>
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              Enable Public Link
            </>
          )}
        </button>
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
          {error}
        </p>
      ) : null}

      {trip.isPublic && shareUrl ? (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Shareable trip URL"
            className="flex-1 rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs text-ink-900 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-700 dark:bg-terracotta-500 dark:text-obsidian-950"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Link'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
