// Small sessionStorage helpers for the hand-off between checkout and confirmation.
const PENDING = 'nws_pending_v1' // booking draft saved right before a Stripe payment (survives redirects)
const LAST = 'nws_last_v1' // the confirmed booking shown on the confirmation page

const read = (k) => {
  try {
    return JSON.parse(sessionStorage.getItem(k) || 'null')
  } catch {
    return null
  }
}
const write = (k, v) => {
  try {
    sessionStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* ignore */
  }
}
const clear = (k) => {
  try {
    sessionStorage.removeItem(k)
  } catch {
    /* ignore */
  }
}

export const savePending = (v) => write(PENDING, v)
export const loadPending = () => read(PENDING)
export const clearPending = () => clear(PENDING)
export const saveLast = (v) => write(LAST, v)
export const loadLast = () => read(LAST)
