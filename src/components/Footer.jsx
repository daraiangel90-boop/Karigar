import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mx-auto max-w-2xl p-4 text-center text-xs text-gray-500">
      <Link to="/privacy" className="underline">Privacy policy</Link>
      {' · '}
      <Link to="/delete-account" className="underline">Delete account</Link>
    </footer>
  )
}