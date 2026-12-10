import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function isFeaturedNow(p) {
  return p.is_featured && (!p.featured_until || new Date(p.featured_until) > new Date())
}

export default function ProviderList() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category')
  const q = params.get('q') ?? ''

  const [text, setText] = useState(q)
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    let query = supabase
      .from('providers')
      .select('id, full_name, area, experience_years, is_featured, featured_until, is_verified, categories(name_en)')
      .eq('status', 'approved')
      .order('full_name')

    if (category) query = query.eq('category_id', category)
    if (q) {
      const safe = q.replace(/[,()%]/g, ' ').trim()
      query = query.or(`full_name.ilike.%${safe}%,area.ilike.%${safe}%`)
    }

    query.then(({ data, error }) => {
      if (error) {
        setError(error.message)
      } else {
        setProviders([...data].sort((a, b) => Number(isFeaturedNow(b)) - Number(isFeaturedNow(a))))
      }
      setLoading(false)
    })
  }, [category, q])

  function onSubmit(e) {
    e.preventDefault()
    const next = new URLSearchParams(params)
    if (text.trim()) next.set('q', text.trim())
    else next.delete('q')
    setParams(next)
  }

  return (
    <div>
      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search by name or area"
          className="flex-1 rounded-lg border border-gray-300 p-3"
        />
        <button className="rounded-lg bg-blue-600 px-4 text-white">Search</button>
      </form>

      {error && <p className="mt-4 text-red-600">Error: {error}</p>}
      {loading && <p className="mt-4 text-gray-500">Loading...</p>}
      {!loading && providers.length === 0 && (
        <p className="mt-4 text-gray-500">No providers found.</p>
      )}

      <ul className="mt-4 space-y-3">
        {providers.map((p) => (
          <li key={p.id}>
            <Link to={`/provider/${p.id}`} className="block rounded-xl bg-white p-4 shadow-sm hover:shadow">
              <div className="flex items-center justify-between">
                <span className="font-semibold">{p.full_name}</span>
                <span className="flex gap-1">
                  {p.is_verified && (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">Verified</span>
                  )}
                  {isFeaturedNow(p) && (
                    <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800">Featured</span>
                  )}
                </span>
              </div>
              <div className="text-sm text-gray-600">
                {p.categories?.name_en} · {p.area} · {p.experience_years} yrs
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}