import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function isRazorpayConfigured() {
  return Boolean(env.razorpayKeyId && env.razorpayKeySecret);
}

export function assertRazorpayConfigured() {
  if (!isRazorpayConfigured()) {
    throw new AppError(
      'Razorpay test keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured in server/.env.',
      503,
      'RAZORPAY_NOT_CONFIGURED'
    );
  }
}

export async function createRazorpayTestOrder({ amountInr, receipt, notes = {} }) {
  assertRazorpayConfigured();

  const authHeader = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString('base64');
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.max(100, Math.round(amountInr * 100)),
      currency: 'INR',
      receipt,
      notes,
    }),
    signal: AbortSignal.timeout(8000),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AppError(
      payload?.error?.description || 'Failed to create Razorpay test order',
      502,
      'RAZORPAY_ORDER_FAILED'
    );
  }

  return payload;
}

export function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  assertRazorpayConfigured();

  const expected = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(String(signature || ''), 'utf8');
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
