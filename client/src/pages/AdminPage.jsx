import { useCallback, useEffect, useState } from 'react';
import { Loader2, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { adminApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { ErrorBanner } from '../components/common/StateFeedback';

export function AdminPage() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('destinations');
  const [busy, setBusy] = useState(false);

  const [destForm, setDestForm] = useState({
    name: '',
    slug: '',
    state: '',
    description: '',
    category: 'hills',
    lat: '11.4102',
    lng: '76.6950',
    budget: '1500',
    mid: '2800',
    luxury: '5500',
  });

  const [stayForm, setStayForm] = useState({
    destination: '',
    name: '',
    type: 'homestay',
    pricePerNight: '2200',
    budgetTier: 'mid',
    lat: '10.0889',
    lng: '77.0595',
  });

  const [transportForm, setTransportForm] = useState({
    mode: 'bus',
    fromCity: 'Chennai',
    toDestination: '',
    operator: '',
    departureTime: '21:00',
    arrivalTime: '06:00',
    durationMins: '540',
    samplePrice: '950',
  });

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.overview(token);
      setData(res);
      if (res.destinations?.[0]?._id) {
        setStayForm((p) => ({ ...p, destination: p.destination || res.destinations[0]._id }));
        setTransportForm((p) => ({
          ...p,
          toDestination: p.toDestination || res.destinations[0]._id,
        }));
      }
    } catch (err) {
      setError(err.message || 'Unable to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleCreateDestination(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await adminApi.createDestination(token, {
        name: destForm.name,
        slug: destForm.slug,
        state: destForm.state,
        description: destForm.description,
        categories: [destForm.category],
        coordinates: { lat: Number(destForm.lat), lng: Number(destForm.lng) },
        estimatedDailyBudget: {
          budget: Number(destForm.budget),
          mid: Number(destForm.mid),
          luxury: Number(destForm.luxury),
        },
        isFeatured: true,
      });
      setDestForm((p) => ({ ...p, name: '', slug: '', state: '', description: '' }));
      await loadOverview();
    } catch (err) {
      setError(err.message || 'Failed to add destination.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateStay(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await adminApi.createStay(token, {
        ...stayForm,
        pricePerNight: Number(stayForm.pricePerNight),
        coordinates: { lat: Number(stayForm.lat), lng: Number(stayForm.lng) },
        amenities: ['WiFi', 'Breakfast'],
      });
      setStayForm((p) => ({ ...p, name: '' }));
      await loadOverview();
    } catch (err) {
      setError(err.message || 'Failed to add stay.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateTransport(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await adminApi.createTransport(token, {
        ...transportForm,
        durationMins: Number(transportForm.durationMins),
        samplePrice: Number(transportForm.samplePrice),
      });
      setTransportForm((p) => ({ ...p, operator: '' }));
      await loadOverview();
    } catch (err) {
      setError(err.message || 'Failed to add transport option.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(kind, id) {
    setBusy(true);
    setError('');
    try {
      if (kind === 'destination') await adminApi.deleteDestination(token, id);
      if (kind === 'stay') await adminApi.deleteStay(token, id);
      if (kind === 'transport') await adminApi.deleteTransport(token, id);
      if (kind === 'spot') await adminApi.deleteSpot(token, id);
      await loadOverview();
    } catch (err) {
      setError(err.message || 'Delete failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex items-center gap-2.5">
        <ShieldCheck className="h-7 w-7 text-terracotta-600 dark:text-terracotta-500" aria-hidden="true" />
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">TripMate Admin Dashboard</h1>
          <p className="text-xs text-ink-500 dark:text-sand-300">
            Manage destinations, stays, sample transit pricing, spots, and review test bookings.
          </p>
        </div>
      </div>

      {error ? <ErrorBanner message={error} onRetry={loadOverview} /> : null}

      {loading ? (
        <div className="flex py-12 justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-terracotta-600" />
        </div>
      ) : data ? (
        <>
          {/* Counts Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.entries(data.counts || {}).map(([key, val]) => (
              <div
                key={key}
                className="rounded-2xl border border-sand-200 bg-white p-4 dark:border-obsidian-800 dark:bg-obsidian-900"
              >
                <p className="text-xs font-semibold uppercase text-ink-500 dark:text-sand-300">
                  {key}
                </p>
                <p className="mt-1 text-2xl font-bold">{val}</p>
              </div>
            ))}
          </div>

          {/* Section Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-sand-200 pb-3 dark:border-obsidian-800">
            {['destinations', 'stays', 'transports', 'spots', 'bookings'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize ${
                  tab === item
                    ? 'bg-ink-900 text-sand-50 dark:bg-sand-100 dark:text-obsidian-950'
                    : 'bg-sand-100 text-ink-700 dark:bg-obsidian-900 dark:text-sand-300'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {tab === 'destinations' ? (
            <div className="space-y-5">
              <form
                onSubmit={handleCreateDestination}
                className="grid gap-3 rounded-2xl border border-sand-200 bg-white p-5 sm:grid-cols-3 dark:border-obsidian-800 dark:bg-obsidian-900"
              >
                <input
                  required
                  placeholder="Name (e.g. Ooty)"
                  value={destForm.name}
                  onChange={(e) => setDestForm((p) => ({ ...p, name: e.target.value }))}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                />
                <input
                  required
                  placeholder="Slug (e.g. ooty)"
                  value={destForm.slug}
                  onChange={(e) => setDestForm((p) => ({ ...p, slug: e.target.value }))}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                />
                <input
                  required
                  placeholder="State (e.g. Tamil Nadu)"
                  value={destForm.state}
                  onChange={(e) => setDestForm((p) => ({ ...p, state: e.target.value }))}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                />
                <input
                  required
                  placeholder="Description (min 10 chars)"
                  value={destForm.description}
                  onChange={(e) => setDestForm((p) => ({ ...p, description: e.target.value }))}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs sm:col-span-2 dark:border-obsidian-800 dark:bg-obsidian-950"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Destination
                </button>
              </form>

              <div className="space-y-2">
                {data.destinations?.map((d) => (
                  <div
                    key={d._id}
                    className="flex items-center justify-between rounded-xl border border-sand-200 bg-white px-4 py-3 text-xs dark:border-obsidian-800 dark:bg-obsidian-900"
                  >
                    <div>
                      <strong>{d.name}</strong> ({d.state}) · slug: {d.slug}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete('destination', d._id)}
                      aria-label={`Delete ${d.name}`}
                      className="rounded-lg p-1.5 text-terracotta-700 hover:bg-terracotta-600/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {tab === 'stays' ? (
            <div className="space-y-5">
              <form
                onSubmit={handleCreateStay}
                className="grid gap-3 rounded-2xl border border-sand-200 bg-white p-5 sm:grid-cols-4 dark:border-obsidian-800 dark:bg-obsidian-900"
              >
                <select
                  value={stayForm.destination}
                  onChange={(e) => setStayForm((p) => ({ ...p, destination: e.target.value }))}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                >
                  {data.destinations?.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Stay Name"
                  value={stayForm.name}
                  onChange={(e) => setStayForm((p) => ({ ...p, name: e.target.value }))}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                />
                <input
                  required
                  type="number"
                  placeholder="Price / Night"
                  value={stayForm.pricePerNight}
                  onChange={(e) => setStayForm((p) => ({ ...p, pricePerNight: e.target.value }))}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Stay
                </button>
              </form>

              <div className="space-y-2">
                {data.stays?.map((s) => (
                  <div
                    key={s._id}
                    className="flex items-center justify-between rounded-xl border border-sand-200 bg-white px-4 py-3 text-xs dark:border-obsidian-800 dark:bg-obsidian-900"
                  >
                    <div>
                      <strong>{s.name}</strong> ({s.type}) · {s.destination?.name} · ₹{s.pricePerNight}/night
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete('stay', s._id)}
                      className="rounded-lg p-1.5 text-terracotta-700 hover:bg-terracotta-600/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {tab === 'transports' ? (
            <div className="space-y-5">
              <form
                onSubmit={handleCreateTransport}
                className="grid gap-3 rounded-2xl border border-sand-200 bg-white p-5 sm:grid-cols-5 dark:border-obsidian-800 dark:bg-obsidian-900"
              >
                <select
                  value={transportForm.mode}
                  onChange={(e) => setTransportForm((p) => ({ ...p, mode: e.target.value }))}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                >
                  <option value="bus">Bus</option>
                  <option value="train">Train</option>
                  <option value="flight">Flight</option>
                </select>
                <input
                  required
                  placeholder="From City"
                  value={transportForm.fromCity}
                  onChange={(e) => setTransportForm((p) => ({ ...p, fromCity: e.target.value }))}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                />
                <select
                  value={transportForm.toDestination}
                  onChange={(e) => setTransportForm((p) => ({ ...p, toDestination: e.target.value }))}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                >
                  {data.destinations?.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Operator"
                  value={transportForm.operator}
                  onChange={(e) => setTransportForm((p) => ({ ...p, operator: e.target.value }))}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs dark:border-obsidian-800 dark:bg-obsidian-950"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-terracotta-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Sample Fare
                </button>
              </form>

              <div className="space-y-2">
                {data.transports?.map((t) => (
                  <div
                    key={t._id}
                    className="flex items-center justify-between rounded-xl border border-sand-200 bg-white px-4 py-3 text-xs dark:border-obsidian-800 dark:bg-obsidian-900"
                  >
                    <div>
                      <strong>[{t.mode.toUpperCase()}] {t.operator}</strong> · {t.fromCity} → {t.toCity} · ₹{t.samplePrice} (Sample price)
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete('transport', t._id)}
                      className="rounded-lg p-1.5 text-terracotta-700 hover:bg-terracotta-600/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {tab === 'spots' ? (
            <div className="space-y-2">
              {data.spots?.map((sp) => (
                <div
                  key={sp._id}
                  className="flex items-center justify-between rounded-xl border border-sand-200 bg-white px-4 py-3 text-xs dark:border-obsidian-800 dark:bg-obsidian-900"
                >
                  <div>
                    <strong>{sp.name}</strong> ({sp.category}) · {sp.destination?.name} ·{' '}
                    {sp.entryFee > 0 ? `₹${sp.entryFee}` : 'Free'}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete('spot', sp._id)}
                    className="rounded-lg p-1.5 text-terracotta-700 hover:bg-terracotta-600/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {tab === 'bookings' ? (
            <div className="space-y-2">
              {data.bookings?.length ? (
                data.bookings.map((b) => (
                  <div
                    key={b._id}
                    className="flex items-center justify-between rounded-xl border border-sand-200 bg-white px-4 py-3 text-xs dark:border-obsidian-800 dark:bg-obsidian-900"
                  >
                    <div>
                      <strong>{b.bookingReference}</strong> · {b.user?.email} · {b.itemsSummary?.destinationName}
                    </div>
                    <div className="font-semibold">
                      ₹{b.amountInr} · {b.status}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-ink-500">No bookings recorded yet.</p>
              )}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
