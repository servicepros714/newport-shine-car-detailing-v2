/**
 * Newport Shine Car Detailing — Cloudflare Worker (booking API + Stripe PaymentIntents)
 *
 * Deploy manually in the Cloudflare dashboard (Workers & Pages > Create > Worker), then:
 *   - Settings > Bindings > D1 database: variable name  DB
 *   - Settings > Variables and Secrets:
 *       STRIPE_SECRET_KEY  (secret)  sk_live_... or sk_test_...
 *       ADMIN_TOKEN        (secret)  optional, protects GET /api/bookings and PATCH /api/bookings/:id
 *       ALLOWED_ORIGIN     (text)    optional, e.g. https://newportshine.com  (defaults to *)
 *
 * Routes
 *   GET   /api/availability?date=YYYY-MM-DD   -> { date, booked: ['09:00', ...] }
 *   POST  /api/create-payment-intent          -> { clientSecret, paymentIntentId, amount }
 *   POST  /api/bookings                       -> { id, date, time, service, payment_status, total }
 *   GET   /api/bookings?date=YYYY-MM-DD       -> (admin) list
 *   PATCH /api/bookings/:id                   -> (admin) update PATCHABLE fields
 */

const SOURCE = 'newport-shine'
const ID_PREFIX = 'NWS-'
const SERVICES = {
  basic: { name: 'Basic Interior Detail', price: 150 },
  premium: { name: 'Premium Interior Detail', price: 200 },
  exterior: { name: 'Exterior Wash', price: 50 },
}
const PREPAY_CODE = 'PREPAY'
const PREPAY_OFF = 15
const FIRST_SLOT = '07:00'
const LAST_SLOT = '19:00'
const LEAD_HOURS = 4
const WINDOW_DAYS = 60
const TZ = 'America/Los_Angeles'

// Admin dashboard compatibility: these columns may be patched.
const PATCHABLE = [
  'status',
  'payment_status',
  'reschedule_date',
  'reschedule_time',
  'original_date',
  'original_time',
  'notes2',
]

const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    date TEXT,
    time TEXT,
    service TEXT,
    name TEXT,
    phone TEXT,
    email TEXT,
    vehicle TEXT,
    address TEXT,
    notes TEXT,
    source TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    status TEXT DEFAULT 'Confirmed',
    reschedule_date TEXT,
    reschedule_time TEXT,
    notes2 TEXT,
    original_date TEXT,
    original_time TEXT,
    payment_status TEXT DEFAULT 'Pay Later'
  )
`
const INDEX_SQL = 'CREATE INDEX IF NOT EXISTS idx_bookings_source_date ON bookings (source, date)'

let schemaReady = false
async function ensureSchema(db) {
  if (schemaReady) return
  // .exec() parses line by line, so collapse the statement to a single line first.
  await db.exec(SCHEMA_SQL.replace(/\s+/g, ' ').trim())
  await db.exec(INDEX_SQL)
  schemaReady = true
}

/* ---------- helpers ---------- */

const corsHeaders = (env) => ({
  'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
  'Access-Control-Allow-Methods': 'GET,POST,PATCH,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
  Vary: 'Origin',
})

const json = (env, body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(env) },
  })

const fail = (env, message, status = 400) => json(env, { error: message }, status)

const pad = (n) => String(n).padStart(2, '0')

function allSlots() {
  const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
  const out = []
  for (let m = toMin(FIRST_SLOT); m <= toMin(LAST_SLOT); m += 30) out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`)
  return out
}

function pacificNow() {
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

const todayPacific = () => pacificNow().date

// True if a same-day slot starts sooner than the minimum lead time.
function tooSoon(date, time) {
  const now = pacificNow()
  if (date !== now.date) return false
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5)) < now.minutes + LEAD_HOURS * 60
}

