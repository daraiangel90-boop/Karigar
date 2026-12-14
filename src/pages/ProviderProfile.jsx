import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import Reviews from '../components/Reviews'

export default function ProviderProfile() {
  const { t } = useTranslation()
  const { id } = useParams()
  const [p, setP] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    supabase
      .from('providers')
      .select('*, categories(name_en, name_ne)')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setP(data)
      })
  }, [id])

  if (error) return <p className="text-red-600">{t('common.error')}: {error}</p>
  if (!p) return <p className="text-gray-500">{t('common.loading')}</p>

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">{p.full_name}</h1>
          {p.is_verified && (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">
              {t('list.verified')}
            </span>
          )}
        </div>
        <p className="text-gray-600">
          {p.categories?.name_en} / {p.categories?.name_ne} · {p.area}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          {t('profile.experience', { years: p.experience_years })}
        </p>
        <p className="mt-4">{p.bio}</p>

        <div className="mt-6 flex gap-3">
          <a href={`tel:${p.phone}`} className="flex-1 rounded-lg bg-blue-600 p-3 text-center text-white">
            {t('profile.call')}
          </a>
          <a
            href={`https://wa.me/977${p.phone}`}
            target="_blank"
            rel="noreferrer"
            className="flex-1 rounded-lg bg-green-600 p-3 text-center text-white"
          >
            {t('profile.whatsapp')}
          </a>
        </div>
      </div>

      <Reviews providerId={p.id} />
    </div>
  )
}