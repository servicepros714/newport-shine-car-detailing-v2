import { Link } from 'react-router-dom'
import { Phone, MapPin, Clock } from 'lucide-react'
import { SITE, SERVICES } from '../lib/site'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-logo">
            <img src="/images/logo-sm.png" alt={SITE.name} width="240" height="111" loading="lazy" />
          </div>
          <a className="footer-phone" href={SITE.phoneHref}>
            <span>Call or text</span>
            <strong>{SITE.phone}</strong>
          </a>
        </div>

        <div className="footer-grid">
          <div>
            <h3>Services</h3>
            <ul>
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <Link to={`/book?service=${s.id}`}>
                    {s.name} <span className="footer-price">{s.addOn ? `+$${s.price}` : `$${s.price}`}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>
              <li><Link to="/#results">Before &amp; after</Link></li>
              <li><Link to="/#how">How it works</Link></li>
              <li><Link to="/#gallery">Gallery</Link></li>
              <li><Link to="/#about">About us</Link></li>
            </ul>
          </div>
          <div>
            <h3>Find us</h3>
            <ul className="footer-contact">
              <li><MapPin size={16} aria-hidden="true" /> {SITE.city}</li>
              <li><Clock size={16} aria-hidden="true" /> Mon-Sun, by appointment</li>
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
