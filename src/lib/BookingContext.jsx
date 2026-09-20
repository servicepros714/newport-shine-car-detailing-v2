import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const KEY = 'nws_booking_v1'

const EMPTY = {
  services: [],
  date: '',
  time: '',
  info: { name: '', phone: '', email: '', vehicle: '', address: '' },
  coupon: '',
}

function load() {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw)
    return { ...EMPTY, ...parsed, info: { ...EMPTY.info, ...(parsed.info || {}) } }
  } catch {
    return EMPTY
  }
}

const Ctx = createContext(null)

export function BookingProvider({ children }) {
  const [booking, setBooking] = useState(load)

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(booking))
    } catch {
      /* storage unavailable */
    }
  }, [booking])

  const update = useCallback((patch) => setBooking((b) => ({ ...b, ...patch })), [])
  const updateInfo = useCallback((patch) => setBooking((b) => ({ ...b, info: { ...b.info, ...patch } })), [])
  const reset = useCallback(() => {
    setBooking(EMPTY)
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      /* ignore */
    }
  }, [])

  const value = useMemo(() => ({ booking, update, updateInfo, reset }), [booking, update, updateInfo, reset])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useBooking = () => useContext(Ctx)
