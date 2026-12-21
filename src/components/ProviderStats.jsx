import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'

export default function ProviderStats() {
  const { t } = useTranslation()
  const [days, setDays] = useState(7)
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    supabase.rpc('my_stats', { p_days: days }).then(({ data, error }) => {
      if (cancelled) return
      if (error) {
        setError(error.message)
      } else {
        setError(null)
        setStats(Array.isArray(data) ? data[0] : data)
      }
    })
    return () => {
      cancelled = true
    }
  }, [days])

  const tile = (label, value) => (
    <div className="flex-1 rounded-lg bg-white p-3 text-center shadow-sm">
      <div className="text-2xl font-bold">{value ?? '–'}</div>
      <div className="text-xs text-gray-600">{label}</div>
    </div>
  )

  return (
    <div className="space-y-2 rounded-xl bg-gray-100 p-4">
      <div className="flex items-center justify-between">
        <b>{t('stats.title')}</b>
        <span className="flex gap-1 text-xs">
          {[7, 30].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`rounded-full px-2 py-1 ${
                days === d ? 'bg-blue-600 text-white' : 'bg-white'
              }`}
            >
              {t(`stats.days${d}`)}
            </button>
          ))}
        </span>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        {tile(t('stats.views'), stats?.views)}
        {tile(t('stats.calls'), stats?.calls)}
        {tile(t('stats.whatsapps'), stats?.whatsapps)}
      </div>
      <p className="text-xs text-gray-500">{t('stats.note')}</p>
    </div>
  )
}