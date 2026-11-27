import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { BookingProvider } from './lib/BookingContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import MobileActionBar from './components/MobileActionBar'
import Home from './pages/Home'
import Book from './pages/Book'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import Landing from './pages/Landing'
import NotFound from './pages/NotFound'
import Seo from './components/Seo'
import { LANDING_PAGES } from './lib/pages'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        // wait one frame so the page has rendered
        requestAnimationFrame(() => el.scrollIntoView({ behavior: 'auto', block: 'start' }))
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  const { pathname } = useLocation()
  const inFlow = ['/book', '/checkout', '/confirmation'].includes(pathname)

  return (
    <BookingProvider>
      <Seo />
      <ScrollManager />
      <Navbar minimal={inFlow} />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          {LANDING_PAGES.map((p) => (
            <Route key={p.path} path={p.path} element={<Landing page={p} />} />
          ))}
          <Route path="/book" element={<Book />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/confirmation" element={<Confirmation />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!inFlow && <Footer />}
      {!inFlow && <MobileActionBar />}
      <Toaster
        position="top-center"
        toastOptions={{ style: { fontFamily: 'Figtree, sans-serif', fontWeight: 600, borderRadius: '10px' } }}
      />
    </BookingProvider>
  )
}
