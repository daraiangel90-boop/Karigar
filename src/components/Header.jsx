import { Link } from 'react-router-dom'

export default function Header() {
  return (
    <header className="bg-blue-600 text-white">
      <div className="mx-auto max-w-2xl p-4">
        <Link to="/" className="text-2xl font-bold">Karigar</Link>
      </div>
    </header>
  )
}