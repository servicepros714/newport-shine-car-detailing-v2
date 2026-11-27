import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { SERVICE_PAGES, CITY_PAGES, HOME_CITY } from '../lib/pages'

// Link chips to the SEO landing pages (home, footer, landing pages, 404).
export function ServiceChips({ exclude, home = false }) {
  return (
    <ul className="lchips">
      {home && <li className="is-home"><Link to="/">Auto detailing in {HOME_CITY}</Link></li>}
      {SERVICE_PAGES.filter((p) => p.path !== exclude).map((p) => (
        <li key={p.path}><Link to={p.path}>{p.nav}</Link></li>
      ))}
    </ul>
  )
}

export function AreaChips({ exclude, home = false }) {
  return (
    <ul className="lchips" aria-label="Areas we serve">
      {home && <li className="is-home"><Link to="/"><MapPin size={14} aria-hidden="true" /> {HOME_CITY}</Link></li>}
      {CITY_PAGES.filter((p) => p.path !== exclude).map((p) => (
        <li key={p.path}><Link to={p.path}><MapPin size={14} aria-hidden="true" /> {p.city}</Link></li>
      ))}
    </ul>
  )
}
