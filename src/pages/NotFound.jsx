import { Link } from 'react-router-dom'
import { ServiceChips, AreaChips } from '../components/LinkChips'

// Prerendered as dist/404.html, which Cloudflare Pages serves (with a 404 status) for unknown URLs.
export default function NotFound() {
  return (
    <section className="nf">
      <div className="container">
        <h1>This page isn&apos;t here.</h1>
        <p>The link may be old or mistyped. See our detailing services and the areas we serve, or book a detail.</p>
        <ServiceChips home />
        <AreaChips />
        <div className="nf-actions">
          <Link to="/" className="btn btn-outline">Home</Link>
          <Link to="/book" className="btn btn-solid">Book online</Link>
        </div>
      </div>
    </section>
  )
}
