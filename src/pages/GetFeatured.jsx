import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { PRICING, PAYMENT } from '../config/pricing'

const input = 'w-full rounded-lg border border-gray-300 p-3'

export default function GetFeatured() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [listing, setListing] = useState(null)
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [plan, setPlan] = useState('featured')
  const [method, setMethod] = useState('esewa')
  const [reference, setReference] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)

  const loadRequests = useCallback(async () => {
    const { data } = await supabase
      .from('upgrade_requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setRequests(data ?? [])
  }, [user.id])

  useEffect(() => {
    async function init() {
      const { data } = await supabase
        .from('providers')
        .select('id, status, is_featured, featured_until, is_verified')
        .eq('user_id', user.id)
        .maybeSingle()
      setListing(data)
      await loadRequests()
      setLoading(false)
    }
    init()
  }, [user.id, loadRequests])

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setBusy(true)
    const { error } = await supabase.from('upgrade_requests').insert({
      provider_id: listing.id,
      user_id: user.id,
      plan,
      payment_method: method,
      payment_reference: reference.trim(),
    })
    setBusy(false)
    if (error) {
      setError(error.code === '23505' ? t('getFeatured.duplicate') : error.message)
    } else {
      setMessage(t('getFeatured.sent'))
      setReference('')
      loadRequests()
    }
  }

  if (loading) return <p className="text-gray-500">{t('common.loading')}</p>

  if (!listing) {
    return (
      <p>
        {t('getFeatured.needListing')}{' '}
        <Link to="/my-listing" className="text-blue-600">{t('getFeatured.createListing')}</Link>
      </p>
    )
  }

  if (listing.status !== 'approved') {
    return (
      <p>
        {t('getFeatured.mustBeApproved')}{' '}
        <Link to="/my-listing" className="text-blue-600">{t('nav.myListing')}</Link>
      </p>
    )
  }

  const price = PRICING[plan].price
  const methodName = method === 'esewa' ? 'eSewa' : 'Khalti'

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold">{t('getFeatured.title')}</h1>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <b>{t('plans.featured')}:</b>{' '}
            {t('getFeatured.featuredDesc', { price: PRICING.featured.price, days: PRICING.featured.days })}
          </li>
          <li>
            <b>{t('plans.verified')}:</b>{' '}
            {t('getFeatured.verifiedDesc', { price: PRICING.verified.price })}
          </li>
        </ul>
        {listing.is_featured && listing.featured_until && (
          <p className="mt-3 text-sm text-green-700">
            {t('getFeatured.featuredUntil', {
              date: new Date(listing.featured_until).toLocaleDateString(),
            })}
          </p>
        )}
        {listing.is_verified && (
          <p className="text-sm text-green-700">{t('getFeatured.youAreVerified')}</p>
        )}
      </div>

      <form onSubmit={onSubmit} className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="font-bold">{t('getFeatured.requestTitle')}</h2>

        <select className={input} value={plan} onChange={(e) => setPlan(e.target.value)}>
          <option value="featured">
            {t('plans.featured')} ({t('common.rs')} {PRICING.featured.price})
          </option>
          <option value="verified">
            {t('plans.verified')} ({t('common.rs')} {PRICING.verified.price})
          </option>
        </select>

        <select className={input} value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="esewa">eSewa</option>
          <option value="khalti">Khalti</option>
        </select>

        <div className="space-y-1 rounded-lg bg-gray-100 p-3 text-sm">
          <p>1. {t('getFeatured.step1', {
            price, number: PAYMENT[method], name: PAYMENT.accountName, method: methodName,
          })}</p>
          <p>2. {t('getFeatured.step2')}</p>
          <p>3. {t('getFeatured.step3')}</p>
        </div>

        <input className={input} placeholder={t('getFeatured.txnPlaceholder')} required
          value={reference} onChange={(e) => setReference(e.target.value)} />

        {error && <p className="text-red-600">{error}</p>}
        {message && <p className="text-green-700">{message}</p>}

        <button disabled={busy} className="w-full rounded-lg bg-blue-600 p-3 text-white disabled:opacity-50">
          {busy ? t('common.pleaseWait') : t('getFeatured.send')}
        </button>
      </form>

      {requests.length > 0 && (
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="font-bold">{t('getFeatured.yourRequests')}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {requests.map((r) => (
              <li key={r.id}>
                {t(`plans.${r.plan}`)} · {r.payment_method} · {r.payment_reference} ·{' '}
                <b>{t(`getFeatured.requestStatus.${r.status}`)}</b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}