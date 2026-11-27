import { Link } from 'react-router-dom'
import { ArrowRight, Check, MapPin, Phone, Clock, ChevronDown, Star } from 'lucide-react'
import { SITE, SERVICES, FAQS, REVIEWS, GOOGLE_PROFILE_URL, GOOGLE_RATING } from '../lib/site'
import BeforeAfter from '../components/BeforeAfter'
import { ServiceChips, AreaChips } from '../components/LinkChips'

const priceText = (s) => (s.addOn ? `+$${s.price}` : `$${s.price}`)

function Hero() {
  return (
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <h1 className="hero-kicker">Mobile auto detailing in {SITE.city}</h1>
          <p className="hero-title">Showroom shine, delivered to your driveway.</p>
          <p className="hero-sub">
            Deep interior cleaning and hand-washed exteriors from Newport Shine, with eco-friendly products. Pick a
            package, choose a time, and we come to you.
          </p>
          <div className="hero-cta">
            <Link to="/book" className="btn btn-light btn-lg">
              Book Online
            </Link>
            <a href={SITE.phoneHref} className="btn btn-ghost-light btn-lg">
              <Phone size={18} aria-hidden="true" /> {SITE.phone}
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-photo hero-photo-main">
            <img src="/images/foam-suv.webp" alt="SUV covered in thick wash foam during a hand wash" width="1000" height="1280" />
          </div>
          <div className="hero-photo hero-photo-sub">
            <img src="/images/tundra.webp" alt="Blue pickup truck with freshly dressed tires" width="1000" height="969" loading="lazy" />
          </div>
        </div>
      </div>

      <div className="container quick-wrap">
        <div className="quick">
          <p className="quick-label">Start your booking</p>
          <div className="quick-options">
            {SERVICES.filter((s) => !s.addOn).map((s) => (
              <Link key={s.id} to={`/book?service=${s.id}`} className="quick-opt">
                <span className="quick-name">{s.name}</span>
                <span className="quick-price">{priceText(s)}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Results() {
  return (
    <section id="results" className="results">
      <div className="container results-grid">
        <div className="results-copy">
          <h2>Same door panel, very different result.</h2>
          <p>
            Grime in the switch plates, haze on the trim, spots on the speaker cover. Drag the handle to see what
            a proper interior wipe-down and deep clean does.
          </p>
          <Link to="/book?service=premium" className="btn btn-light">
            Book a Premium Interior Detail
          </Link>
        </div>
        <div className="results-slider">
          <BeforeAfter
            before="/images/door-before.webp"
            after="/images/door-after.webp"
            beforeAlt="Truck door panel before detailing, dusty with visible marks"
            afterAlt="Same door panel after detailing, clean and even in tone"
          />
          <p className="results-hint">Drag the handle to compare</p>
        </div>
      </div>
    </section>
  )
}

export function Packages({ title = 'Two interior details. One exterior wash.', showLinks = true }) {
  const details = SERVICES.filter((s) => !s.addOn)
  const wash = SERVICES.find((s) => s.addOn)
  return (
    <section id="packages" className="packages">
      <div className="container">
        <div className="section-head">
          <h2>{title}</h2>
          <p>
            Choose Basic or Premium for the inside, then add the Exterior Wash for +${wash.price}. Same prices in
            every city we serve.
          </p>
        </div>

        <div className="pkg-grid">
          {details.map((s) => (
            <article key={s.id} className={`pkg${s.featured ? ' pkg-featured' : ''}`}>
              <div className="pkg-head">
                <h3>{s.name}</h3>
                {s.featured && <span className="pkg-flag">Most thorough</span>}
              </div>
              <p className="price-mark" aria-label={`${s.price} dollars`}>
                <small>$</small>
                {s.price}
              </p>
              <p className="pkg-blurb">{s.blurb}</p>
              <p className="pkg-time"><Clock size={16} aria-hidden="true" /> About {s.duration}</p>
              <ul className="ticks">
                {s.features.map((f) => (
                  <li key={f}>
                    <Check size={18} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <article className="addon">
          <div className="addon-price">
            <p className="price-mark price-mark-lg" aria-label={`plus ${wash.price} dollars`}>
              <small>+$</small>
              {wash.price}
            </p>
          </div>
          <div className="addon-body">
            <h3>{wash.name}</h3>
            <p>{wash.blurb}</p>
            <ul className="ticks ticks-2">
              {wash.features.map((f) => (
                <li key={f}>
                  <Check size={18} aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </article>

        <div className="packages-cta">
          <Link to="/book" className="btn btn-solid btn-lg">
            Book Now <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        {showLinks && (
          <div className="pkg-links">
            <h3>More about each service</h3>
            <ServiceChips />
          </div>
        )}
      </div>
    </section>
  )
}

const STEPS = [
  { n: '1', title: 'Choose your detail', text: 'Pick Basic or Premium, add the Exterior Wash if you like, then a day and time that suits you.' },
  { n: '2', title: 'We come to you', text: 'Tell us where the car is parked in Newport Beach and we arrive at your booked time.' },
  { n: '3', title: 'Pay and enjoy', text: 'Prepay online and save $15, or pay after the job. Every detail is backed by our satisfaction guarantee.' },
]

function HowItWorks() {
  return (
    <section id="how" className="how">
      <div className="container">
        <h2>Booked in about a minute.</h2>
        <ol className="how-steps">
          {STEPS.map((s) => (
            <li key={s.n}>
              <span className="how-n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Gallery() {
  return (
    <section id="gallery" className="gallery">
      <div className="container">
        <div className="section-head section-head-row">
          <h2>Fresh off the job.</h2>
          <p>A look at recent work.</p>
        </div>
        <div className="mosaic">
          <figure className="m-a">
            <img src="/images/interior.webp" alt="Clean sedan interior with dashboard and seats" loading="lazy" />
            <figcaption>Interior detail</figcaption>
          </figure>
          <figure className="m-b">
            <img src="/images/foam-sportscar.webp" alt="Dark sports car with foam running down the paint and red brake calipers" loading="lazy" />
            <figcaption>Foam pre-soak and wheels</figcaption>
          </figure>
          <figure className="m-c">
            <img src="/images/foam-suv.webp" alt="SUV fully covered in foam" loading="lazy" />
            <figcaption>Hand wash</figcaption>
          </figure>
          <figure className="m-d">
            <img src="/images/tundra.webp" alt="Pickup truck rear wheel with fresh tire shine" loading="lazy" />
            <figcaption>Tires and paint</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}

const PROMISES = [
  { title: 'We come to you', text: 'Home, office or a parking spot near the harbor. Give us the address when you book.' },
  { title: 'Hand-washed, hand-dried', text: 'No automated tunnels. The Exterior Wash is done by hand, from rims to a spot-free dry.' },
  { title: 'Straightforward pricing', text: '$150 Basic, $200 Premium, +$50 Exterior Wash, the same in every city we serve.' },
  { title: 'Eco-friendly products', text: 'Biodegradable products that are tough on dirt and gentle on your car.' },
]

function About() {
  return (
    <section id="about" className="about">
      <div className="container about-grid">
        <div className="about-lead">
          <h2>Coastal driving is hard on a car.</h2>
          <p>
            Sand in the carpet, salt on the glass and sun on the dashboard add up fast. Newport Shine is a
            Newport Beach detailing business that cleans up after all of it, one car at a time.
          </p>
        </div>
        <ul className="promises">
          {PROMISES.map((p) => (
            <li key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Area() {
  return (
    <section id="area" className="area">
      <div className="container area-grid">
        <div className="area-card">
          <h2>Serving {SITE.city}</h2>
          <ul className="area-list">
            <li>
              <MapPin size={20} aria-hidden="true" />
              <span>We travel to your address in Newport Beach and the cities below, at the same prices.</span>
            </li>
            <li>
              <Clock size={20} aria-hidden="true" />
              <span>{SITE.hours}</span>
            </li>
            <li>
              <Phone size={20} aria-hidden="true" />
              <a href={SITE.phoneHref}>{SITE.phone}</a>
            </li>
          </ul>
          <AreaChips home />
          <Link to="/book" className="btn btn-solid">
            Book Online
          </Link>
        </div>
        <div className="area-map">
          <iframe
            title={`Map of ${SITE.name}, ${SITE.city}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(`${SITE.street}, ${SITE.city} ${SITE.postalCode}`)}&z=13&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  )
}

function Reviews() {
  if (!REVIEWS.length) return null
  return (
    <section id="reviews" className="nreviews">
      <div className="container">
        <div className="section-head">
          <h2>What customers say</h2>
          {GOOGLE_RATING && GOOGLE_PROFILE_URL && (
            <p>
              Rated {GOOGLE_RATING.value.toFixed(1)} from {GOOGLE_RATING.count} reviews on{' '}
              <a href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer">Google</a>.
            </p>
          )}
        </div>
        <ul className="nreviews-grid">
          {REVIEWS.map((r) => (
            <li key={r.name}>
              <span className="nreviews-stars" aria-label="5 out of 5 stars">
                {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={16} fill="currentColor" aria-hidden="true" />)}
              </span>
              <blockquote>{r.text}</blockquote>
              <cite>{r.name} · Google review</cite>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function FaqSection({ items = FAQS, title = 'Questions, answered' }) {
  return (
    <section id="faq" className="nfaq">
      <div className="container nfaq-grid">
        <div className="section-head">
          <h2>{title}</h2>
          <p>Anything else? Call <a href={SITE.phoneHref}>{SITE.phone}</a>.</p>
        </div>
        <div className="nfaq-list">
          {items.map((f) => (
            <details key={f.q}>
              <summary><span>{f.q}</span><ChevronDown size={20} aria-hidden="true" /></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FinalCta() {
  return (
    <section className="cta">
      <div className="container cta-inner">
        <h2>Pick a day. We&apos;ll handle the shine.</h2>
        <div className="cta-actions">
          <Link to="/book" className="btn btn-light btn-lg">
            Book Online
          </Link>
          <a href={SITE.phoneHref} className="btn btn-ghost-light btn-lg">
            <Phone size={18} aria-hidden="true" /> Call Now
          </a>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <Results />
      <Packages />
      <HowItWorks />
      <Gallery />
      <About />
      <Reviews />
      <Area />
      <FaqSection />
      <FinalCta />
    </>
  )
}