import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Check, ChevronLeft } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { SERVICES, serviceById } from '../lib/site'
import { normalizeServices, serviceLabel, subtotal } from '../lib/pricing'
import { allSlots, parseIso, slotLabel, unavailableSlots } from '../lib/slots'
import { getBookedSlots } from '../lib/bookingDb'
import { useBooking } from '../lib/BookingContext'
import Calendar from '../components/Calendar'

// Progress bar labels. Internally there are five pages: the Service step is split into
// "pick an interior detail" and "add an exterior wash?".
const STEPS = ['Service', 'Date', 'Time', 'Your Info']
const S_INTERIOR = 0
const S_ADDON = 1
const S_DATE = 2
const S_TIME = 3
const S_INFO = 4

const FIELDS = [
  { key: 'name', label: 'Full name', type: 'text', autoComplete: 'name', placeholder: 'Jane Smith' },
  { key: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: '(949) 555-0123' },
  { key: 'email', label: 'Email', type: 'email', autoComplete: 'email', inputMode: 'email', placeholder: 'you@example.com' },
  { key: 'vehicle', label: 'Vehicle (Year Make Model)', type: 'text', autoComplete: 'off', placeholder: '2021 Toyota Tundra' },
  { key: 'address', label: 'Service address', type: 'text', autoComplete: 'street-address', placeholder: 'Street address, Newport Beach, CA' },
]
// US phone numbers only: keep digits, drop a leading country code 1, cap at 10 digits, format as (949) 555-0123.
function formatPhone(value) {
  const d = value.replace(/\D/g, '').replace(/^1/, '').slice(0, 10)
  if (d.length <= 3) return d
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
}

// 10 digits, area code and exchange must start with 2-9 (US numbering plan).
const isUsPhone = (value) => /^[2-9]\d{2}[2-9]\d{6}$/.test(value.replace(/\D/g, ''))
function validateInfo(info) {
  if (info.name.trim().length < 2) return { key: 'name', msg: 'Please enter your full name.' }
  if (!isUsPhone(info.phone)) return { key: 'phone', msg: 'Please enter a valid 10-digit US phone number.' }
  if (!/^\S+@\S+\.\S+$/.test(info.email.trim())) return { key: 'email', msg: 'Please enter a valid email address.' }
  if (info.vehicle.trim().length < 3) return { key: 'vehicle', msg: 'Please enter your vehicle (year, make, model).' }
  if (info.address.trim().length < 5) return { key: 'address', msg: 'Please enter the address where we should detail your car.' }
  return null
}

const hasInterior = (ids) => ids.includes('basic') || ids.includes('premium')

