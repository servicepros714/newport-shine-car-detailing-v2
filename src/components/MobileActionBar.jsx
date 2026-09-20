import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, Phone } from 'lucide-react'
import { SITE } from '../lib/site'

// Two-button bar used inside the mobile menu and as the sticky bottom bar on mobile.
export function ActionButtons({ onNavigate }) {
  return (
    <div className="action-buttons">
      <a className="btn btn-outline" href={SITE.phoneHref} onClick={onNavigate}>
        <Phone size={18} aria-hidden="true" />
        Call Now
      </a>
      <Link className="btn btn-solid" to="/book" onClick={onNavigate}>
        <CalendarCheck size={18} aria-hidden="true" />
        Book Online
      </Link>
    </div>
  )
}

// Slides up on mobile once the visitor scrolls past the hero.
export default function MobileActionBar() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className={`mobile-bar${show ? ' is-visible' : ''}`} aria-hidden={!show}>
      <ActionButtons />
    </div>
  )
}
