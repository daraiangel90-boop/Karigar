import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

export default function App() {
  const [categories, setCategories] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    supabase
      .from('categories')
      .select('*')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setCategories(data)
      })
  }, [])

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-blue-600">Karigar</h1>
      {error && <p className="text-red-600">Error: {error}</p>}
      <ul className="mt-4 space-y-1">
        {categories.map((c) => (
          <li key={c.id}>{c.name_en} / {c.name_ne}</li>
        ))}
      </ul>
    </div>
  )
}