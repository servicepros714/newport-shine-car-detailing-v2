import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import { SITE } from '../lib/site'
import { allSlots, isoDate, pacificNow, parseIso, unavailableSlots } from '../lib/slots'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export default function Calendar({ value, onChange }) {
  const { today, max } = useMemo(() => {
    const t = parseIso(pacificNow().date) // today in California
    const m = new Date(t)
    m.setDate(m.getDate() + SITE.bookingWindowDays)
    return { today: t, max: m }
  }, [])

  const [month, setMonth] = useState(() => {
    const base = value ? parseIso(value) : today
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })

  const y = month.getFullYear()
  const m = month.getMonth()
  const lead = new Date(y, m, 1).getDay()
  const count = new Date(y, m + 1, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => new Date(y, m, i + 1))]

  const canPrev = new Date(y, m, 1) > new Date(today.getFullYear(), today.getMonth(), 1)
  const canNext = new Date(y, m + 1, 1) <= max

  const todayIso = isoDate(today)
  const todayFull = unavailableSlots(todayIso, []).size >= allSlots().length

  const isDisabled = (d) => {
    if (d < today || d > max) return true
    if (isoDate(d) === todayIso && todayFull) return true
    return false
  }

  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" className="cal-nav" onClick={() => setMonth(new Date(y, m - 1, 1))} disabled={!canPrev} aria-label="Previous month">
          <ChevronLeft size={22} />
        </button>
        <h3 aria-live="polite">{format(month, 'MMMM yyyy')}</h3>
        <button type="button" className="cal-nav" onClick={() => setMonth(new Date(y, m + 1, 1))} disabled={!canNext} aria-label="Next month">
          <ChevronRight size={22} />
        </button>
      </div>

      <div className="cal-grid" role="grid" aria-label="Choose a date">
        {WEEKDAYS.map((w) => (
          <span key={w} className="cal-dow" aria-hidden="true">
            {w}
          </span>
        ))}
        {cells.map((d, i) =>
          d ? (
            <button
              key={i}
              type="button"
              className={`cal-day${value === isoDate(d) ? ' is-selected' : ''}${isoDate(d) === todayIso ? ' is-today' : ''}`}
              disabled={isDisabled(d)}
              onClick={() => onChange(isoDate(d))}
              aria-label={format(d, 'EEEE, MMMM d')}
              aria-pressed={value === isoDate(d)}
            >
              {d.getDate()}
            </button>
          ) : (
            <span key={i} className="cal-empty" />
          )
        )}
      </div>
      <p className="cal-note">Open every day. Book up to {SITE.bookingWindowDays} days ahead.</p>
    </div>
  )
}
