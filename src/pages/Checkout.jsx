import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, Lock, Tag, X } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, ExpressCheckoutElement, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { SITE } from '../lib/site'
import { discountFor, normalizeServices, serviceLabel, subtotal, totalFor } from '../lib/pricing'
import { parseIso, slotLabel, unavailableSlots } from '../lib/slots'
import { createBooking, createPaymentIntent, getBookedSlots, hasBackend } from '../lib/bookingDb'
import { clearPending, saveLast, savePending } from '../lib/session'
import { useBooking } from '../lib/BookingContext'

const PK = (import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '').trim()
const stripePromise = PK.startsWith('pk_') && !PK.includes('REPLACE') ? loadStripe(PK) : null

const appearance = {
  theme: 'stripe',
  variables: {
    colorPrimary: '#0048ab',
    colorText: '#0a1a33',
    fontFamily: 'Figtree, system-ui, sans-serif',
    borderRadius: '10px',
  },
}

function PayForm({ draft, coupon, total, onPaid, onError }) {
  const stripe = useStripe()
  const elements = useElements()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const run = async () => {
    if (!stripe || !elements || busy) return
    setBusy(true)
    setMsg('')
    try {
      const { error: submitError } = await elements.submit()
      if (submitError) throw new Error(submitError.message)

      // Make sure nobody grabbed the slot while this person was filling in card details.
      const booked = await getBookedSlots(draft.date)
      if (unavailableSlots(draft.date, booked).has(draft.time)) {
        const e = new Error('That time is no longer available. Please choose another time.')
        e.status = 409
        throw e
      }

      const intent = await createPaymentIntent({ services: draft.services, coupon, email: draft.email, name: draft.name, date: draft.date, time: draft.time })
      // Saved before confirming so a redirect-based payment method can still finish the booking.
      savePending({ draft, coupon, paymentIntentId: intent.paymentIntentId })

      const { error } = await stripe.confirmPayment({
        elements,
        clientSecret: intent.clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}/confirmation`,
          receipt_email: draft.email,
        },
        redirect: 'if_required',
      })
      if (error) throw new Error(error.message)

      await onPaid(intent.paymentIntentId)
    } catch (e) {
      setMsg(e.message || 'Payment failed. Please try again.')
      onError?.(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="pay">
      <ExpressCheckoutElement onConfirm={run} options={{ buttonHeight: 48 }} />
      <div className="pay-element">
        <PaymentElement />
      </div>
      {msg && (
        <p className="pay-error" role="alert">
          {msg}
        </p>
      )}
      <button type="button" className="btn btn-solid btn-lg pay-btn" onClick={run} disabled={!stripe || busy}>
        <Lock size={18} aria-hidden="true" />
        {busy ? 'Processing...' : `Pay $${total}`}
      </button>
    </div>
  )
}

export default function Checkout() {
  const { booking, update, reset } = useBooking()
  const navigate = useNavigate()
  const [codeInput, setCodeInput] = useState('')
  const [codeError, setCodeError] = useState('')
  const [later, setLater] = useState(false)
  const [fatal, setFatal] = useState('')

  const services = normalizeServices(booking.services)
  const { name, phone, email, vehicle, address } = booking.info
  const ready = services.length && booking.date && booking.time && name && phone && email && vehicle && address

  useEffect(() => {
    if (!ready) navigate('/book', { replace: true })
  }, [ready, navigate])

  const coupon = booking.coupon
  const discount = discountFor(coupon)
  const total = totalFor(services, coupon)

  const draft = useMemo(
    () => ({ services, date: booking.date, time: booking.time, name, phone, email, vehicle, address }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [booking.services.join(','), booking.date, booking.time, name, phone, email, vehicle, address]
  )

  const applyCode = (raw) => {
    const code = String(raw || '').trim().toUpperCase()
    if (!code) return setCodeError('Enter a coupon code.')
    if (!discountFor(code)) return setCodeError('That code is not valid.')
    setCodeError('')
    setCodeInput('')
    update({ coupon: code })
    toast.success(`Saved $${discountFor(code)} with prepay`)
  }

  const finish = (result) => {
    saveLast({ ...result, ...draft, total: result.total ?? total })
    clearPending()
    reset()
    navigate('/confirmation', { replace: true })
  }

  const handlePaid = async (paymentIntentId) => {
    try {
      const result = await createBooking({ ...draft, paymentIntentId, coupon })
      finish({ ...result, paid: true })
    } catch (e) {
      if (e.status === 409) {
        // The Worker's message says whether the payment was refunded.
        toast.error(e.message, { duration: 8000 })
        update({ time: '' })
        navigate('/book', { replace: true })
        return
      }
      setFatal(
        `Your payment went through, but we could not save the booking automatically. Please call ${SITE.phone} and mention payment ${paymentIntentId}.`
      )
    }
  }

  const payLater = async () => {
    setLater(true)
    try {
      const result = await createBooking({ ...draft })
      finish({ ...result, paid: false, total: subtotal(services) })
    } catch (e) {
      toast.error(e.message)
      if (e.status === 409) {
        update({ time: '' })
        navigate('/book', { replace: true })
      }
    } finally {
      setLater(false)
    }
  }

  if (!ready) return null

  const payReady = Boolean(stripePromise) && hasBackend

  return (
    <div className="checkout">
      <div className="container checkout-single">
        <Link to="/book" className="text-link">
          <ChevronLeft size={18} aria-hidden="true" /> Back to booking
        </Link>
        <p className="eyebrow">
          <Lock size={14} aria-hidden="true" /> Secure checkout
        </p>
        <h1>Almost done.</h1>

        {!discount && (
          <div className="prepay-banner">
            <div>
              <strong>$15 OFF</strong>
              <span>when you pay online now</span>
            </div>
            <button type="button" className="btn btn-light btn-sm" onClick={() => applyCode(SITE.prepayCode)}>
              Apply
            </button>
          </div>
        )}

        <section className="summary-card" aria-label="Order summary">
          <p className="summary-when">
            {format(parseIso(booking.date), 'EEEE, MMMM d')} at {slotLabel(booking.time)}
          </p>
          <div className="summary-row">
            <span>{serviceLabel(services)}</span>
            <span>${subtotal(services)}</span>
          </div>
          {discount > 0 && (
            <div className="summary-row summary-discount">
              <span>Prepay savings ({coupon})</span>
              <span>-${discount}</span>
            </div>
          )}
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>${total}</span>
          </div>
        </section>

        <div className="coupon">
          {discount > 0 ? (
            <p className="coupon-applied">
              <Tag size={16} aria-hidden="true" /> {coupon} applied
              <button type="button" onClick={() => update({ coupon: '' })} aria-label="Remove coupon">
                <X size={16} />
              </button>
            </p>
          ) : (
            <>
              <label htmlFor="coupon">Coupon code</label>
              <div className="coupon-row">
                <input
                  id="coupon"
                  type="text"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value)
                    setCodeError('')
                  }}
                  placeholder="Enter code"
                  autoCapitalize="characters"
                  autoComplete="off"
                />
                <button type="button" className="btn btn-outline" onClick={() => applyCode(codeInput)}>
                  Apply
                </button>
              </div>
              {codeError && <span className="field-error">{codeError}</span>}
            </>
          )}
        </div>

        {fatal && (
          <p className="pay-error" role="alert">
            {fatal}
          </p>
        )}

        {payReady ? (
          <Elements
            key={total}
            stripe={stripePromise}
            options={{ mode: 'payment', amount: total * 100, currency: 'usd', appearance }}
          >
            <PayForm draft={draft} coupon={coupon} total={total} onPaid={handlePaid} />
          </Elements>
        ) : (
          <p className="notice">
            Online payment isn&apos;t connected on this preview yet. You can still reserve your time and pay after
            the job.
          </p>
        )}

        <div className="later">
          <button type="button" className="text-link" onClick={payLater} disabled={later}>
            {later ? 'Reserving...' : "I'll pay later"}
          </button>
          {!discount && <small>The $15 prepay savings apply to online payment only.</small>}
        </div>
      </div>
    </div>
  )
}
