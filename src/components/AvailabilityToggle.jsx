import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'

const HOURS = 6

export default function AvailabilityToggle({ listing, onChange }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const active = Boolean(listing.available_until) && new Date(listing.available_until) > new Date()

  async function setAvailability(value) {
    setError(null)
    setBusy(true)
    const { data, error } = await supabase
      .from('providers')
      .update({ available_until: value })
      .eq('id', listing.id)
      .select()
      .single()
    setBusy(false)
    if (error) setError(error.message)
    else onChange(data)
  }

  return (
    <div className="space-y-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm">
      <b>{t('available.toggleTitle')}</b>
      <p>
        {active
          ? t('available.on', {
              time: new Date(listing.available_until).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
            })
          : t('available.off', { hours: HOURS })}
      </p>
      {error && <p className="text-red-600">{error}</p>}
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          setAvailability(active ? null : new Date(Date.now() + HOURS * 60 * 60 * 1000).toISOString())
        }
        className="rounded-lg bg-blue-600 px-3 py-2 text-white disabled:opacity-50"
      >
        {active ? t('available.turnOff') : t('available.turnOn')}
      </button>
    </div>
  )
}