import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CalendarPlus, CheckCircle2, Phone } from 'lucide-react'
import { format } from 'date-fns'
import { SITE } from '../lib/site'
import { serviceLabel } from '../lib/pricing'
import { parseIso, slotLabel } from '../lib/slots'
import { createBooking } from '../lib/bookingDb'
import { clearPending, loadLast, loadPending, saveLast } from '../lib/session'
import { useBooking } from '../lib/BookingContext'

function downloadIcs(b) {
  const [y, mo, d] = b.date.split('-')
  const [h, mi] = b.time.split(':')
  const startH = Number(h)
  const end = `${String(startH + 2).padStart(2, '0')}${mi}00`
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Newport Shine//Booking//EN',
    'BEGIN:VEVENT',
    `UID:${b.id}@newportshine`,
    `DTSTAMP:${y}${mo}${d}T000000Z`,
    `DTSTART:${y}${mo}${d}T${h}${mi}00`,
    `DTEND:${y}${mo}${d}T${end}`,
    `SUMMARY:${SITE.short} - ${b.service || serviceLabel(b.services || [])}`,
    `LOCATION:${String(b.address || '').replace(/[,;]/g, ' ')}`,
    `DESCRIPTION:Booking ${b.id}. Questions? Call ${SITE.phone}.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `newport-shine-${b.id}.ics`
  a.click()
  URL.revokeObjectURL(url)
}

export default function Confirmation() {
  const [params] = useSearchParams()
  const { reset } = useBooking()
  const [booking, setBooking] = useState(loadLast)
  const [status, setStatus] = useState('ready') // ready | finishing | failed
  const [message, setMessage] = useState('')
  const started = useRef(false)

  // Returning from a redirect-based payment method: finish the booking here.
  useEffect(() => {
    const pi = params.get('payment_intent')
    const redirectStatus = params.get('redirect_status')
    if (!pi || started.current) return
    started.current = true

    if (redirectStatus && redirectStatus !== 'succeeded') {
      setStatus('failed')
      setMessage('Your payment was not completed, so nothing was charged and no time was reserved.')
      return
    }
    const pending = loadPending()
    if (!pending || pending.paymentIntentId !== pi) {
      if (!booking) {
        setStatus('failed')
        setMessage(`We could not find your booking details. Please call ${SITE.phone} with payment reference ${pi}.`)
      }
      return
    }
    setStatus('finishing')
    createBooking({ ...pending.draft, paymentIntentId: pi, coupon: pending.coupon })
      .then((result) => {
        const full = { ...pending.draft, ...result, paid: true }
        saveLast(full)
        clearPending()
        reset()
        setBooking(full)
        setStatus('ready')
      })
      .catch((e) => {
        setStatus('failed')
        setMessage(
          e.status === 409
            ? e.message
            : `Your payment went through, but we could not save the booking. Please call ${SITE.phone} with payment reference ${pi}.`
        )
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (status === 'finishing') {
    return (
      <div className="confirm">
        <div className="container confirm-inner">
          <p className="step-status">Finalizing your booking...</p>
        </div>
      </div>
    )
  }

  if (status === 'failed' || !booking) {
    return (
      <div className="confirm">
        <div className="container confirm-inner">
          <h1>{status === 'failed' ? 'We hit a snag.' : 'No booking to show.'}</h1>
          <p className="confirm-lead">{message || 'Start a new booking any time, or give us a call.'}</p>
          <div className="confirm-actions">
            <Link to="/book" className="btn btn-solid">
              Book Online
            </Link>
            <a href={SITE.phoneHref} className="btn btn-outline">
              <Phone size={18} aria-hidden="true" /> {SITE.phone}
            </a>
          </div>
        </div>
      </div>
    )
  }

  const b = booking
  return (
    <div className="confirm">
      <div className="container confirm-inner">
        <CheckCircle2 className="confirm-icon" size={56} aria-hidden="true" />
        <h1>You&apos;re booked.</h1>
        <p className="confirm-lead">
          Thanks, {String(b.name || '').split(' ')[0]}. We&apos;ll see you at your address at the time below.
        </p>

        <dl className="confirm-card">
          <div>
            <dt>Booking ID</dt>
            <dd>{b.id}</dd>
          </div>
          <div>
            <dt>Service</dt>
            <dd>{b.service || serviceLabel(b.services || [])}</dd>
          </div>
          <div>
            <dt>When</dt>
            <dd>
              {format(parseIso(b.date), 'EEEE, MMMM d')} at {slotLabel(b.time)}
            </dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>{b.address}</dd>
          </div>
          <div>
            <dt>Vehicle</dt>
            <dd>{b.vehicle}</dd>
          </div>
          <div>
            <dt>{b.paid ? 'Paid' : 'Total due after service'}</dt>
            <dd>${b.total}</dd>
          </div>
        </dl>

        <div className="confirm-actions">
          <button type="button" className="btn btn-solid" onClick={() => downloadIcs(b)}>
            <CalendarPlus size={18} aria-hidden="true" /> Add to calendar
          </button>
          <a href={SITE.phoneHref} className="btn btn-outline">
            <Phone size={18} aria-hidden="true" /> Call {SITE.phone}
          </a>
        </div>
        <Link to="/" className="text-link confirm-home">
          Back to home
        </Link>
      </div>
    </div>
  )
}
