import { Link } from 'react-router-dom'
import { Check, MapPin, Phone } from 'lucide-react'
import { Packages, FaqSection, FinalCta } from './Home'
import { ServiceChips, AreaChips } from '../components/LinkChips'
import { SITE, SERVICES } from '../lib/site'

// One template for every SEO landing page in src/lib/pages.js.

const basic = SERVICES.find((s) => s.id === 'basic')
const premium = SERVICES.find((s) => s.id === 'premium')
const exterior = SERVICES.find((s) => s.id === 'exterior')

// Hero price card: the Premium detail, or 'combo' = Premium + Exterior Wash.
// The Exterior Wash is never shown as a product on its own.
function PriceCard({ page }) {
  const combo = page.card === 'combo'
  const name = combo ? `${premium.name} + ${exterior.name}` : premium.name
  const price = combo ? premium.price + exterior.price : premium.price
  const items = combo
    ? ['Everything in the Premium Interior Detail', 'Full interior shampooing', 'Cloth & carpet extraction', 'Hand-washed exterior', 'Detailed rim cleaning', 'Spot-free hand drying']
    : premium.features
  return (
    <aside className="lp-card" aria-label={name}>
      <div className="lp-card-top">
        <div>
          <h2 className="lp-card-name">{name}</h2>
          <p>About {premium.duration}{combo ? ' plus the wash' : ''}.</p>
        </div>
        <p className="price-mark"><small>$</small>{price}</p>
      </div>
      <ul className="ticks">
        {items.map((f) => <li key={f}><Check size={18} aria-hidden="true" />{f}</li>)}
      </ul>
      <Link to={combo ? '/book?service=premium&exterior=1' : '/book?service=premium'} className="btn btn-solid lp-card-btn">Book this detail</Link>
      <p className="lp-card-note">
        {combo
          ? `Or the ${basic.name} + wash for $${basic.price + exterior.price}, or a detail alone from $${basic.price}.`
          : `Or the ${basic.name} for $${basic.price}. Prepay with code PREPAY to save $15.`}
      </p>
    </aside>
  )
}

// Place pages: local streets + map.
function Local({ page }) {
  return (
    <section className="area">
      <div className="container area-grid">
        <div className="area-card">
          <h2>Where we work in {page.city}</h2>
          <p>We come to homes and workplaces across {page.city}. Not sure about your address? Call <a href={SITE.phoneHref}>{SITE.phone}</a>.</p>
          <ul className="lp-areas">
            {page.areas.map((a) => <li key={a}><MapPin size={14} aria-hidden="true" /> {a.replace(/^the /, '')}</li>)}
          </ul>
        </div>
        <div className="area-map">
          <iframe
            title={`Map of ${page.mapQuery}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(page.mapQuery)}&z=13&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  )
}

export default function Landing({ page }) {
  const { intro } = page
  return (
    <>
      <section className="lp-hero">
        <div className="container lp-grid">
          <div>
            <nav className="lp-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.nav}</span>
            </nav>
            <p className="hero-kicker">{page.eyebrow}</p>
            <h1 className="lp-title">{page.h1}</h1>
            <p className="hero-sub">{page.lede}</p>
            <div className="hero-cta">
              <Link to={`/book?service=${page.pkg}`} className="btn btn-light btn-lg">Book your detail</Link>
              <a href={SITE.phoneHref} className="btn btn-ghost-light btn-lg"><Phone size={18} aria-hidden="true" /> {SITE.phone}</a>
            </div>
            <ul className="lp-facts">
              {page.facts.map((f) => <li key={f}><Check size={16} aria-hidden="true" /> {f}</li>)}
            </ul>
          </div>
          <PriceCard page={page} />
        </div>
      </section>

      <section className="about lp-intro">
        <div className="container lp-intro-grid">
          <div>
            <h2>{intro.h2}</h2>
            {intro.paras.map((p) => <p key={p} className="lp-p">{p}</p>)}
          </div>
          <figure className="lp-photo">
            <img src={page.photo.src} alt={page.photo.alt} loading="lazy" />
          </figure>
        </div>
      </section>

      <section className="how lp-points">
        <div className="container">
          <h2>{page.pointsTitle}</h2>
          <ul className="how-steps">
            {page.points.map((pt, i) => (
              <li key={pt.title}>
                <span className="how-n">{i + 1}</span>
                <h3>{pt.title}</h3>
                <p>{pt.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Packages title="Every price, posted" showLinks={false} />

      {page.isCity && <Local page={page} />}

      <FaqSection items={page.faqs} title={page.isCity ? `${page.city} questions` : 'Questions, answered'} />

      <section className="lp-related" aria-label="More from Newport Shine Car Detailing">
        <div className="container">
          <h2 className="lp-related-title">More detailing services</h2>
          <ServiceChips exclude={page.path} home />
          <h2 className="lp-related-title">Areas we serve</h2>
          <AreaChips exclude={page.path} home />
        </div>
      </section>

      <FinalCta />
    </>
  )
}
