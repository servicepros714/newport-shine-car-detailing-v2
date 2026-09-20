import { SITE } from './site'

const TZ = 'America/Los_Angeles'

const toMin = (t) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
const pad = (n) => String(n).padStart(2, '0')

// Current date and time in California, no matter where the visitor's device is.
export function pacificNow() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date())
  const get = (type) => parts.find((p) => p.type === type).value
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  }
}

export function allSlots() {
  const out = []
  for (let m = toMin(SITE.firstSlot); m <= toMin(SITE.lastSlot); m += SITE.slotMinutes) {
    out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`)
  }
  return out
}

export function slotLabel(t) {
  const [h, m] = t.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${pad(m)} ${suffix}`
}

export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export function parseIso(s) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// Slots already taken, plus (for today in California) anything starting within the lead time.
export function unavailableSlots(dateIso, booked = []) {
  const blocked = new Set(booked)
  const now = pacificNow()
  if (dateIso === now.date) {
    const cutoff = now.minutes + SITE.sameDayLeadHours * 60
    allSlots().forEach((s) => {
      if (toMin(s) < cutoff) blocked.add(s)
    })
  }
  return blocked
}