import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, CreditCard, Loader2 } from 'lucide-react';
import { bookingApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function RazorpayCheckoutButton({ trip, onBookingComplete }) {
  const { token, user } = useAuth();
  const [config, setConfig] = useState({ loading: true, configured: false, keyId: null });
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    bookingApi
      .config()
      .then((res) => setConfig({ loading: false, configured: res.configured, keyId: res.keyId }))
      .catch(() => setConfig({ loading: false, configured: false, keyId: null }));
  }, []);

  const payableAmount =
    (trip.budgetBreakdown?.transportTotal || 0) + (trip.budgetBreakdown?.stayTotal || 0) ||
    trip.budgetBreakdown?.grandTotal ||
    500;

  async function handleCheckout() {
    setBusy(true);
    setError('');
    setStatusMessage('');
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error('Could not load Razorpay Checkout SDK.');
      }

      const orderRes = await bookingApi.createOrder(token, trip._id);
      const { booking, razorpayOrder, keyId } = orderRes;

      const options = {
        key: keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'TripMate (Test Mode)',
        description: `${trip.title} — Mock Booking`,
        order_id: razorpayOrder.id,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: { color: '#D95D39' },
        handler: async (response) => {
          try {
            const verified = await bookingApi.verify(token, {
              bookingId: booking._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setStatusMessage(
              `Test booking confirmed! Reference: ${verified.booking.bookingReference}`
            );
            onBookingComplete?.(verified.booking);
          } catch (verifyErr) {
            setError(verifyErr.message || 'Payment verification failed.');
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        setError(resp?.error?.description || 'Test payment was cancelled or failed.');
      });
      rzp.open();
    } catch (err) {
      setError(err.message || 'Unable to start Razorpay test checkout.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-5 dark:border-obsidian-800 dark:bg-obsidian-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-saffron-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-ink-900 dark:text-saffron-400">
            Razorpay Test Mode · Mock Booking
          </span>
          <h3 className="mt-1.5 font-semibold text-ink-900 dark:text-sand-100">
            Reserve Selected Transit &amp; Stay
          </h3>
          <p className="text-xs text-ink-500 dark:text-sand-300">
            Estimated payable amount: <strong>₹{payableAmount.toLocaleString('en-IN')}</strong>
          </p>
        </div>

        {config.loading ? (
          <Loader2 className="h-5 w-5 animate-spin text-terracotta-600" />
        ) : trip.status === 'booked' ? (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-coastal-600/10 px-4 py-2 text-xs font-bold text-coastal-600 dark:bg-coastal-400/15 dark:text-coastal-400">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Booked (Test Mode)
          </span>
        ) : (
          <button
            type="button"
            disabled={busy || !config.configured}
            onClick={handleCheckout}
            className="inline-flex items-center gap-2 rounded-xl bg-terracotta-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-terracotta-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-terracotta-500 dark:text-obsidian-950"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
            Pay in Test Mode
          </button>
        )}
      </div>

      {!config.loading && !config.configured ? (
        <div
          role="status"
          className="mt-3 flex items-start gap-2 rounded-xl border border-sand-200 bg-sand-50 px-3.5 py-2.5 text-xs text-ink-700 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-saffron-600 dark:text-saffron-400" aria-hidden="true" />
          <span>
            Razorpay Test Mode keys (<code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code>)
            are not set in <code>server/.env</code> yet. Add your test keys to enable checkout.
          </span>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 text-xs font-medium text-terracotta-700 dark:text-terracotta-500">
          {error}
        </p>
      ) : null}
      {statusMessage ? (
        <p role="status" className="mt-3 text-xs font-semibold text-coastal-600 dark:text-coastal-400">
          {statusMessage}
        </p>
      ) : null}
    </div>
  );
}
