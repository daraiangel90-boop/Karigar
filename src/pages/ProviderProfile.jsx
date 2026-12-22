import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { SITE_URL } from '../config/site'
import Reviews from '../components/Reviews'
import { trackEvent } from '../lib/track'
import Avatar from '../components/Avatar'

export default function ProviderProfile() {
  const { t, i18n } = useTranslation()
  const nepali = i18n.language === 'ne'
  const { id } = useParams()
  const [p, setP] = useState(null)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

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

    useEffect(() => {
    if (p) trackEvent(p.id, 'view')
  }, [p])

  if (error) return <p className="text-red-600">{t('common.error')}: {error}</p>
  if (!p) return <p className="text-gray-500">{t('common.loading')}</p>

  const service = nepali ? p.categories?.name_ne : p.categories?.name_en
  const link = `${SITE_URL}/provider/${p.id}`
  const contactMessage = t('share.contactMessage', { service, area: p.area })
  const shareMessage = `${t('share.message', { name: p.full_name, service })} ${link}`
  const available = Boolean(p.available_until) && new Date(p.available_until) > new Date()

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('', link)
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="mb-3">
         <Avatar name={p.full_name} url={p.photo_url} size={88} />
        </div>
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{p.full_name}</h1>
          <span className="flex gap-1">
            {available && (
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-800">
                {t('available.badge')}
              </span>
            )}
            {p.is_verified && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">
                {t('list.verified')}
              </span>
            )}
          </span>
        </div>
        <p className="text-gray-600">
          {p.categories?.name_en} / {p.categories?.name_ne} · {p.area}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          {t('profile.experience', { years: p.experience_years })}
        </p>
        <p className="mt-4">{p.bio}</p>

                <div className="mt-6 flex gap-3">
          <a
            href={`tel:${p.phone}`}
            onClick={() => trackEvent(p.id, 'call')}
            className="flex-1 rounded-lg bg-blue-600 p-3 text-center text-white"
          >
            {t('profile.call')}
          </a>
          <a
            href={`https://wa.me/977${p.phone}?text=${encodeURIComponent(contactMessage)}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackEvent(p.id, 'whatsapp')}
            className="flex-1 rounded-lg bg-green-600 p-3 text-center text-white"
          >
            {t('profile.whatsapp')}
          </a>
        </div>
        
        <div className="mt-3 flex gap-3 text-sm">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
            target="_blank"
            rel="noreferrer"
            className="flex-1 rounded-lg border border-gray-300 p-2 text-center"
          >
            {t('share.whatsapp')}
          </a>
          <button onClick={copyLink} className="flex-1 rounded-lg border border-gray-300 p-2">
            {copied ? t('share.copied') : t('share.copy')}
          </button>
        </div>
      </div>

      <Reviews providerId={p.id} />
    </div>
  )
}