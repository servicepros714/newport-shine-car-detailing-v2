// Single source of truth for business details and services.
// The Worker (worker/index.js) keeps its own copy of SERVICES for server-side price checks.

export const SITE = {
  name: 'Newport Shine Car Detailing',
  short: 'Newport Shine',
  phone: '949-867-6622',
  phoneHref: 'tel:+19498676622',
  city: 'Newport Beach, CA',
  source: 'newport-shine',
  idPrefix: 'NWS-',
  firstSlot: '07:00',
  lastSlot: '19:00',
  slotMinutes: 30,
  bookingWindowDays: 60,
  sameDayLeadHours: 4,
  prepayDiscount: 15,
  prepayCode: 'PREPAY',
}

export const SERVICES = [
  {
    id: 'basic',
    name: 'Basic Interior Detail',
    price: 150,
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
    blurb: 'Add it to either detail for +$50, or book it on its own.',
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
