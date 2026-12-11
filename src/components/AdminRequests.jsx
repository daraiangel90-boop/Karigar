import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { PRICING } from '../config/pricing'

export default function AdminRequests({ onChange }) {
  const [requests, setRequests] = useState([])
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('upgrade_requests')
      .select('*, providers(full_name, phone)')
      .eq('status', 'pending')
      .order('created_at')
    if (error) setError(error.message)
    else setRequests(data)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function resolve(id, activate) {
    setError(null)
    const { error } = await supabase.rpc('admin_resolve_request', {
      p_id: id,
      p_activate: activate,
    })
    if (error) {
      setError(error.message)
      return
    }
    load()
    if (onChange) onChange()
  }

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="font-bold">Upgrade requests ({requests.length})</h2>
      <p className="text-xs text-gray-500">
        Check the payment in your eSewa or Khalti app before activating.
      </p>
      {error && <p className="text-red-600">{error}</p>}
      {requests.length === 0 && <p className="mt-2 text-sm text-gray-500">No pending requests.</p>}
      <ul className="mt-3 space-y-3">
        {requests.map((r) => (
          <li key={r.id} className="rounded-lg border p-3 text-sm">
            <div className="font-semibold">{r.providers?.full_name} · {r.providers?.phone}</div>
            <div>
              {PRICING[r.plan].name} (Rs {PRICING[r.plan].price}) via {r.payment_method}
            </div>
            <div className="text-gray-600">Transaction ID: {r.payment_reference}</div>
            <div className="mt-2 flex gap-2">
              <button onClick={() => resolve(r.id, true)}
                className="rounded bg-green-600 px-3 py-1 text-white">Activate</button>
              <button onClick={() => resolve(r.id, false)}
                className="rounded bg-gray-500 px-3 py-1 text-white">Reject</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}