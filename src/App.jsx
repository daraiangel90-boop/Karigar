import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import RequireAuth from './components/RequireAuth'
import Home from './pages/Home'
import ProviderList from './pages/ProviderList'
import ProviderProfile from './pages/ProviderProfile'
import Login from './pages/Login'
import Signup from './pages/Signup'
import MyListing from './pages/MyListing'
import Admin from './pages/Admin'
import GetFeatured from './pages/GetFeatured'
import Account from './pages/Account'
import Privacy from './pages/Privacy'
import DeleteAccountInfo from './pages/DeleteAccountInfo'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="mx-auto max-w-2xl p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/providers" element={<ProviderList />} />
          <Route path="/provider/:id" element={<ProviderProfile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/delete-account" element={<DeleteAccountInfo />} />
          <Route path="/my-listing" element={<RequireAuth><MyListing /></RequireAuth>} />
          <Route path="/get-featured" element={<RequireAuth><GetFeatured /></RequireAuth>} />
          <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth><Admin /></RequireAuth>} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}