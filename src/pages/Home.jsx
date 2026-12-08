import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const icons = { Plumber: '🔧', Electrician: '⚡', Mechanic: '⚙️' }

export default function Home() {
  const [categories, setCategories] = useState([])
  const [error, setError] = useState(null)
  const [text, setText] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    supabase.from('categories').select('*').order('id')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setCategories(data)
      })
  }, [])

  function onSubmit(e) {
    e.preventDefault()
    const q = text.trim()
    navigate(q ? `/providers?q=${encodeURIComponent(q)}` : '/providers')
  }

  return (
    <div>
      <h1 className="text-xl font-semibold">Find a trusted karigar near you</h1>
      <p className="text-gray-600">Plumbers, electricians and mechanics in Kathmandu</p>

      <form onSubmit={onSubmit} className="mt-4 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search by name or area"
          className="flex-1 rounded-lg border border-gray-300 p-3"
        />
        <button className="rounded-lg bg-blue-600 px-4 text-white">Search</button>
      </form>

      {error && <p className="mt-4 text-red-600">Error: {error}</p>}

      <div className="mt-6 grid grid-cols-2 gap-3">
        {categories.map((c) => (
          <Link
            key={c.id}
            to={`/providers?category=${c.id}`}
            className="rounded-xl bg-white p-4 text-center shadow-sm hover:shadow"
          >
            <div className="text-3xl">{icons[c.name_en] ?? '🛠️'}</div>
            <div className="mt-2 font-medium">{c.name_en}</div>
            <div className="text-sm text-gray-500">{c.name_ne}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}