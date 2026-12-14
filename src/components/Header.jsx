import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function Header() {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const userId = user?.id
  const [role, setRole] = useState(null)
  const nepali = i18n.language === 'ne'

  useEffect(() => {
    if (!userId) return
    supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single()
      .then(({ data }) => setRole(data?.role ?? null))
  }, [userId])

  async function logout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <header className="bg-blue-600 text-white">
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2 p-4">
        <Link to="/" className="text-2xl font-bold">Karigar</Link>
        <nav className="flex flex-wrap items-center gap-3 text-sm">
          {user ? (
            <>
              {role === 'admin' && <Link to="/admin">{t('nav.admin')}</Link>}
              <Link to="/my-listing">{t('nav.myListing')}</Link>
              <Link to="/get-featured">{t('nav.upgrade')}</Link>
              <button onClick={logout}>{t('nav.logout')}</button>
            </>
          ) : (
            <>
              <Link to="/login">{t('nav.login')}</Link>
              <Link to="/signup">{t('nav.signup')}</Link>
            </>
          )}
          <button
            onClick={() => i18n.changeLanguage(nepali ? 'en' : 'ne')}
            className="rounded border border-white/60 px-2 py-0.5 text-xs"
          >
            {nepali ? 'EN' : 'नेपाली'}
          </button>
        </nav>
      </div>
    </header>
  )
}