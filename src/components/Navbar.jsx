import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Phone, X, MapPin } from 'lucide-react'
import { SITE } from '../lib/site'
import { ActionButtons } from './MobileActionBar'

const LINKS = [
  { to: '/#results', label: 'Results' },
  { to: '/#packages', label: 'Services' },
  { to: '/#how', label: 'How It Works' },
  { to: '/#gallery', label: 'Gallery' },
  { to: '/#about', label: 'About' },
  { to: '/#area', label: 'Service Area' },
]

export default function Navbar({ minimal = false }) {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()

  useEffect(() => setOpen(false), [pathname, hash])

  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.classList.remove('menu-open')
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className="site-header">
      {!minimal && (
        <div className="utility">
          <div className="container utility-inner">
            <span>
              <MapPin size={14} aria-hidden="true" /> Mobile detailing in {SITE.city}
            </span>
            <a href={SITE.phoneHref}>
              <Phone size={14} aria-hidden="true" /> {SITE.phone}
            </a>
          </div>
        </div>
      )}

      <div className="nav-bar">
        <div className="container nav-inner">
          <Link to="/" className="brand" aria-label={`${SITE.name} home`}>
            <img src="/images/logo-sm.png" alt={SITE.name} width="240" height="111" />
          </Link>

          {minimal ? (
            <a className="btn btn-outline btn-sm nav-call" href={SITE.phoneHref}>
              <Phone size={16} aria-hidden="true" /> {SITE.phone}
            </a>
          ) : (
            <>
              <nav className="nav-links" aria-label="Primary">
                {LINKS.map((l) => (
                  <Link key={l.to} to={l.to}>
                    {l.label}
                  </Link>
                ))}
              </nav>
              <Link to="/book" className="btn btn-solid btn-sm nav-book">
                Book Online
              </Link>
              <button
                type="button"
                className="nav-toggle"
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                aria-controls="mobile-menu"
                onClick={() => setOpen((o) => !o)}
              >
                {open ? <X size={26} /> : <Menu size={26} />}
              </button>
            </>
          )}
        </div>
      </div>

      {!minimal && (
        <div id="mobile-menu" className={`drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
          <nav className="drawer-links" aria-label="Mobile">
            {LINKS.map((l) => (
              <Link key={l.to} to={l.to} tabIndex={open ? 0 : -1}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="drawer-foot">
            <p className="drawer-note">
              {SITE.city} &middot; Mon-Sun, by appointment
            </p>
            <ActionButtons onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </header>
  )
}
