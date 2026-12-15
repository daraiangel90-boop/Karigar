import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function Account() {
  const { t } = useTranslation()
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
        <h1 className="text-xl font-bold">{t('account.title')}</h1>
        <p className="mt-1 text-sm text-gray-600">{t('account.signedInAs', { email: user.email })}</p>
      </div>

      <form onSubmit={onDelete} className="space-y-3 rounded-xl border border-red-200 bg-white p-5">
        <h2 className="font-bold text-red-700">{t('account.deleteTitle')}</h2>
        <p className="text-sm">{t('account.deleteWarning')}</p>
        <input className="w-full rounded-lg border border-gray-300 p-3"
          placeholder={t('account.typeDelete')}
          value={text} onChange={(e) => setText(e.target.value)} />
        {error && <p className="text-red-600">{error}</p>}
        <button disabled={busy || text !== 'DELETE'}
          className="w-full rounded-lg bg-red-600 p-3 text-white disabled:opacity-40">
          {busy ? t('common.pleaseWait') : t('account.deleteButton')}
        </button>
      </form>
    </div>
  )
}