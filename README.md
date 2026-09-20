# Newport Shine Car Detailing

Vite + React 18 booking site. Frontend on Cloudflare Pages (GitHub Actions), booking API on a Cloudflare Worker with D1 and Stripe.

- Business: Newport Shine Car Detailing, Newport Beach, CA, 949-867-6622
- `source` tag: `newport-shine` | Booking ID prefix: `NWS-` | Worker name: `newport-shine-worker`
- Brand (from logo): Royal Blue `#0048AB`, Chrome Silver `#B0B0B0`, Black `#000`, Navy `#001A40`
- Fonts: Archivo (display) + Figtree (body)

## Run locally (VS Code terminal, Windows CMD)

```
npm install
npm run dev
```

Without a real `VITE_API_URL` the site runs in demo mode: bookings are stored in the browser only and online payment is disabled.

## 1. Cloudflare Worker (dashboard, no CLI)

1. Workers & Pages > Create > Worker, name it `newport-shine-worker`. Paste in `worker/index.js` and deploy.
2. Settings > Bindings > add D1 database, variable name `DB` (the table is created automatically; `worker/schema.sql` is optional).
3. Settings > Variables and Secrets:
   - `STRIPE_SECRET_KEY` (secret)
   - `ADMIN_TOKEN` (secret, optional; enables `GET /api/bookings` and `PATCH /api/bookings/:id`)
   - `ALLOWED_ORIGIN` (text, optional, e.g. the live site URL)
4. Copy the Worker URL.

## 2. Frontend config

Edit `.env.local` (safe to commit, publishable key only):

```
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
VITE_API_URL=https://newport-shine-worker.<subdomain>.workers.dev
```

## 3. GitHub + Cloudflare Pages

1. Create the repo, push this folder to `main`.
2. Repo Settings > Secrets > Actions: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
3. In Cloudflare create the Pages project `newport-shine` (Direct Upload) once, or let the first workflow run create it.
4. Each push to `main` runs `npm run build` and deploys `dist`.
5. `public/_redirects` handles SPA routing.

## Booking rules

- Slots: 8:00 AM to 4:30 PM start times, 30-minute steps, every day, up to 60 days ahead. Same-day bookings need 2 hours notice.
- Basic and Premium are alternatives; Exterior Wash can be added (+$50) or booked alone.
- Prices are re-calculated on the Worker, never trusted from the browser.
- `PREPAY` coupon takes $15 off when paying online.
- If a paid slot is taken before the booking saves, the Worker refunds automatically.
