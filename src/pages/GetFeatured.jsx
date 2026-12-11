import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { PRICING, PAYMENT } from '../config/pricing'

const input = 'w-full rounded-lg border border-gray-300 p-3'

export default function GetFeatured() {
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
      setError(
        error.code === '23505'
          ? 'You already have a pending request for this plan, or this transaction ID was already used.'
          : error.message
      )
    } else {
      setMessage('Request sent. We will activate it after confirming your payment.')
      setReference('')
      loadRequests()
    }
  }

  if (loading) return <p className="text-gray-500">Loading...</p>

  if (!listing) {
    return (
      <p>
        You need a listing first. <Link to="/my-listing" className="text-blue-600">Create your listing</Link>
      </p>
    )
  }

  if (listing.status !== 'approved') {
    return (
      <p>
        Your listing must be approved before you can upgrade. Check its status on{' '}
        <Link to="/my-listing" className="text-blue-600">My listing</Link>.
      </p>
    )
  }

  const price = PRICING[plan].price

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold">Get more customers</h1>
        <ul className="mt-3 space-y-2 text-sm">
          <li>
            <b>{PRICING.featured.name}: Rs {PRICING.featured.price} for {PRICING.featured.days} days.</b>{' '}
            Your listing appears at the top of the results with a Featured badge.
          </li>
          <li>
            <b>{PRICING.verified.name}: Rs {PRICING.verified.price}, one time.</b>{' '}
            We check your identity, then add a Verified badge so customers trust you more.
          </li>
        </ul>
        {listing.is_featured && listing.featured_until && (
          <p className="mt-3 text-sm text-green-700">
            Featured until {new Date(listing.featured_until).toLocaleDateString()}.
          </p>
        )}
        {listing.is_verified && <p className="text-sm text-green-700">You are Verified.</p>}
      </div>

      <form onSubmit={onSubmit} className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="font-bold">Request an upgrade</h2>

        <select className={input} value={plan} onChange={(e) => setPlan(e.target.value)}>
          <option value="featured">{PRICING.featured.name} (Rs {PRICING.featured.price})</option>
          <option value="verified">{PRICING.verified.name} (Rs {PRICING.verified.price})</option>
        </select>

        <select className={input} value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="esewa">eSewa</option>
          <option value="khalti">Khalti</option>
        </select>

        <p className="rounded-lg bg-gray-100 p-3 text-sm">
          1. Send <b>Rs {price}</b> to <b>{PAYMENT[method]}</b> ({PAYMENT.accountName}) using {method === 'esewa' ? 'eSewa' : 'Khalti'}.<br />
          2. Copy the transaction ID from your payment receipt.<br />
          3. Enter it below and send the request.
        </p>

        <input className={input} placeholder="Transaction ID" required
          value={reference} onChange={(e) => setReference(e.target.value)} />

        {error && <p className="text-red-600">{error}</p>}
        {message && <p className="text-green-700">{message}</p>}

        <button disabled={busy} className="w-full rounded-lg bg-blue-600 p-3 text-white disabled:opacity-50">
          {busy ? 'Please wait...' : 'Send request'}
        </button>
      </form>

      {requests.length > 0 && (
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="font-bold">Your requests</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {requests.map((r) => (
              <li key={r.id}>
                {PRICING[r.plan].name} · {r.payment_method} · {r.payment_reference} · <b>{r.status}</b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}