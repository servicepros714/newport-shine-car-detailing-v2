// Single source of truth for business details and services. Only confirmed facts.
// Confirmed by the owner (Nov 27, 2026): mobile only (the old site's Superior Ave facility text is wrong),
// every day 8 AM–5 PM, Basic 2–3 hrs / Premium 4–5 hrs, eco-friendly products, same price in every city
// served, satisfaction guarantee, photos in public/images are real Newport Shine jobs.
// NOT confirmed, so never claim: water & power, insured, years in business, texting, how long the wash takes.

export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://newportshinecardetailing.com').replace(/\/$/, '')

// Google Business Profile. Paste the profile link (kgmid search link) and rating when the owner shares them;
// the reviews section, footer link and schema sameAs switch on by themselves.
export const GOOGLE_PROFILE_URL = 'https://www.google.com/search?kgmid=/g/11zc3kxjjl&q=Newport+Shine+Car+Detailing'
export const GOOGLE_RATING = { value: 5.0, count: 11 } // as of Nov 27, 2026

// Real Google reviews only: first name + last initial, typos fixed, no emojis. Mobile business: leave out
// reviews that describe visiting a shop. e.g. { name: 'Maria G.', text: '…' }
// Left out (Nov 27, 2026): Datloud Stuff (screen name), Vanessa C. ("this place"), Brandon C. ("coming back").
// Trimmed: Arianna A. without "the atmosphere was so welcoming"; emojis removed; Ana P. is Google's translation.
export const REVIEWS = [
  { name: 'Arianna A.', text: 'I really enjoyed the detailing. Really efficient, and I would recommend them, 10 out of 10. I really love the customer service. Great job.' },
  { name: 'Michael H.', text: 'These guys did an amazing job on my BMW M3.' },
  { name: 'Marc Z.', text: 'Did an amazing job on my Hummer. Kudos!' },
  { name: 'Destiny B.', text: 'Made my car look fantastic!' },
  { name: 'Kelsey P.', text: 'Cesar is the bomb. Great work!' },
  { name: 'Alyne A.', text: 'It’s the best experience ever!' },
  { name: 'Valerie H.', text: 'Amazing service.' },
  { name: 'Ana P.', text: 'Very good work, I liked it a lot.' },
]
// The Worker (worker/index.js) keeps its own copy of SERVICES for server-side price checks.

export const SITE = {
  name: 'Newport Shine Car Detailing',
  short: 'Newport Shine',
  phone: '949-867-6622',
  phoneHref: 'tel:+19498676622',
  phoneSchema: '+1-949-867-6622',
  hours: 'Every day, 8 AM – 5 PM',
  city: 'Newport Beach, CA',
  // Address exactly as the Google Business Profile shows it. Mobile only: customers don't visit.
  street: '1433 Superior Ave',
  postalCode: '92663',
  source: 'newport-shine',
  idPrefix: 'NWS-',
  firstSlot: '08:00', // must match worker/worker.js
  lastSlot: '17:00',
  slotMinutes: 30,
  bookingWindowDays: 90, // must match MAX_DAYS_AHEAD in worker/worker.js
  sameDayLeadHours: 4,
  prepayDiscount: 15,
  prepayCode: 'PREPAY',
}

export const SERVICES = [
  {
    id: 'basic',
    name: 'Basic Interior Detail',
    price: 150,
    duration: '2–3 hours',
    group: 'interior',
    blurb: 'A thorough interior reset for a car that just needs to feel clean again.',
    features: [
      'Triple-Stage Vacuuming for Deep Debris Removal',
      'Complete Interior Surface Wipe-Down',
      'Floor Mat Cleaning & Restoration',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Interior Detail',
    price: 200,
    duration: '4–5 hours',
    group: 'interior',
    featured: true,
    blurb: 'Everything in the interior, deep-cleaned down to the carpet fibers.',
    features: [
      'Triple-Stage Vacuuming',
      'Cabin Application',
      'Dust Elimination',
      'Interior Window Cleaning',
      'Deep Carpet Cleaning',
      'Cloth & Carpet Extraction',
      'Full Interior Shampooing',
      'UV-Protectant Coating',
    ],
  },
  {
    id: 'exterior',
    name: 'Exterior Wash',
    price: 50,
    group: 'exterior',
    addOn: true,
    blurb: 'Add it to either detail for +$50. It is not sold on its own.',
    features: [
      'Hand-Washed Exterior',
      'Detailed Rim Cleaning',
      'Tire Scrub and Degrease',
      'Door Jamb & Panel Wipe-Down',
      'Premium Tire Shine Application',
      'Spot-Free Hand Drying',
    ],
  },
]

export const serviceById = (id) => SERVICES.find((s) => s.id === id)

// Home page FAQ (also the FAQPage schema on /).
export const FAQS = [
  { q: 'Do you come to me?', a: 'Yes. Newport Shine is mobile only. We detail your car at your home or workplace in Newport Beach and nearby cities.' },
  { q: 'What is the difference between Basic and Premium?', a: 'The Basic Interior Detail ($150, about 2 to 3 hours) is triple-stage vacuuming, a full interior wipe-down and floor mat restoration. The Premium Interior Detail ($200, about 4 to 5 hours) adds dust elimination, interior windows, deep carpet cleaning, cloth and carpet extraction, full interior shampooing and a UV-protectant coating.' },
  { q: 'Can I book just the exterior wash?', a: 'No. The Exterior Wash is a $50 add-on to the Basic or Premium Interior Detail.' },
  { q: 'What products do you use?', a: 'Eco-friendly, biodegradable products that are tough on dirt and gentle on your car.' },
  { q: 'Do nearby cities cost more?', a: 'No. Prices are the same in Newport Beach and every city we serve.' },
  { q: 'Do I have to pay online?', a: 'No. Prepay online with code PREPAY to save $15, or choose to pay after the detail.' },
  { q: 'What if I am not happy with something?', a: 'Tell us. Every detail is backed by our satisfaction guarantee, and we will make it right.' },
]
