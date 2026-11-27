import { SITE, FAQS, SITE_URL, GOOGLE_PROFILE_URL, SERVICES } from './site.js';

const PACKAGES = SERVICES.filter((s) => s.group === 'interior');
const EXTERIOR = SERVICES.find((s) => s.id === 'exterior');
import { LANDING_PAGES, CITY_PAGES, HOME_CITY, fitTitle, findLanding } from './pages.js';

// Per-route <head> tags. Used by the browser (<Seo /> in App.jsx) on every
// navigation and by scripts/prerender.js at build time, so both stay identical.

const OG_IMAGE = { src: '/og-image.jpg', w: 1200, h: 630, alt: 'Newport Shine Car Detailing, mobile car detailing in Newport Beach, CA' };
const abs = (path) => `${SITE_URL}${path === '/' ? '/' : path}`;

const BUSINESS_ID = `${SITE_URL}/#business`;
const basic = PACKAGES.find((s) => s.id === 'basic');
const premium = PACKAGES.find((s) => s.id === 'premium');

function businessNode() {
  const node = {
    // AutomotiveBusiness, not AutoWash: mobile interior detailing; the wash is only an add-on.
    '@type': 'AutomotiveBusiness',
    '@id': BUSINESS_ID,
    name: SITE.name,
    url: abs('/'),
    telephone: SITE.phoneSchema,
    image: abs(OG_IMAGE.src),
    logo: abs('/icon-512.png'),
    // Cheapest visit (Basic) to the most complete one (Premium + wash). Never the add-on alone.
    priceRange: `$${basic.price}–$${premium.price + EXTERIOR.price}`,
    // Address exactly as the Google Business Profile shows it.
    address: { '@type': 'PostalAddress', streetAddress: SITE.street, addressLocality: HOME_CITY, addressRegion: 'CA', postalCode: SITE.postalCode, addressCountry: 'US' },
    areaServed: [HOME_CITY, ...CITY_PAGES.map((p) => p.schemaCity || p.city)].map((c) => ({ '@type': 'City', name: `${c}, CA` })),
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '08:00',
        closes: '17:00',
      },
    ],
  };
  if (GOOGLE_PROFILE_URL) node.sameAs = [GOOGLE_PROFILE_URL];
  return node;
}

const faqNode = (faqs) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

const crumbsNode = (page) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
    { '@type': 'ListItem', position: 2, name: page.nav, item: abs(page.path) },
  ],
});

const serviceNode = (page) => ({
  '@type': 'Service',
  name: page.h1,
  serviceType: page.service.type,
  url: abs(page.path),
  provider: { '@id': BUSINESS_ID },
  areaServed: { '@type': 'City', name: `${page.schemaCity || page.city}, CA` },
  offers: page.service.offers.map(([name, price]) => ({ '@type': 'Offer', name, price: String(price), priceCurrency: 'USD' })),
});

const HOME = {
  title: fitTitle('Auto Detailing', HOME_CITY),
  description:
    'Mobile auto detailing in Newport Beach, CA, every day 8 AM to 5 PM. Basic Interior $150, Premium Interior $200, +$50 hand wash. Eco-friendly products.',
};

const FLOW = {
  '/book': {
    title: 'Book Car Detailing in Newport Beach | Newport Shine',
    description: 'Book Newport Shine Car Detailing in Newport Beach: choose the Basic or Premium Interior Detail, add the $50 exterior wash, and pick any day from 8 to 5.',
  },
  '/checkout': { title: 'Checkout | Newport Shine Car Detailing', description: 'Confirm and pay for your Newport Shine Car Detailing appointment.', noindex: true },
  '/confirmation': { title: 'Booking Confirmed | Newport Shine Car Detailing', description: 'Your Newport Shine Car Detailing appointment is booked.', noindex: true },
};

const NOT_FOUND = {
  title: 'Page Not Found | Newport Shine Car Detailing',
  description: 'This page does not exist. See our mobile car detailing services in Newport Beach or book online.',
  noindex: true,
};

