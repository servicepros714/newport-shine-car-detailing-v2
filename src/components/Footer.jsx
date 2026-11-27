import { Link } from 'react-router-dom'
import { Phone, MapPin, Clock } from 'lucide-react'
import { SITE, GOOGLE_PROFILE_URL } from '../lib/site'
import { SERVICE_PAGES, CITY_PAGES } from '../lib/pages'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-logo">
            <img src="/images/logo-sm.png" alt={SITE.name} width="240" height="111" loading="lazy" />
          </div>
          <a className="footer-phone" href={SITE.phoneHref}>
            <span>Call us</span>
            <strong>{SITE.phone}</strong>
          </a>
        </div>

        <div className="footer-grid footer-grid-4">
          <div>
            <h3>Services</h3>
            <ul>
              <li><Link to="/">Auto detailing in Newport Beach</Link></li>
              {SERVICE_PAGES.map((p) => (
                <li key={p.path}><Link to={p.path}>{p.nav}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Areas</h3>
            <ul>
              {CITY_PAGES.map((p) => <li key={p.path}><Link to={p.path}>{p.city}</Link></li>)}
            </ul>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>
              <li><Link to="/#results">Before &amp; after</Link></li>
              <li><Link to="/#how">How it works</Link></li>
              <li><Link to="/#gallery">Gallery</Link></li>
              <li><Link to="/#about">About us</Link></li>
              <li><Link to="/#faq">FAQ</Link></li>
            </ul>
          </div>
          <div>
            <h3>Find us</h3>
            <ul className="footer-contact">
              <li><MapPin size={16} aria-hidden="true" /> {SITE.street}, {SITE.city} {SITE.postalCode}</li>
              <li><Clock size={16} aria-hidden="true" /> {SITE.hours}</li>
              {GOOGLE_PROFILE_URL && <li><a href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer">Google reviews</a></li>}
              <li><Phone size={16} aria-hidden="true" /> <a href={SITE.phoneHref}>{SITE.phone}</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} {SITE.name}. All rights reserved.</span>
          <Link to="/book">Book online</Link>
        </div>
      </div>
    </footer>
  )
}
