import { Link } from 'react-router-dom'

export default function DeleteAccountInfo() {
  return (
    <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
      <h1 className="text-xl font-bold">Delete your Karigar account</h1>
      <ol className="list-decimal space-y-1 pl-5">
        <li><Link to="/login" className="text-blue-600">Log in</Link> to Karigar.</li>
        <li>Open <Link to="/account" className="text-blue-600">Account</Link>.</li>
        <li>Type DELETE and press <b>Delete my account</b>.</li>
      </ol>
      <p>
        This permanently removes your account, your provider listing, your reviews and your
        payment requests.
      </p>
      <p>Need help? Email <b>daraiangel90@gmail.com</b>.</p>
    </div>
  )
}