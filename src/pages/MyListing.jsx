import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const empty = {
  category_id: '', full_name: '', phone: '', area: '', bio: '', experience_years: 0,
}

const statusText = {
  pending: 'Waiting for approval. It is not visible to customers yet.',
  approved: 'Live. Customers can find you.',
  rejected: 'Not approved. Please check your details.',
}

export default function MyListing() {
  const { user } = useAuth()
  const [categories, setCategories] = useState([])
  const [listing, setListing] = useState(null)
  const [form, setForm] = useState(empty)
  const [agree, setAgree] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    async function load() {
      const [cats, mine] = await Promise.all([
        supabase.from('categories').select('*').order('id'),
        supabase.from('providers').select('*').eq('user_id', user.id).maybeSingle(),
      ])
      if (cats.error) setError(cats.error.message)
      else setCategories(cats.data)

      if (mine.error) {
        setError(mine.error.message)
      } else if (mine.data) {
        setListing(mine.data)
        setForm({
          category_id: String(mine.data.category_id),
          full_name: mine.data.full_name,
          phone: mine.data.phone,
          area: mine.data.area,
          bio: mine.data.bio ?? '',
          experience_years: mine.data.experience_years ?? 0,
        })
      }
      setLoading(false)
    }
    load()
  }, [user.id])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setBusy(true)

    const fields = {
      category_id: Number(form.category_id),
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      area: form.area.trim(),
      bio: form.bio.trim(),
      experience_years: Number(form.experience_years) || 0,
    }

    let result
    if (listing) {
      result = await supabase.from('providers').update(fields)
        .eq('id', listing.id).select().single()
    } else {
      result = await supabase.from('providers').insert({
        ...fields,
        user_id: user.id,
        consented_at: new Date().toISOString(),
        consent_source: 'self',
      }).select().single()
    }

    setBusy(false)
    if (result.error) {
      setError(result.error.message)
    } else {
      setListing(result.data)
      setMessage(listing ? 'Listing updated.' : 'Listing submitted for approval.')
    }
  }

  async function removeListing() {
    if (!window.confirm('Remove your listing? This cannot be undone.')) return
    const { error } = await supabase.from('providers').delete().eq('id', listing.id)
    if (error) {
      setError(error.message)
    } else {
      setListing(null)
      setForm(empty)
      setAgree(false)
      setMessage('Your listing has been removed.')
    }
  }

  if (loading) return <p className="text-gray-500">Loading...</p>

  const input = 'w-full rounded-lg border border-gray-300 p-3'

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
      <h1 className="text-xl font-bold">My listing</h1>

      {listing && (
        <p className="rounded-lg bg-gray-100 p-3 text-sm">
          <b>Status:</b> {statusText[listing.status]}
          {listing.is_featured && ' Featured.'}
          {listing.is_verified && ' Verified.'}
        </p>
      )}

      <select className={input} required value={form.category_id}
        onChange={(e) => update('category_id', e.target.value)}>
        <option value="">Choose your service</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name_en} / {c.name_ne}</option>
        ))}
      </select>
      <input className={input} placeholder="Name shown to customers" required
        value={form.full_name} onChange={(e) => update('full_name', e.target.value)} />
      <input className={input} placeholder="Mobile number (98XXXXXXXX)" required
        pattern="9[78][0-9]{8}" title="10-digit Nepali mobile number"
        value={form.phone} onChange={(e) => update('phone', e.target.value)} />
      <input className={input} placeholder="Area (e.g. Koteshwor)" required
        value={form.area} onChange={(e) => update('area', e.target.value)} />
      <input className={input} type="number" min="0" max="60" placeholder="Years of experience"
        value={form.experience_years} onChange={(e) => update('experience_years', e.target.value)} />
      <textarea className={input} rows="3" placeholder="What work do you do?"
        value={form.bio} onChange={(e) => update('bio', e.target.value)} />

      {!listing && (
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" required checked={agree}
            onChange={(e) => setAgree(e.target.checked)} className="mt-1" />
          I agree that my name, area and phone number will be shown publicly in Karigar so
          customers can call me.
        </label>
      )}

      {error && <p className="text-red-600">{error}</p>}
      {message && <p className="text-green-700">{message}</p>}

      <button disabled={busy} className="w-full rounded-lg bg-blue-600 p-3 text-white disabled:opacity-50">
        {busy ? 'Please wait...' : listing ? 'Save changes' : 'Submit listing'}
      </button>

      {listing && (
        <button type="button" onClick={removeListing}
          className="w-full rounded-lg border border-red-300 p-3 text-red-600">
          Remove my listing
        </button>
      )}
    </form>
  )
}