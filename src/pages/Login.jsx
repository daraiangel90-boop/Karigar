import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setError(error.message)
    else navigate('/')
  }

  const input = 'w-full rounded-lg border border-gray-300 p-3'

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
      <h1 className="text-xl font-bold">Log in</h1>
      <input className={input} type="email" placeholder="Email" required
        value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className={input} type="password" placeholder="Password" required
        value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="text-red-600">{error}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-blue-600 p-3 text-white disabled:opacity-50">
        {busy ? 'Please wait...' : 'Log in'}
      </button>
      <p className="text-sm text-gray-600">
        New here? <Link to="/signup" className="text-blue-600">Create an account</Link>
      </p>
    </form>
  )
}