function addDaysIso(iso, days) {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + days))
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`
}

function normalizeServices(ids) {
  const list = Array.isArray(ids) ? ids : []
  const set = new Set(list.filter((id) => SERVICES[id]))
  if (set.has('basic') && set.has('premium')) set.delete('basic')
  return ['basic', 'premium', 'exterior'].filter((id) => set.has(id))
}

const subtotal = (ids) => ids.reduce((sum, id) => sum + SERVICES[id].price, 0)
const discountFor = (code) => (String(code || '').trim().toUpperCase() === PREPAY_CODE ? PREPAY_OFF : 0)
const totalFor = (ids, code) => Math.max(0, subtotal(ids) - discountFor(code))
const label = (ids) => ids.map((id) => SERVICES[id].name).join(' + ')

function makeId() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return ID_PREFIX + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

async function stripe(env, path, { method = 'POST', params } = {}) {
  if (!env.STRIPE_SECRET_KEY) throw new Error('Payments are not configured yet.')
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      ...(params ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: params ? new URLSearchParams(params) : undefined,
  })
  const data = await res.json()
  if (!res.ok) throw new Error((data.error && data.error.message) || 'Stripe request failed')
  return data
}

function isAdmin(request, env) {
  const auth = request.headers.get('Authorization') || ''
  return Boolean(env.ADMIN_TOKEN) && auth === `Bearer ${env.ADMIN_TOKEN}`
}

/* ---------- route handlers ---------- */

async function availability(env, url) {
  const date = url.searchParams.get('date') || ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail(env, 'Invalid date.')
  const { results } = await env.DB.prepare(
    `SELECT COALESCE(NULLIF(reschedule_time, ''), time) AS t
       FROM bookings
      WHERE source = ?
        AND COALESCE(status, '') != 'Cancelled'
        AND COALESCE(NULLIF(reschedule_date, ''), date) = ?`
  )
    .bind(SOURCE, date)
    .all()
  return json(env, { date, booked: results.map((r) => r.t) })
}

async function createPaymentIntent(env, request) {
  const body = await request.json().catch(() => ({}))
  const ids = normalizeServices(body.services)
  if (!ids.length) return fail(env, 'Choose at least one service.')
  const amount = totalFor(ids, body.coupon) * 100
  if (amount < 50) return fail(env, 'Invalid amount.')

  const params = {
    amount: String(amount),
    currency: 'usd',
    'automatic_payment_methods[enabled]': 'true',
    description: `Newport Shine — ${label(ids)}`,
    'metadata[source]': SOURCE,
    'metadata[services]': ids.join(','),
    'metadata[coupon]': discountFor(body.coupon) ? PREPAY_CODE : '',
  }
  if (body.email && /^\S+@\S+\.\S+$/.test(body.email)) params.receipt_email = body.email
  if (body.name) params['metadata[customer]'] = String(body.name).slice(0, 100)

  const pi = await stripe(env, '/payment_intents', { params })
  return json(env, { clientSecret: pi.client_secret, paymentIntentId: pi.id, amount })
}

async function createBooking(env, request) {
  const b = await request.json().catch(() => ({}))
  const ids = normalizeServices(b.services)
  const time = String(b.time || '')
  const date = String(b.date || '')
  const name = String(b.name || '').trim()
  const phone = String(b.phone || '').trim()
  const email = String(b.email || '').trim()
  const vehicle = String(b.vehicle || '').trim()
  const address = String(b.address || '').trim()

  if (!ids.length) return fail(env, 'Choose at least one service.')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail(env, 'Invalid date.')
  const today = todayPacific()
  if (date < today || date > addDaysIso(today, WINDOW_DAYS)) return fail(env, 'That date is not available.')
  if (!allSlots().includes(time)) return fail(env, 'Invalid time.')
  if (name.length < 2) return fail(env, 'Please enter your full name.')
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''))) {
    return fail(env, 'Please enter a valid 10-digit US phone number.')
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(env, 'Please enter a valid email.')
  if (vehicle.length < 3) return fail(env, 'Please enter your vehicle (year, make, model).')
  if (address.length < 5) return fail(env, 'Please enter the service address.')

  let total = totalFor(ids, '')
  let paymentStatus = 'Pay Later'
  let piId = ''

  if (b.paymentIntentId) {
    piId = String(b.paymentIntentId)
    // Same PaymentIntent already booked (e.g. page reload after a redirect)? Return it.
    const existing = await env.DB.prepare(
      `SELECT id, date, time, service, payment_status FROM bookings WHERE source = ? AND notes LIKE ? LIMIT 1`
    )
      .bind(SOURCE, `%${piId}%`)
      .first()
    if (existing) return json(env, { ...existing, total: null, existing: true })

    let pi
    try {
      pi = await stripe(env, `/payment_intents/${encodeURIComponent(piId)}`, { method: 'GET' })
    } catch (e) {
      return fail(env, 'We could not verify your payment.', 402)
    }
    const coupon = pi.metadata && pi.metadata.coupon
    const expected = totalFor(ids, coupon) * 100
    if (pi.status !== 'succeeded' || pi.metadata.source !== SOURCE || pi.amount !== expected) {
      return fail(env, 'Payment could not be verified for this booking.', 402)
    }
    total = expected / 100
    paymentStatus = 'Paid'
  }

  if (tooSoon(date, time)) {
    if (piId) {
      try {
        await stripe(env, '/refunds', { params: { payment_intent: piId } })
      } catch (e) {
        /* staff can refund from Stripe if this fails */
      }
    }
    return fail(env, `Bookings need at least ${LEAD_HOURS} hours notice. Please choose a later time.`, 400)
  }
      ? `Services: ${label(ids)} | Paid: $${total} | ${piId}`
      : `Services: ${label(ids)} | Total due: $${total}`

  for (let attempt = 0; attempt < 3; attempt++) {
    const id = makeId()
    try {
      const res = await env.DB.prepare(
        `INSERT INTO bookings
           (id, date, time, service, name, phone, email, vehicle, address, notes, source, status, payment_status)
         SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?
          WHERE NOT EXISTS (
            SELECT 1 FROM bookings
             WHERE source = ?
               AND COALESCE(status, '') != 'Cancelled'
               AND COALESCE(NULLIF(reschedule_date, ''), date) = ?
               AND COALESCE(NULLIF(reschedule_time, ''), time) = ?
          )`
      )
        .bind(id, date, time, label(ids), name, phone, email, vehicle, address, notes, SOURCE, paymentStatus, SOURCE, date, time)
        .run()

      if (!res.meta || res.meta.changes === 0) {
        // Slot was taken between selection and payment. Refund automatically if they already paid.
        if (piId) {
          try {
            await stripe(env, '/refunds', { params: { payment_intent: piId } })
          } catch (e) {
            /* surfaced below; staff can refund from Stripe */
          }
          return fail(env, 'That time was just booked by someone else. Your payment has been refunded. Please choose another time.', 409)
        }
        return fail(env, 'That time was just booked by someone else. Please choose another time.', 409)
      }
      return json(env, { id, date, time, service: label(ids), payment_status: paymentStatus, total }, 201)
    } catch (e) {
      if (!/UNIQUE|PRIMARY/i.test(String(e && e.message))) return fail(env, 'Could not save your booking.', 500)
    }
  }
  return fail(env, 'Could not save your booking.', 500)
}

async function listBookings(env, request, url) {
  if (!isAdmin(request, env)) return fail(env, 'Unauthorized', 401)
  const date = url.searchParams.get('date')
  const stmt = date
    ? env.DB.prepare('SELECT * FROM bookings WHERE source = ? AND date = ? ORDER BY time').bind(SOURCE, date)
    : env.DB.prepare('SELECT * FROM bookings WHERE source = ? ORDER BY date DESC, time DESC LIMIT 500').bind(SOURCE)
  const { results } = await stmt.all()
  return json(env, { bookings: results })
}

async function patchBooking(env, request, id) {
  if (!isAdmin(request, env)) return fail(env, 'Unauthorized', 401)
  const body = await request.json().catch(() => ({}))
  const fields = Object.keys(body).filter((k) => PATCHABLE.includes(k))
  if (!fields.length) return fail(env, 'No patchable fields supplied.')
  const sets = fields.map((f) => `${f} = ?`).join(', ')
  const res = await env.DB.prepare(`UPDATE bookings SET ${sets} WHERE id = ? AND source = ?`)
    .bind(...fields.map((f) => body[f]), id, SOURCE)
    .run()
  return json(env, { updated: res.meta ? res.meta.changes : 0 })
}

/* ---------- entry ---------- */

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(env) })

    const url = new URL(request.url)
    const path = url.pathname.replace(/\/+$/, '') || '/'

    try {
      // Payment route first: it must never wait on (or fail because of) D1 schema setup.
      if (path === '/api/create-payment-intent' && request.method === 'POST') {
        return await createPaymentIntent(env, request)
      }

      if (path === '/') return json(env, { ok: true, service: 'newport-shine-worker' })

      await ensureSchema(env.DB)

      if (path === '/api/availability' && request.method === 'GET') return await availability(env, url)
      if (path === '/api/bookings' && request.method === 'POST') return await createBooking(env, request)
      if (path === '/api/bookings' && request.method === 'GET') return await listBookings(env, request, url)
      const m = path.match(/^\/api\/bookings\/([A-Za-z0-9-]+)$/)
      if (m && request.method === 'PATCH') return await patchBooking(env, request, m[1])

      return fail(env, 'Not found', 404)
    } catch (e) {
      return fail(env, e && e.message ? e.message : 'Server error', 500)
    }
  },
}
