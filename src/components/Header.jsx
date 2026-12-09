import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function Header() {
  const { user } = useAuth()
  const navigate = useNavigate()

  async function logout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <header className="bg-blue-600 text-white">
      <div className="mx-auto flex max-w-2xl items-center justify-between p-4">
        <Link to="/" className="text-2xl font-bold">Karigar</Link>
        <nav className="flex gap-4 text-sm">
          {user ? (
            <>
              <Link to="/my-listing">My listing</Link>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}