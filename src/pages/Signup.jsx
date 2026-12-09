import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', phone: '', email: '', password: '', isProvider: false,
  })
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setBusy(true)

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          name: form.name,
          phone: form.phone,
          role: form.isProvider ? 'provider' : 'user',
        },
      },
    })

    setBusy(false)
    if (error) {
      setError(error.message)
      return
    }
    if (data.session) {
      navigate(form.isProvider ? '/my-listing' : '/')
    } else {
      setMessage('Account created. Check your email to confirm, then log in.')
    }
  }

  const input = 'w-full rounded-lg border border-gray-300 p-3'

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
      <h1 className="text-xl font-bold">Create account</h1>
      <input className={input} placeholder="Full name" required
        value={form.name} onChange={(e) => update('name', e.target.value)} />
      <input className={input} placeholder="Mobile number (98XXXXXXXX)" required
        pattern="9[78][0-9]{8}" title="10-digit Nepali mobile number"
        value={form.phone} onChange={(e) => update('phone', e.target.value)} />
      <input className={input} type="email" placeholder="Email" required
        value={form.email} onChange={(e) => update('email', e.target.value)} />
      <input className={input} type="password" placeholder="Password (min 6 characters)"
        required minLength={6}
        value={form.password} onChange={(e) => update('password', e.target.value)} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.isProvider}
          onChange={(e) => update('isProvider', e.target.checked)} />
        I am a plumber, electrician or mechanic and want to be listed
      </label>

      {error && <p className="text-red-600">{error}</p>}
      {message && <p className="text-green-700">{message}</p>}

      <button disabled={busy} className="w-full rounded-lg bg-blue-600 p-3 text-white disabled:opacity-50">
        {busy ? 'Please wait...' : 'Sign up'}
      </button>
      <p className="text-sm text-gray-600">
        Already have an account? <Link to="/login" className="text-blue-600">Log in</Link>
      </p>
    </form>
  )
}