// Every route that gets its own prerendered HTML file. `ssr: false` routes ship
// only their head tags; the page itself renders in the browser.
// /404 becomes dist/404.html, which Cloudflare serves (with a 404 status) for unknown URLs.
export const ROUTES = [
  { path: '/', ssr: true, sitemap: true, priority: '1.0' },
  ...LANDING_PAGES.map((p) => ({ path: p.path, ssr: true, sitemap: true, priority: '0.9' })),
  { path: '/book', ssr: false, sitemap: true, priority: '0.6' },
  { path: '/checkout', ssr: false, sitemap: false },
  { path: '/confirmation', ssr: false, sitemap: false },
  { path: '/404', ssr: true, sitemap: false },
];

export function pageMeta(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const page = findLanding(path);
  if (page) {
    return {
      title: page.title,
      description: page.description,
      canonical: abs(page.path),
      jsonLd: [businessNode(), serviceNode(page), faqNode(page.faqs), crumbsNode(page)],
    };
  }
  const flow = FLOW[path];
  if (flow) return { ...flow, canonical: abs(path), jsonLd: [] };
  if (path === '/') {
    return {
      ...HOME,
      canonical: abs('/'),
      jsonLd: [
        { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: SITE.name, url: abs('/') },
        businessNode(),
        faqNode(FAQS),
      ],
    };
  }
  // Unknown path: the 404 page. noindex, canonical to home.
  return { ...NOT_FOUND, canonical: abs('/'), jsonLd: [] };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Head markup for a route. Every tag carries data-seo so the browser can swap
// the whole set on navigation.
export function headTags(meta) {
  const og = abs(OG_IMAGE.src);
  const tags = [
    `<title data-seo>${esc(meta.title)}</title>`,
    `<meta data-seo name="description" content="${esc(meta.description)}" />`,
    `<link data-seo rel="canonical" href="${esc(meta.canonical)}" />`,
    meta.noindex ? '<meta data-seo name="robots" content="noindex, follow" />' : '',
    '<meta data-seo property="og:type" content="website" />',
    `<meta data-seo property="og:site_name" content="${esc(SITE.name)}" />`,
    '<meta data-seo property="og:locale" content="en_US" />',
    `<meta data-seo property="og:url" content="${esc(meta.canonical)}" />`,
    `<meta data-seo property="og:title" content="${esc(meta.title)}" />`,
    `<meta data-seo property="og:description" content="${esc(meta.description)}" />`,
    `<meta data-seo property="og:image" content="${og}" />`,
    `<meta data-seo property="og:image:width" content="${OG_IMAGE.w}" />`,
    `<meta data-seo property="og:image:height" content="${OG_IMAGE.h}" />`,
    `<meta data-seo property="og:image:alt" content="${esc(OG_IMAGE.alt)}" />`,
    '<meta data-seo name="twitter:card" content="summary_large_image" />',
    `<meta data-seo name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta data-seo name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta data-seo name="twitter:image" content="${og}" />`,
  ];
  if (meta.jsonLd.length) {
    const graph = JSON.stringify({ '@context': 'https://schema.org', '@graph': meta.jsonLd }).replace(/</g, '\\u003c');
    tags.push(`<script data-seo type="application/ld+json">${graph}</script>`);
  }
  return tags.filter(Boolean).join('\n    ');
}

// Browser: replace the current data-seo tags with the ones for `pathname`.
export function applyHead(pathname) {
  const meta = pageMeta(pathname);
  const current = document.querySelector('link[data-seo][rel="canonical"]')?.getAttribute('href');
  if (current === meta.canonical && document.title === meta.title) return;
  document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove());
  const tpl = document.createElement('template');
  tpl.innerHTML = headTags(meta);
  document.head.append(...tpl.content.childNodes);
  document.title = meta.title;
}
