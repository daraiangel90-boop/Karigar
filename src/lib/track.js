import { supabase } from './supabase'

const ONE_HOUR = 60 * 60 * 1000

export function trackEvent(providerId, type) {
  try {
    const key = `ev:${type}:${providerId}`
    const last = Number(localStorage.getItem(key) || 0)
    if (Date.now() - last < ONE_HOUR) return
    localStorage.setItem(key, String(Date.now()))
  } catch {
    // storage unavailable: count anyway
  }
  supabase
    .rpc('log_provider_event', { p_provider: providerId, p_type: type })
    .then(() => {}, () => {})
}