function ServiceCard({ service, checked, onToggle }) {
  return (
    <div className={`svc${checked ? ' is-on' : ''}`}>
      <label className="svc-main">
        <input type="checkbox" checked={checked} onChange={() => onToggle(service.id)} />
        <span className="svc-box" aria-hidden="true">
          <Check size={18} strokeWidth={3} />
        </span>
        <span className="svc-text">
          <strong>{service.name}</strong>
          <em>{service.blurb}</em>
        </span>
        <span className="svc-price">{service.addOn ? `+$${service.price}` : `$${service.price}`}</span>
      </label>
      <details className="svc-details">
        <summary>What&apos;s included</summary>
        <ul>
          {service.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </details>
    </div>
  )
}

function InteriorStep({ selected, onToggle }) {
  const interior = SERVICES.filter((s) => !s.addOn)
  return (
    <div>
      <h2 className="step-title">Choose your interior detail</h2>
      <p className="step-lead">Pick the detail that fits your car. You can add an Exterior Wash on the next page.</p>
      <div className="svc-list">
        {interior.map((s) => (
          <ServiceCard key={s.id} service={s} checked={selected.includes(s.id)} onToggle={onToggle} />
        ))}
      </div>
    </div>
  )
}

function AddonStep({ selected, onToggle }) {
  const wash = serviceById('exterior')
  const base = selected.find((id) => id === 'basic' || id === 'premium')
  const baseName = base ? serviceById(base).name : 'interior detail'
  return (
    <div>
      <h2 className="step-title">Add an Exterior Wash?</h2>
      <p className="step-lead">
        Optional. Add a full hand wash and shine to your {baseName}. Leave it off to continue with the interior only.
      </p>
      <div className="svc-list">
        <ServiceCard service={wash} checked={selected.includes('exterior')} onToggle={onToggle} />
      </div>
    </div>
  )
}

function TimeStep({ date, time, onPick, onBackToDate }) {
  const [booked, setBooked] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let live = true
    setLoading(true)
    getBookedSlots(date)
      .then((b) => live && setBooked(b))
      .catch(() => live && toast.error('Could not load live availability. We will confirm your time at checkout.'))
      .finally(() => live && setLoading(false))
    return () => {
      live = false
    }
  }, [date])

  const blocked = useMemo(() => unavailableSlots(date, booked), [date, booked])
  const slots = allSlots()
  const open = slots.filter((s) => !blocked.has(s))
  const morning = slots.filter((s) => Number(s.slice(0, 2)) < 12)
  const afternoon = slots.filter((s) => Number(s.slice(0, 2)) >= 12)

  const group = (title, list) => (
    <div className="slot-group">
      <h3>{title}</h3>
      <div className="slot-grid">
        {list.map((s) => (
          <button
            key={s}
            type="button"
            className={`slot${time === s ? ' is-selected' : ''}`}
            disabled={blocked.has(s)}
            onClick={() => onPick(s)}
            aria-pressed={time === s}
          >
            {slotLabel(s)}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div>
      <h2 className="step-title">Pick a start time</h2>
      <p className="step-lead">{format(parseIso(date), 'EEEE, MMMM d')}. Each visit is booked in a 30-minute start window.</p>
      {loading ? (
        <p className="step-status">Checking availability...</p>
      ) : open.length === 0 ? (
        <div className="step-status step-full">
          <p>Every time on this day is taken.</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={onBackToDate}>
            Choose another date
          </button>
        </div>
      ) : (
        <>
          {group('Morning', morning)}
          {group('Afternoon', afternoon)}
        </>
      )}
    </div>
  )
}

function InfoStep({ info, onChange, errorKey, errorMsg }) {
  return (
    <div>
      <h2 className="step-title">Where and who?</h2>
      <p className="step-lead">We use this to find you and confirm your appointment.</p>
      <div className="form-grid">
        {FIELDS.map((f) => (
          <div key={f.key} className={`field${f.key === 'address' || f.key === 'vehicle' ? ' field-wide' : ''}${errorKey === f.key ? ' has-error' : ''}`}>
            <label htmlFor={`f-${f.key}`}>{f.label}</label>
            <input
              id={`f-${f.key}`}
              type={f.type}
              value={info[f.key]}
              autoComplete={f.autoComplete}
              inputMode={f.inputMode}
              placeholder={f.placeholder}
              maxLength={f.key === 'phone' ? 14 : undefined}
              onChange={(e) => onChange({ [f.key]: f.key === 'phone' ? formatPhone(e.target.value) : e.target.value })}
              aria-invalid={errorKey === f.key}
            />
            {errorKey === f.key && <span className="field-error">{errorMsg}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Book() {
  const { booking, update, updateInfo } = useBooking()
  const [params] = useSearchParams()
  const [step, setStep] = useState(S_INTERIOR)
  const [err, setErr] = useState({ key: '', msg: '' })
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  // Preselect a detail from ?service=basic|premium (&exterior=1 adds the wash). The wash is never booked alone.
  useEffect(() => {
    const s = params.get('service')
    if (s && serviceById(s) && s !== 'exterior') update({ services: params.get('exterior') === '1' ? [s, 'exterior'] : [s], date: '', time: '' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [step])

  const toggleService = useCallback(
    (id) => {
      const cur = new Set(booking.services)
      if (cur.has(id)) {
        cur.delete(id)
      } else {
        // Picking an interior detail after "Exterior Wash only" replaces the exterior-only choice.
        if (id !== 'exterior' && !hasInterior(booking.services)) cur.delete('exterior')
        cur.add(id)
        if (id === 'basic') cur.delete('premium')
        if (id === 'premium') cur.delete('basic')
      }
      update({ services: normalizeServices([...cur]) })
    },
    [booking.services, update]
  )


  const total = subtotal(booking.services)
  const barIndex = step <= S_ADDON ? 0 : step - 1 // progress bar position (0-3)

  const back = () => {
    setErr({ key: '', msg: '' })
    if (step === S_INTERIOR) navigate('/')
    else if (step === S_DATE) setStep(S_ADDON)
    else setStep(step - 1)
  }

  const next = async () => {
    if (step === S_INTERIOR) {
      if (!hasInterior(booking.services)) return toast.error('Choose the Basic or Premium Interior Detail to continue.')
      return setStep(S_ADDON)
    }
    if (step === S_ADDON) {
      if (!hasInterior(booking.services)) return setStep(S_INTERIOR)
      return setStep(S_DATE)
    }
    if (step === S_DATE) {
      if (!booking.date) return toast.error('Pick a date to continue.')
      return setStep(S_TIME)
    }
    if (step === S_TIME) {
      if (!booking.time) return toast.error('Pick a start time to continue.')
      return setStep(S_INFO)
    }
    const problem = validateInfo(booking.info)
    if (problem) {
      setErr(problem)
      toast.error(problem.msg)
      const el = document.getElementById(`f-${problem.key}`)
      if (el) el.focus()
      return
    }
    setBusy(true)
    try {
      const booked = await getBookedSlots(booking.date)
      if (unavailableSlots(booking.date, booked).has(booking.time)) {
        update({ time: '' })
        setStep(S_TIME)
        toast.error('That time is no longer available. Please choose another.')
        return
      }
    } catch {
      /* the server re-checks at booking time */
    } finally {
      setBusy(false)
    }
    navigate('/checkout')
  }

  return (
    <div className="book">
      <div className="container book-wrap">
        <header className="book-head">
          <button type="button" className="text-link" onClick={back}>
            <ChevronLeft size={18} aria-hidden="true" /> {step === S_INTERIOR ? 'Back to site' : 'Back'}
          </button>
          <h1>Book your detail</h1>
          <ol className="stepper" aria-label="Booking progress">
            {STEPS.map((s, i) => (
              <li key={s} className={i === barIndex ? 'is-current' : i < barIndex ? 'is-done' : ''} aria-current={i === barIndex ? 'step' : undefined}>
                <span className="stepper-dot">{i < barIndex ? <Check size={14} strokeWidth={3} /> : i + 1}</span>
                <span className="stepper-label">{s}</span>
              </li>
            ))}
          </ol>
        </header>

        {booking.services.length > 0 && (
          <div className="book-summary">
            <span>{serviceLabel(booking.services)}</span>
            {booking.date && <span>{format(parseIso(booking.date), 'EEE, MMM d')}</span>}
            {booking.time && <span>{slotLabel(booking.time)}</span>}
            <strong>${total}</strong>
          </div>
        )}

        <section className="step-card">
          {step === S_INTERIOR && (
            <InteriorStep selected={booking.services} onToggle={toggleService} />
          )}
          {step === S_ADDON && <AddonStep selected={booking.services} onToggle={toggleService} />}
          {step === S_DATE && (
            <div>
              <h2 className="step-title">Choose a day</h2>
              <p className="step-lead">Pick the day you would like us to come out.</p>
              <Calendar value={booking.date} onChange={(d) => update({ date: d, time: d === booking.date ? booking.time : '' })} />
            </div>
          )}
          {step === S_TIME && (
            <TimeStep date={booking.date} time={booking.time} onPick={(t) => update({ time: t })} onBackToDate={() => setStep(S_DATE)} />
          )}
          {step === S_INFO && (
            <InfoStep
              info={booking.info}
              onChange={(patch) => {
                updateInfo(patch)
                setErr({ key: '', msg: '' })
              }}
              errorKey={err.key}
              errorMsg={err.msg}
            />
          )}
        </section>
      </div>

      <div className="step-bar">
        <div className="container step-bar-inner">
          <button type="button" className="btn btn-outline" onClick={back}>
            Back
          </button>
          <button type="button" className="btn btn-solid" onClick={next} disabled={busy}>
            {step === S_INFO ? (busy ? 'Checking...' : 'Continue to checkout') : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  )
}