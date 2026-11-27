// ---------------------------------------------------------------------------
// SEO landing pages. One template renders all of them (src/pages/Landing.jsx);
// head tags and schema come from src/lib/seo.js.
//
// Home targets "Auto Detailing Newport Beach". Newport Beach is crowded with sister sites: Oso
// ("Mobile Car Detailing Newport Beach", /interior-car-detailing-, /car-seat-carpet-shampoo-,
// /full-car-detailing-, /suv-truck-detailing-newport-beach, /mobile-car-detailing-<city>), Torque
// ("Car Detailing Newport Beach", /interior-auto-detailing-, /car-upholstery-cleaning-,
// /detail-and-hand-wash-, /detailing-price-list-newport-beach, /mobile-auto-detailing-<city>), Sleek Finish
// and Shine Royale (/car-detailing-prices-, /car-interior-deep-cleaning-, /at-home-car-detailing-newport-beach).
// Newport Shine uses its own slugs (<service>-newport-beach and /<place>-car-detailing), its own angle
// (eco-friendly products) and its own neighborhoods and wording.
//
// Facts: prices, package contents and job times are in src/lib/site.js. Same prices and hours in every
// city. The Exterior Wash is never sold alone. Only confirmed facts (see site.js).
// ---------------------------------------------------------------------------

const BRANDS = ['Newport Shine Car Detailing', 'Newport Shine Detailing', 'Newport Shine']

// Longest title that fits in 60 chars (counting '&' as the escaped '&amp;').
export function fitTitle(keyword, place, region = 'CA') {
  const options = [
    ...BRANDS.map((b) => `${keyword} ${place}, ${region} | ${b}`),
    ...BRANDS.map((b) => `${keyword} ${place} | ${b}`),
  ]
  const len = (t) => t.replace(/&/g, '&amp;').length
  return options.find((t) => len(t) <= 60) || options[options.length - 1]
}

export const HOME_CITY = 'Newport Beach'

// Schema offers: only what a customer can book. The wash never appears alone.
const DETAIL_OFFERS = [
  ['Basic Interior Detail', 150],
  ['Premium Interior Detail', 200],
  ['Basic Interior Detail + Exterior Wash', 200],
  ['Premium Interior Detail + Exterior Wash', 250],
]
const PREMIUM_OFFERS = [
  ['Premium Interior Detail', 200],
  ['Premium Interior Detail + Exterior Wash', 250],
]
const WASH_OFFERS = [
  ['Basic Interior Detail + Exterior Wash', 200],
  ['Premium Interior Detail + Exterior Wash', 250],
]

const PHOTO = {
  interior: { src: '/images/interior.webp', alt: 'Clean sedan interior with dashboard and seats after a detail' },
  door: { src: '/images/door-after.webp', alt: 'Truck door panel after an interior detail' },
  foamSuv: { src: '/images/foam-suv.webp', alt: 'SUV covered in foam during a hand wash' },
  foamSports: { src: '/images/foam-sportscar.webp', alt: 'Dark sports car with foam running down the paint' },
  tundra: { src: '/images/tundra.webp', alt: 'Pickup truck with fresh tire shine after a wash' },
}

const FAQ_TIME = { q: 'How long does it take?', a: 'A Basic Interior Detail usually takes 2 to 3 hours and a Premium Interior Detail 4 to 5 hours.' }
const FAQ_WASH = { q: 'Can I book only the exterior wash?', a: 'No. The Exterior Wash is a $50 add-on to the Basic or Premium Interior Detail.' }
const FAQ_ECO = { q: 'What products do you use?', a: 'Eco-friendly, biodegradable products that are tough on dirt and gentle on your car.' }
const FAQ_PAY = { q: 'Do I pay now or later?', a: 'Either. Prepay online with code PREPAY to save $15, or reserve your time and pay after the detail.' }
const FAQ_GUARANTEE = { q: 'What if something is missed?', a: 'Tell us. Every detail is backed by our satisfaction guarantee, and we will make it right.' }
const FAQ_HOURS = { q: 'Which days can I book?', a: 'Every day, with start times from 8 AM to 5 PM. Same-day bookings need at least 4 hours’ notice.' }

