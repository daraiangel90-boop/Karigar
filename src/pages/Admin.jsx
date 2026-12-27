import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import AdminRequests from '../components/AdminRequests'
import AdminReports from '../components/AdminReports'
import Avatar from '../components/Avatar'

const tabs = ['pending', 'approved', 'rejected', 'all']
const empty = { category_id: '', full_name: '', phone: '', area: '', bio: '', experience_years: 0 }
const input = 'w-full rounded-lg border border-gray-300 p-3'

export default function Admin() {
  const { user } = useAuth()
  const [isAdmin, setIsAdmin] = useState(null)
  const [tab, setTab] = useState('pending')
  const [providers, setProviders] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(empty)
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)

  const loadProviders = useCallback(async () => {
    const { data, error } = await supabase
      .from('providers')
      .select('*, categories(name_en)')
      .order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setProviders(data)
  }, [])

  useEffect(() => {
    async function init() {
      const { data } = await supabase
        .from('profiles').select('role').eq('id', user.id).single()
      const admin = data?.role === 'admin'
      setIsAdmin(admin)
      if (admin) {
        const cats = await supabase.from('categories').select('*').order('id')
        if (!cats.error) setCategories(cats.data)
        loadProviders()
      }
    }
    init()
  }, [user.id, loadProviders])

  async function update(p, changes) {
    setError(null)
    const next = {
      status: p.status,
      is_featured: p.is_featured,
      featured_until: p.featured_until,
      is_verified: p.is_verified,
      ...changes,
    }
    const { error } = await supabase.rpc('admin_update_provider', {
      p_id: p.id,
      p_status: next.status,
      p_is_featured: next.is_featured,
      p_featured_until: next.featured_until,
      p_is_verified: next.is_verified,
    })
    if (error) setError(error.message)
    else loadProviders()
  }

  function feature30Days(p) {
    const until = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    update(p, { is_featured: true, featured_until: until })
  }

  async function remove(p) {
    if (!window.confirm(`Delete ${p.full_name}? This cannot be undone.`)) return
    const { error } = await supabase.rpc('admin_delete_provider', { p_id: p.id })
    if (error) setError(error.message)
    else loadProviders()
  }

  async function addProvider(e) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    const { error } = await supabase.rpc('admin_add_provider', {
      p_category_id: Number(form.category_id),
      p_full_name: form.full_name.trim(),
      p_phone: form.phone.trim(),
      p_area: form.area.trim(),
      p_bio: form.bio.trim(),
      p_experience_years: Number(form.experience_years) || 0,
    })
    if (error) {
      setError(error.message)
    } else {
      setMessage('Provider added and approved.')
      setForm(empty)
      setConsent(false)
      loadProviders()
    }
  }

  function setField(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  if (isAdmin === null) return <p className="text-gray-500">Loading...</p>
  if (!isAdmin) return <p className="text-red-600">You do not have access to this page.</p>

  const shown = providers.filter((p) => tab === 'all' || p.status === tab)

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Admin</h1>
      {error && <p className="text-red-600">{error}</p>}
      <AdminRequests onChange={loadProviders} />
      <AdminReports />

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-full px-3 py-1 text-sm ${tab === t ? 'bg-blue-600 text-white' : 'bg-white'}`}>
            {t} ({providers.filter((p) => t === 'all' || p.status === t).length})
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {shown.length === 0 && <p className="text-gray-500">Nothing here.</p>}
        {shown.map((p) => (
          <li key={p.id} className="rounded-xl bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
  {p.photo_url ? (
    <a href={p.photo_url} target="_blank" rel="noreferrer">
      <Avatar name={p.full_name} url={p.photo_url} size={56} />
    </a>
  ) : (
    <Avatar name={p.full_name} size={56} />
  )}
  <div className="font-semibold">{p.full_name}</div>
    </div>
            <div className="text-sm text-gray-600">
              {p.categories?.name_en} · {p.area} · {p.phone}
            </div>
            <div className="text-sm text-gray-500">
              Status: {p.status}
              {p.is_featured && ` · Featured until ${new Date(p.featured_until).toLocaleDateString()}`}
              {p.is_verified && ' · Verified'}
              {p.consent_source && ` · Consent: ${p.consent_source}`}
            </div>
            {p.bio && <p className="mt-1 text-sm">{p.bio}</p>}

            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              <button onClick={() => update(p, { status: 'approved' })}
                className="rounded bg-green-600 px-3 py-1 text-white">Approve</button>
              <button onClick={() => update(p, { status: 'rejected' })}
                className="rounded bg-gray-500 px-3 py-1 text-white">Reject</button>
              {p.is_featured ? (
                <button onClick={() => update(p, { is_featured: false, featured_until: null })}
                  className="rounded border px-3 py-1">Remove Featured</button>
              ) : (
                <button onClick={() => feature30Days(p)}
                  className="rounded bg-yellow-500 px-3 py-1 text-white">Feature 30 days</button>
              )}
              <button onClick={() => update(p, { is_verified: !p.is_verified })}
                className="rounded border px-3 py-1">
                {p.is_verified ? 'Remove Verified' : 'Mark Verified'}
              </button>
              <button onClick={() => remove(p)}
                className="rounded border border-red-300 px-3 py-1 text-red-600">Delete</button>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={addProvider} className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="font-bold">Add a provider (agreed over WhatsApp)</h2>
        <select className={input} required value={form.category_id}
          onChange={(e) => setField('category_id', e.target.value)}>
          <option value="">Service</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}
        </select>
        <input className={input} placeholder="Full name" required
          value={form.full_name} onChange={(e) => setField('full_name', e.target.value)} />
        <input className={input} placeholder="Mobile (98XXXXXXXX)" required
          pattern="9[78][0-9]{8}" title="10-digit Nepali mobile number"
          value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
        <input className={input} placeholder="Area" required
          value={form.area} onChange={(e) => setField('area', e.target.value)} />
        <input className={input} type="number" min="0" max="60" placeholder="Years of experience"
          value={form.experience_years} onChange={(e) => setField('experience_years', e.target.value)} />
        <textarea className={input} rows="2" placeholder="Short description"
          value={form.bio} onChange={(e) => setField('bio', e.target.value)} />
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" required checked={consent}
            onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
          This person agreed in writing (WhatsApp) to be listed.
        </label>
        {message && <p className="text-green-700">{message}</p>}
        <button className="w-full rounded-lg bg-blue-600 p-3 text-white">Add provider</button>
      </form>
    </div>
  )
}