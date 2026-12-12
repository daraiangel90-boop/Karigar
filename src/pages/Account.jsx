import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function Account() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function onDelete(e) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const { error } = await supabase.rpc('delete_my_account')
    if (error) {
      setBusy(false)
      setError(error.message)
      return
    }
    await supabase.auth.signOut({ scope: 'local' })
    navigate('/')
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold">Account</h1>
        <p className="mt-1 text-sm text-gray-600">Signed in as {user.email}</p>
      </div>

      <form onSubmit={onDelete} className="space-y-3 rounded-xl border border-red-200 bg-white p-5">
        <h2 className="font-bold text-red-700">Delete my account</h2>
        <p className="text-sm">
          This permanently removes your account, your provider listing, your reviews and your
          payment requests. It cannot be undone.
        </p>
        <input className="w-full rounded-lg border border-gray-300 p-3"
          placeholder='Type DELETE to confirm'
          value={text} onChange={(e) => setText(e.target.value)} />
        {error && <p className="text-red-600">{error}</p>}
        <button disabled={busy || text !== 'DELETE'}
          className="w-full rounded-lg bg-red-600 p-3 text-white disabled:opacity-40">
          {busy ? 'Please wait...' : 'Delete my account'}
        </button>
      </form>
    </div>
  )
}