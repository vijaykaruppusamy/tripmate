import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CreditCard, Heart, Loader2, Save, Trash2, User } from 'lucide-react';
import { bookingApi, userApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { ImageUploader } from '../components/common/ImageUploader';

export function ProfilePage() {
  const { token, user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'en-IN');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [wishlist, setWishlist] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setName(user?.name || '');
    setPreferredLanguage(user?.preferredLanguage || 'en-IN');
  }, [user]);

  useEffect(() => {
    if (!token) return;
    Promise.all([userApi.getWishlist(token), bookingApi.list(token)])
      .then(([wishRes, bookRes]) => {
        setWishlist(wishRes.wishlist || []);
        setBookings(bookRes.bookings || []);
      })
      .catch((err) => setError(err.message || 'Could not load profile details.'));
  }, [token]);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedNotice(false);
    try {
      const res = await userApi.updateProfile(token, {
        name: name.trim(),
        preferredLanguage,
      });
      updateUser(res.user);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setError(err.message || 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveWishlist(destId) {
    try {
      const res = await userApi.toggleWishlist(token, destId);
      setWishlist((prev) => prev.filter((item) => item._id !== destId));
      updateUser({ ...user, wishlist: res.wishlist });
    } catch {
      // ignore
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl dark:text-sand-100">
          Traveler Profile
        </h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-sand-300">
          Manage your profile, preferred voice language, saved wishlist, and test-mode bookings.
        </p>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl bg-terracotta-600/10 px-4 py-3 text-sm text-terracotta-700 dark:text-terracotta-500">
          {error}
        </p>
      ) : null}

      {/* Profile Edit Card */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-sand-200 bg-white p-6 dark:border-obsidian-800 dark:bg-obsidian-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-14 w-14 rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-terracotta-600/10 text-terracotta-600 dark:bg-terracotta-500/15 dark:text-terracotta-500">
                <User className="h-6 w-6" aria-hidden="true" />
              </div>
            )}
            <div>
              <h2 className="font-semibold text-ink-900 dark:text-sand-100">{user?.email}</h2>
              <span className="rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-ink-700 dark:bg-obsidian-800 dark:text-sand-200">
                {user?.role}
              </span>
            </div>
          </div>

          <ImageUploader
            folder="avatars"
            label="Upload Avatar"
            onUploaded={async ({ url, s3Key }) => {
              const res = await userApi.updateProfile(token, {
                avatarUrl: url,
                avatarKey: s3Key,
              });
              updateUser(res.user);
            }}
          />
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-name" className="mb-1.5 block text-xs font-semibold uppercase text-ink-500 dark:text-sand-300">
              Display Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
            />
          </div>
          <div>
            <label htmlFor="prof-lang" className="mb-1.5 block text-xs font-semibold uppercase text-ink-500 dark:text-sand-300">
              Voice &amp; AI Language
            </label>
            <select
              id="prof-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="w-full rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-sm dark:border-obsidian-800 dark:bg-obsidian-950"
            >
              <option value="en-IN">English (en-IN)</option>
              <option value="ta-IN">Tamil (ta-IN)</option>
              <option value="hi-IN">Hindi (hi-IN)</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-700 dark:bg-terracotta-500 dark:text-obsidian-950"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Changes
          </button>
          {savedNotice ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-coastal-600 dark:text-coastal-400">
              <Check className="h-3.5 w-3.5" /> Saved!
            </span>
          ) : null}
        </div>
      </form>

      {/* Wishlist */}
      <section className="rounded-2xl border border-sand-200 bg-white p-6 dark:border-obsidian-800 dark:bg-obsidian-900">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold">Saved Wishlist ({wishlist.length})</h2>
        </div>

        {wishlist.length === 0 ? (
          <p className="mt-3 text-sm text-ink-500 dark:text-sand-300">
            No destinations wishlisted yet. Tap the heart icon on any destination card to save it here.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((dest) => (
              <div
                key={dest._id}
                className="flex flex-col justify-between rounded-xl border border-sand-200 bg-sand-50/70 p-4 dark:border-obsidian-800 dark:bg-obsidian-950"
              >
                <div>
                  <h3 className="font-display text-lg font-bold">{dest.name}</h3>
                  <p className="text-xs text-coastal-600 dark:text-coastal-400">{dest.state}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-500 dark:text-sand-300">
                    {dest.tagline}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between pt-2">
                  <Link
                    to={`/results?to=${encodeURIComponent(dest.name)}`}
                    className="text-xs font-semibold text-terracotta-600 hover:underline dark:text-terracotta-500"
                  >
                    Explore →
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemoveWishlist(dest._id)}
                    aria-label={`Remove ${dest.name} from wishlist`}
                    className="rounded-lg p-1.5 text-ink-500 hover:text-terracotta-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Booking History */}
      <section className="rounded-2xl border border-sand-200 bg-white p-6 dark:border-obsidian-800 dark:bg-obsidian-900">
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-coastal-600 dark:text-coastal-400" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold">
            Razorpay Test-Mode Bookings ({bookings.length})
          </h2>
        </div>

        {bookings.length === 0 ? (
          <p className="mt-3 text-sm text-ink-500 dark:text-sand-300">
            No bookings created yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {bookings.map((b) => (
              <div
                key={b._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-100 bg-sand-50/70 p-4 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
              >
                <div>
                  <p className="font-bold text-ink-900 dark:text-sand-100">
                    {b.bookingReference} · {b.itemsSummary?.destinationName}
                  </p>
                  <p className="mt-0.5 text-ink-500 dark:text-sand-300">
                    {b.itemsSummary?.transportLabel} · {b.itemsSummary?.stayLabel}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-500">Order: {b.razorpayOrderId}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">₹{Number(b.amountInr).toLocaleString('en-IN')}</p>
                  <span className="rounded-full bg-coastal-600/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-coastal-600 dark:text-coastal-400">
                    {b.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
