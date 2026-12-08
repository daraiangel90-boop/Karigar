import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Home from './pages/Home'
import ProviderList from './pages/ProviderList'
import ProviderProfile from './pages/ProviderProfile'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="mx-auto max-w-2xl p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/providers" element={<ProviderList />} />
          <Route path="/provider/:id" element={<ProviderProfile />} />
        </Routes>
      </main>
    </div>
  )
}