export const SERVICE_PAGES = [
  {
    path: '/eco-friendly-car-detailing-newport-beach',
    nav: 'Eco-friendly detailing',
    city: HOME_CITY,
    title: fitTitle('Eco-Friendly Car Detailing', HOME_CITY),
    description: 'Eco-friendly mobile car detailing in Newport Beach, CA with biodegradable products: Basic Interior $150 or Premium $200. Every day 8–5. Book online.',
    eyebrow: 'Eco-friendly detailing · Newport Beach, CA',
    h1: 'Eco-friendly car detailing in Newport Beach',
    lede: 'A thorough clean without harsh chemicals. We use biodegradable products that lift sand, salt and grime and are gentle on your car.',
    facts: ['From $150', 'Eco-friendly products', 'Every day 8–5'],
    card: 'premium',
    pkg: 'basic',
    photo: PHOTO.interior,
    intro: {
      h2: 'Clean car, lighter footprint',
      paras: [
        'Every Newport Shine detail uses eco-friendly, biodegradable products: strong enough for beach sand and salt film, gentle on the seats, carpet and trim.',
        'The Basic Interior Detail ($150, about 2 to 3 hours) covers triple-stage vacuuming, a complete interior surface wipe-down, and floor mats cleaned and restored.',
        'The Premium Interior Detail ($200, about 4 to 5 hours) adds a cabin application, dust elimination, interior windows, deep carpet cleaning, cloth and carpet extraction, full interior shampooing and a UV-protectant coating.',
      ],
    },
    pointsTitle: 'Why Newport Beach drivers book Newport Shine',
    points: [
      { title: 'Biodegradable products', text: 'Eco-friendly on every package.' },
      { title: 'We come to you', text: 'Home, office or a spot near the harbor.' },
      { title: 'Satisfaction guarantee', text: 'If something is not right, we will make it right.' },
    ],
    faqs: [
      FAQ_ECO,
      { q: 'Basic or Premium?', a: 'Basic is a thorough clean for a car without stains. Choose Premium when the seats or carpet need extraction and shampoo.' },
      FAQ_TIME,
      FAQ_PAY,
      FAQ_GUARANTEE,
    ],
    service: { type: 'Eco-friendly car detailing', offers: DETAIL_OFFERS },
  },
  {
    path: '/car-interior-shampoo-newport-beach',
    nav: 'Interior shampoo',
    city: HOME_CITY,
    title: fitTitle('Car Interior Shampoo', HOME_CITY),
    description: 'Car interior shampoo with cloth and carpet extraction in Newport Beach, CA, part of the $200 Premium Interior Detail (4–5 hours). Mobile, every day.',
    eyebrow: 'Shampoo & extraction · Newport Beach, CA',
    h1: 'Car interior shampoo in Newport Beach',
    lede: 'Wet towels, sunscreen, beach sand and spilled drinks soak into cloth seats and carpet. A full shampoo with extraction pulls it back out.',
    facts: ['$200 Premium', 'About 4–5 hours', 'Eco-friendly products'],
    card: 'premium',
    pkg: 'premium',
    photo: PHOTO.door,
    intro: {
      h2: 'How the shampoo works',
      paras: [
        'Full interior shampooing is part of the Premium Interior Detail. Three vacuum passes come first, so loose sand and debris are gone before any shampoo goes on.',
        'Cloth seats and carpet are shampooed and then extracted, which rinses the fibers and pulls the dirty water back out. Deep carpet cleaning, interior windows, dust elimination and a UV-protectant coating finish the cabin.',
        'Most everyday spills and stains come out. Old set-in stains, ink or dye transfer may lighten rather than disappear.',
      ],
    },
    pointsTitle: 'Good to know',
    points: [
      { title: 'Part of Premium', text: 'Shampoo and extraction come with the $200 Premium Interior Detail.' },
      { title: '4 to 5 hours', text: 'The usual time for a Premium Interior Detail.' },
      { title: 'Add the outside', text: 'The $50 Exterior Wash makes it $250 inside and out.' },
    ],
    faqs: [
      { q: 'Is shampoo in the Basic package?', a: 'No. Shampoo and extraction come with the Premium Interior Detail ($200). The Basic Interior Detail is vacuuming, a full wipe-down and floor mats.' },
      { q: 'Will every stain come out?', a: 'Most everyday stains do. Old set-in stains, ink or dye transfer may only lighten.' },
      FAQ_TIME,
      FAQ_ECO,
      FAQ_GUARANTEE,
    ],
    service: { type: 'Car interior shampoo and extraction', offers: PREMIUM_OFFERS },
  },
  {
    path: '/inside-and-out-detailing-newport-beach',
    nav: 'Inside & out',
    city: HOME_CITY,
    title: fitTitle('Inside & Out Detailing', HOME_CITY),
    description: 'Inside and out car detailing in Newport Beach, CA: Basic $150 or Premium $200 interior plus the $50 hand wash add-on. Mobile, eco-friendly products.',
    eyebrow: 'Interior + hand wash · Newport Beach, CA',
    h1: 'Inside & out detailing in Newport Beach',
    lede: 'Salt air dulls the paint and sand finds its way inside. We detail the cabin, then foam, hand wash and hand dry the outside in one visit.',
    facts: ['From $200', 'Hand wash & dry', 'We come to you'],
    card: 'combo',
    pkg: 'premium',
    photo: PHOTO.foamSports,
    intro: {
      h2: 'Interior first, then the wash',
      paras: [
        'The Exterior Wash is an add-on, so an inside-and-out visit starts with the Basic Interior Detail ($150) or the Premium Interior Detail ($200).',
        'For $50 more we hand wash the exterior, clean the rims in detail, scrub and degrease the tires, wipe the door jambs and panels, apply tire shine and hand dry the paint to avoid water spots.',
        'That makes $200 with the Basic package or $250 with the Premium package, with eco-friendly products throughout.',
      ],
    },
    pointsTitle: 'The whole car, one visit',
    points: [
      { title: 'Washed by hand', text: 'No tunnels: hand wash, detailed rims and a spot-free hand dry.' },
      { title: 'Eco-friendly', text: 'Biodegradable products inside and out.' },
      { title: '$15 off online', text: 'Use code PREPAY at checkout, or pay after the detail.' },
    ],
    faqs: [
      { q: 'How much is inside and out?', a: '$200 for the Basic Interior Detail with the Exterior Wash, or $250 for the Premium Interior Detail with the Exterior Wash.' },
      FAQ_WASH,
      FAQ_ECO,
      FAQ_PAY,
      FAQ_HOURS,
    ],
    service: { type: 'Interior car detail and exterior hand wash', offers: WASH_OFFERS },
  },
  {
    path: '/auto-detailing-cost-newport-beach',
    nav: 'Detailing cost',
    city: HOME_CITY,
    title: fitTitle('Auto Detailing Cost', HOME_CITY),
    description: 'Auto detailing cost in Newport Beach, CA: Basic Interior $150, Premium Interior $200, Exterior Wash add-on $50. Same price in every nearby city.',
    eyebrow: 'Cost · Newport Beach, CA',
    h1: 'Auto detailing cost in Newport Beach',
    lede: 'Two interior packages and one add-on, each with a flat price. Here is what each one includes and about how long it takes.',
    facts: ['Basic $150', 'Premium $200', 'Wash add-on $50'],
    card: 'premium',
    pkg: 'premium',
    photo: PHOTO.tundra,
    intro: {
      h2: 'Every price, in full',
      paras: [
        'Basic Interior Detail, $150, about 2 to 3 hours: triple-stage vacuuming for deep debris removal, a complete interior surface wipe-down, and floor mats cleaned and restored.',
        'Premium Interior Detail, $200, about 4 to 5 hours: triple-stage vacuuming, cabin application, dust elimination, interior windows, deep carpet cleaning, cloth and carpet extraction, full interior shampooing and a UV-protectant coating.',
        'Exterior Wash, +$50 on either package: hand wash, detailed rims, tire scrub and degrease, door jambs and panels, tire shine and a spot-free hand dry. Code PREPAY takes $15 off online.',
      ],
    },
    pointsTitle: 'No surprises',
    points: [
      { title: 'Same price nearby', text: 'Newport Beach and every city we serve pay the same.' },
      { title: 'We come to you', text: 'The price includes coming to your address.' },
      { title: 'Pay now or later', text: 'Prepay online for $15 off, or pay after the detail.' },
    ],
    faqs: [
      { q: 'What is the most complete visit?', a: 'The Premium Interior Detail with the Exterior Wash: $250, or $235 if you prepay online with code PREPAY.' },
      { q: 'Do nearby cities cost more?', a: 'No. Prices are the same in Newport Beach and every city we serve.' },
      FAQ_TIME,
      FAQ_WASH,
      FAQ_GUARANTEE,
    ],
    service: { type: 'Auto detailing', offers: DETAIL_OFFERS },
  },
]

