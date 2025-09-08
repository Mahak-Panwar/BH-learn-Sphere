// frontend/src/components/NavBar.jsx
import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export default function NavBar() {
  const { user, logout } = useAuth()
  const [term, setTerm] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  function onSearchSubmit(e) {
    e.preventDefault()
    const params = new URLSearchParams(location.search)
    if (term) params.set('q', term)
    else params.delete('q')
    navigate(`/browse?${params.toString()}`)
  }

  return (
    <header className="border-b bg-white">
      <div className="container-px py-4 flex items-center gap-4">
        <Link to="/" className="text-brand-700 font-bold text-xl">LearnX</Link>
        <form onSubmit={onSearchSubmit} className="flex-1">
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search courses..."
            className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-400"
          />
        </form>
        <nav className="flex items-center gap-3">
          <Link to="/browse" className="text-gray-700 hover:text-brand-700">Browse</Link>
          {user ? (
            <>
              {(user.role === 'instructor' || user.role === 'admin') && (
                <Link to="/instructor" className="text-gray-700 hover:text-brand-700">Instructor</Link>
              )}
              <Link to="/dashboard" className="text-gray-700 hover:text-brand-700">Dashboard</Link>
              <button onClick={logout} className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200">Logout</button>
            </>
          ) : (
            <Link to="/auth" className="px-3 py-1 rounded bg-brand-600 text-white hover:bg-brand-700">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  )
}

