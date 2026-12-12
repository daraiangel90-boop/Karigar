import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function AdminReports() {
  const [reports, setReports] = useState([])
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('reports')
      .select('*, reviews(id, rating, comment, reviewer_name)')
      .order('created_at')
    if (error) setError(error.message)
    else setReports(data)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function act(fn, args) {
    setError(null)
    const { error } = await supabase.rpc(fn, args)
    if (error) setError(error.message)
    else load()
  }

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="font-bold">Reported reviews ({reports.length})</h2>
      {error && <p className="text-red-600">{error}</p>}
      {reports.length === 0 && <p className="mt-2 text-sm text-gray-500">No reports.</p>}
      <ul className="mt-3 space-y-3">
        {reports.map((r) => (
          <li key={r.id} className="rounded-lg border p-3 text-sm">
            <div><b>Reason:</b> {r.reason}</div>
            <div className="mt-1 text-gray-700">
              <b>{r.reviews?.reviewer_name}</b> ({r.reviews?.rating}★): {r.reviews?.comment || '(no comment)'}
            </div>
            <div className="mt-2 flex gap-2">
              <button onClick={() => act('admin_delete_review', { p_id: r.review_id })}
                className="rounded bg-red-600 px-3 py-1 text-white">Delete review</button>
              <button onClick={() => act('admin_dismiss_report', { p_id: r.id })}
                className="rounded bg-gray-500 px-3 py-1 text-white">Dismiss report</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}