// Place pages: same packages, prices and hours; local wording.
// `schemaCity` is the city used in the schema (a neighborhood's own city).
function placePage({ slug, place, schemaCity, areas, lede, paras, photo, faq, point }) {
  const where = schemaCity && schemaCity !== place ? `${place}, ${schemaCity}` : `${place}, CA`
  return {
    path: `/${slug}-car-detailing`,
    nav: place,
    city: place,
    schemaCity: schemaCity || place,
    isCity: true,
    title: fitTitle('Car Detailing', place),
    description: `Mobile car detailing in ${where}: Basic Interior $150, Premium $200 with shampoo, +$50 hand wash. Eco-friendly products, every day 8–5.`,
    eyebrow: `Mobile detailing · ${where}`,
    h1: `Car detailing in ${place}`,
    lede,
    facts: ['From $150', 'Same price as Newport Beach', 'Every day 8–5'],
    card: 'premium',
    pkg: 'premium',
    photo,
    areas,
    mapQuery: `${place}, CA`,
    intro: { h2: `Newport Shine in ${place}`, paras },
    pointsTitle: `Booking a detail in ${place}`,
    points: [
      { title: 'Same price', text: `No extra charge to come to ${place}.` },
      point,
      { title: 'Satisfaction guarantee', text: 'If something is not right, we will make it right.' },
    ],
    faqs: [faq, FAQ_TIME, FAQ_ECO, FAQ_PAY, FAQ_HOURS],
    service: { type: 'Mobile car detailing', offers: DETAIL_OFFERS },
  }
}

