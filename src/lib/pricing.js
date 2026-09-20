import { SITE, serviceById } from './site'

// Basic and Premium are alternatives (pick one). Exterior Wash can be added to either or booked alone.
export function normalizeServices(ids) {
  const set = new Set(ids.filter((id) => serviceById(id)))
  if (set.has('basic') && set.has('premium')) set.delete('basic')
  return ['basic', 'premium', 'exterior'].filter((id) => set.has(id))
}

export function subtotal(ids) {
  return normalizeServices(ids).reduce((sum, id) => sum + serviceById(id).price, 0)
}

export function discountFor(code) {
  return String(code || '').trim().toUpperCase() === SITE.prepayCode ? SITE.prepayDiscount : 0
}

export function totalFor(ids, code) {
  return Math.max(0, subtotal(ids) - discountFor(code))
}

export function serviceLabel(ids) {
  return normalizeServices(ids)
    .map((id) => serviceById(id).name)
    .join(' + ')
}

export const money = (n) => `$${Number(n).toFixed(0)}`
