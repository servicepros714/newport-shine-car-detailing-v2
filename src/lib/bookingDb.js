// Booking database client: the Cloudflare Worker in worker/worker.js (shared Servicepros714 D1, scoped by
// source "newport-shine"). The Worker prices every booking from the service ids and saves a card booking as
// Paid only after checking the PaymentIntent with Stripe. A booking row is created only at checkout.
// This site keeps times as "17:00"; the Worker and database use "5:00 PM", so they are converted here.

import { SITE } from './site'
import { slotLabel } from './slots'

const RAW = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '')
const API = /^https?:\/\//.test(RAW) ? RAW : ''
export const hasBackend = Boolean(API)

const to24 = (label) => {
  const m = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(label || '')
  if (!m) return label
  let h = Number(m[1]) % 12
  if (m[3] === 'PM') h += 12
  return `${String(h).padStart(2, '0')}:${m[2]}`
}

async function call(path, options = {}) {
  if (!hasBackend) throw new Error(`Online booking is not connected yet. Call ${SITE.phone} to book.`)
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  let data = null
  try {
    data = await res.json()
  } catch {
    /* non-JSON error */
  }
  if (!res.ok) {
    // Worker errors look like { error: 'message', code: 'slot_taken' | 'slot_taken_refunded' | ... }
    const err = new Error((data && data.error) || 'Something went wrong. Please try again.')
    err.status = res.status
    err.code = data && data.code
    throw err
  }
  return data
}

// -> ['17:00', ...] times already taken on that date
export async function getBookedSlots(date) {
  const d = encodeURIComponent(date)
  const data = await call(`/api/availability?start=${d}&end=${d}`)
  return ((data.booked && data.booked[date]) || []).map(to24)
}

// -> { clientSecret, paymentIntentId, amount }; the payment is tied to the services, date and time.
export async function createPaymentIntent({ services, coupon, email, name, date, time }) {
  return call('/api/create-payment-intent', {
    method: 'POST',
    body: JSON.stringify({ services, coupon: coupon || '', email, name, date, time: slotLabel(time) }),
  })
}

// payload: { services, date, time, name, phone, email, vehicle, address, paymentIntentId?, coupon? }
// -> { id, payment_status, total }
export async function createBooking(payload) {
  const paid = Boolean(payload.paymentIntentId)
  return call('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({
      services: payload.services,
      date: payload.date,
      time: slotLabel(payload.time),
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      vehicle: payload.vehicle,
      address: payload.address,
      coupon: paid ? payload.coupon || '' : '',
      payLater: !paid,
      paymentIntentId: paid ? payload.paymentIntentId : undefined,
    }),
  })
}