export const CITY_PAGES = [
  placePage({
    slug: 'corona-del-mar',
    place: 'Corona del Mar',
    schemaCity: 'Newport Beach',
    areas: ['Old Corona del Mar', 'Harbor View', 'Shorecliffs', 'Marguerite Avenue'],
    lede: 'Narrow streets, sea air and short driveways: we detail cars all over Corona del Mar right where they are parked.',
    paras: [
      'We come to homes in Old Corona del Mar, Harbor View and Shorecliffs, and to the streets around Marguerite Avenue.',
      'The Basic Interior Detail ($150) usually takes 2 to 3 hours. The Premium Interior Detail ($200) takes about 4 to 5 hours and adds extraction, full shampoo and UV protection.',
      'Add the $50 Exterior Wash to rinse off the salt film by hand.',
    ],
    photo: PHOTO.interior,
    point: { title: 'Right in town', text: 'Corona del Mar is part of Newport Beach.' },
    faq: { q: 'Do you cover Corona del Mar?', a: 'Yes. Corona del Mar gets the same prices and hours as the rest of Newport Beach.' },
  }),
  placePage({
    slug: 'newport-coast',
    place: 'Newport Coast',
    schemaCity: 'Newport Beach',
    areas: ['Pelican Hill', 'Crystal Cove', 'Newport Coast Drive', 'San Joaquin Hills Road'],
    lede: 'Gated communities and hillside homes above the ocean: we bring the full interior detail to Newport Coast.',
    paras: [
      'We detail cars at homes near Pelican Hill and Crystal Cove and along Newport Coast Drive and San Joaquin Hills Road.',
      'If your community is gated, add the gate details when you book so we can get to your car on time.',
      'Book the $150 Basic Interior Detail or the $200 Premium Interior Detail, plus the $50 Exterior Wash if you want the outside done.',
    ],
    photo: PHOTO.foamSports,
    point: { title: 'Gated communities', text: 'Tell us the gate details when you book.' },
    faq: { q: 'Can you get into my gated community?', a: 'Usually, yes. Add the gate or guard details when you book so we arrive on time.' },
  }),
  placePage({
    slug: 'balboa-island',
    place: 'Balboa Island',
    schemaCity: 'Newport Beach',
    areas: ['Marine Avenue', 'Little Balboa Island', 'the Grand Canal', 'Park Avenue'],
    lede: 'Tight alleys and garages on Balboa Island are no problem. We detail your car where it is parked.',
    paras: [
      'We come to homes on Balboa Island and Little Balboa Island, from Marine Avenue and Park Avenue to the houses along the Grand Canal.',
      'Garage or alley parking works as long as we can open the doors and reach the car.',
      'Choose the $150 Basic Interior Detail or the $200 Premium Interior Detail with extraction and full shampoo.',
    ],
    photo: PHOTO.door,
    point: { title: 'Garage or alley', text: 'Fine, as long as we can reach the car.' },
    faq: { q: 'My car is in a narrow garage. Is that OK?', a: 'Usually, yes, as long as we can open the doors and reach every part of the car.' },
  }),
  placePage({
    slug: 'costa-mesa',
    place: 'Costa Mesa',
    areas: ['Mesa Verde', 'Eastside Costa Mesa', 'South Coast Metro', 'Fairview Park'],
    lede: 'Just inland from Newport Beach, Costa Mesa homes and offices get the same Newport Shine detail at the same prices.',
    paras: [
      'We work in Mesa Verde and on the Eastside, around South Coast Metro and near Fairview Park.',
      'Office lots work too, as long as the lot allows it and we can reach the car.',
      'Add the $50 Exterior Wash to either package. Start times run every day from 8 AM to 5 PM.',
    ],
    photo: PHOTO.tundra,
    point: { title: 'Home or office', text: 'We detail the car where it is parked.' },
    faq: { q: 'Is there a travel charge for Costa Mesa?', a: 'No. Costa Mesa gets the same prices and hours as Newport Beach.' },
  }),
  placePage({
    slug: 'irvine',
    place: 'Irvine',
    areas: ['University Park', 'Turtle Rock', 'Westpark', 'Woodbridge'],
    lede: 'From Turtle Rock to Woodbridge, we bring the interior detail to Irvine driveways and office parking.',
    paras: [
      'We come to Irvine homes in University Park, Turtle Rock, Westpark and Woodbridge.',
      'Commuter cars and family SUVs book the same packages: the $150 Basic Interior Detail or the $200 Premium Interior Detail with extraction.',
      'Prepay online with code PREPAY to save $15, or pay after the detail.',
    ],
    photo: PHOTO.foamSuv,
    point: { title: 'Family cars welcome', text: 'Premium handles crumbs, spills and pet hair.' },
    faq: { q: 'Is there a travel charge for Irvine?', a: 'No. Irvine gets the same prices and hours as Newport Beach.' },
  }),
  placePage({
    slug: 'huntington-beach',
    place: 'Huntington Beach',
    areas: ['Huntington Harbour', 'Downtown Huntington Beach', 'Adams Avenue', 'Brookhurst Street'],
    lede: 'Beach days leave sand everywhere. We clean it out of your car at your Huntington Beach home.',
    paras: [
      'We detail cars in Huntington Harbour, near Downtown Huntington Beach, and in the neighborhoods off Adams Avenue and Brookhurst Street.',
      'Sand in the carpet comes out with triple-stage vacuuming; the Premium Interior Detail adds shampoo and extraction for the rest.',
      'Add the $50 Exterior Wash for a hand wash and a spot-free hand dry.',
    ],
    photo: PHOTO.interior,
    point: { title: 'Beach sand, gone', text: 'Three vacuum passes in every package.' },
    faq: { q: 'Is there a travel charge for Huntington Beach?', a: 'No. Huntington Beach gets the same prices and hours as Newport Beach.' },
  }),
  placePage({
    slug: 'fountain-valley',
    place: 'Fountain Valley',
    areas: ['Mile Square Regional Park', 'Warner Avenue', 'Slater Avenue', 'Magnolia Street'],
    lede: 'A short drive north, Fountain Valley drivers get the full Newport Shine detail without leaving home.',
    paras: [
      'We come to homes near Mile Square Regional Park and along Warner Avenue, Slater Avenue and Magnolia Street.',
      'A Basic Interior Detail usually takes 2 to 3 hours; a Premium Interior Detail about 4 to 5 hours.',
      'Prices are the same as in Newport Beach, with the $50 Exterior Wash available on either package.',
    ],
    photo: PHOTO.tundra,
    point: { title: 'Plan your day', text: 'Basic 2–3 hours, Premium 4–5 hours.' },
    faq: { q: 'Is there a travel charge for Fountain Valley?', a: 'No. Fountain Valley gets the same prices and hours as Newport Beach.' },
  }),
  placePage({
    slug: 'laguna-beach',
    place: 'Laguna Beach',
    areas: ['North Laguna', 'Top of the World', 'Bluebird Canyon', 'Laguna Canyon Road'],
    lede: 'Down the coast from Newport, Laguna Beach homes get the same eco-friendly detail at the same prices.',
    paras: [
      'We detail cars in North Laguna, up at Top of the World, in Bluebird Canyon and along Laguna Canyon Road.',
      'Steep driveways and street parking work, as long as we can reach all sides of the car.',
      'Book the $150 Basic Interior Detail or the $200 Premium Interior Detail, and add the $50 Exterior Wash for the outside.',
    ],
    photo: PHOTO.foamSports,
    point: { title: 'Eco-friendly', text: 'Biodegradable products on every job.' },
    faq: { q: 'Is there a travel charge for Laguna Beach?', a: 'No. Laguna Beach gets the same prices and hours as Newport Beach.' },
  }),
]

export const LANDING_PAGES = [...SERVICE_PAGES, ...CITY_PAGES]

export function findLanding(path) {
  return LANDING_PAGES.find((p) => p.path === path)
}
