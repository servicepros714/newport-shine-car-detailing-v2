// Booking database client.
// Live mode: talks to the Cloudflare Worker (D1 for bookings, Stripe for payments).
// Demo mode (no VITE_API_URL, or the placeholder URL): bookings are kept in localStorage so the
// site can be previewed locally. Payments are disabled in demo mode.

import { SITE } from './site'
import { serviceLabel } from './pricing'

const RAW = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '')
const API = RAW && !RAW.includes('REPLACE') ? RAW : ''
export const hasBackend = Boolean(API)

const LS_KEY = 'nws_demo_bookings_v1'
const readLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]')
  } catch {
    return []
  }
}
const writeLocal = (rows) => {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(rows))
  } catch {
    /* storage unavailable */
  }
}

async function call(path, options = {}) {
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
    const err = new Error((data && data.error) || 'Something went wrong. Please try again.')
    err.status = res.status
    throw err
  }
  return data
}

export async function getBookedSlots(date) {
  if (!hasBackend) {
    return readLocal()
      .filter((b) => b.date === date && b.status !== 'Cancelled')
      .map((b) => b.time)
  }
  const data = await call(`/api/availability?date=${encodeURIComponent(date)}&source=${SITE.source}`)
  return data.booked || []
}

export async function createPaymentIntent({ services, coupon, email, name }) {
  if (!hasBackend) throw new Error('Online payment is not connected yet. Choose "I\'ll pay later" to reserve your spot.')
  return call('/api/create-payment-intent', {
    method: 'POST',
    body: JSON.stringify({ source: SITE.source, services, coupon, email, name }),
  })
}

export async function createBooking(payload) {
  if (!hasBackend) {
    const rows = readLocal()
    if (rows.some((b) => b.date === payload.date && b.time === payload.time && b.status !== 'Cancelled')) {
      const err = new Error('That time was just taken. Please pick another slot.')
      err.status = 409
      throw err
    }
    const id = `${SITE.idPrefix}${Math.random().toString(36).slice(2, 8).toUpperCase()}`
    const row = { ...payload, service: serviceLabel(payload.services || []), id, status: 'Confirmed', payment_status: payload.paymentIntentId ? 'Paid' : 'Pay Later' }
    writeLocal([...rows, row])
    return { id, ...row }
  }
  return call('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({ source: SITE.source, ...payload }),
  })
}
