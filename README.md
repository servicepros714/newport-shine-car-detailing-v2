# Newport Shine Car Detailing (Newport Beach) v2

Mobile car detailing site for https://newportshinecardetailing.com. Vite + React 18, prerendered to static
HTML, Cloudflare Pages + a Worker + the shared D1 on the **Servicepros714** Cloudflare account.

## Build

```bash
npm install
npm run build   # vite build → SSR build → scripts/prerender.js
```

`scripts/prerender.js` writes one HTML file per route (`dist/<slug>.html`, served at `/<slug>`), injects each
route's head tags, writes `sitemap.xml`, and fails the build if a title is over 60 or a description over 160
characters. There is no `_redirects` file: unknown URLs get `dist/404.html` with a 404 status.

## Where things live

| What | File |
|---|---|
| Phone, hours, prices, packages, job times, Google profile link, reviews, home FAQ | `src/lib/site.js` (the Worker has its own copy of the prices) |
| Service + city landing pages (copy, FAQs, slugs) | `src/lib/pages.js`, rendered by `src/pages/Landing.jsx` |
| Titles, descriptions, canonical, schema, sitemap routes | `src/lib/seo.js` |
| Photos | `public/images/*.webp` (real Newport Shine jobs) |
| Booking Worker | `worker/worker.js`, `worker/wrangler.jsonc` |

Reviews and the Google profile link: paste them into `REVIEWS` / `GOOGLE_PROFILE_URL` / `GOOGLE_RATING` in
`src/lib/site.js`. The reviews section stays hidden while the list is empty.

Only confirmed facts go on the site (see the comment at the top of `site.js`).

## Booking

Detail → add-on → date → time → details → `/checkout` → `/confirmation`. The Exterior Wash is an add-on only.
Start times 8:00 AM – 5:00 PM every 30 minutes, every day, 4-hour lead time (California time), up to 90 days
ahead. A booking row is created only at checkout: "pay later", or after the card payment succeeds (the Worker
re-checks the PaymentIntent with Stripe; if the time was taken meanwhile it refunds automatically).

Worker `newport-shine-car-detailing-v2-worker` (source `newport-shine`, IDs `NWS-…`), D1
`detailing-bookings-servicepros`. Secrets: `STRIPE_SECRET_KEY`, `GHL_WEBHOOK_URL` (optional
`ADMIN_TOKEN`). Deploy: `npx wrangler deploy --config worker/wrangler.jsonc`.

## Deploy (Pages)

```bash
npx wrangler pages deploy dist --project-name newport-shine-car-detailing-v2 --branch main
```

`public/_headers` keeps the `*.pages.dev` copies out of search results.
