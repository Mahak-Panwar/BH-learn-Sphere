// frontend/src/pages/Auth.jsx
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export default function Auth() {
  const navigate = useNavigate()
  const { login, register, loading } = useAuth()
  const [mode, setMode] = useState('login')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [error, setError] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      if (mode === 'login') {
        await login({ email, password })
      } else {
        await register({ name, email, password, role })
      }
      navigate('/')
    } catch (err) {
      setError(err?.response?.data?.error || 'Something went wrong')
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white border rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <button
          className={`px-3 py-1 rounded ${mode === 'login' ? 'bg-brand-600 text-white' : 'bg-gray-100'}`}
          onClick={() => setMode('login')}
        >
          Login
        </button>
        <button
          className={`px-3 py-1 rounded ${mode === 'register' ? 'bg-brand-600 text-white' : 'bg-gray-100'}`}
          onClick={() => setMode('register')}
        >
          Register
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        {mode === 'register' && (
          <>
            <input className="w-full border rounded px-3 py-2" placeholder="Name" value={name} onChange={(e)=>setName(e.target.value)} required />
            <select className="w-full border rounded px-3 py-2" value={role} onChange={(e)=>setRole(e.target.value)}>
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
            </select>
          </>
        )}
        <input className="w-full border rounded px-3 py-2" type="email" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} required />
        <input className="w-full border rounded px-3 py-2" type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} required />
        {error && <div className="text-sm text-red-600">{error}</div>}
        <button disabled={loading} className="w-full px-4 py-2 rounded bg-gray-900 text-white">
          {loading ? 'Please wait...' : (mode === 'login' ? 'Login' : 'Create account')}
        </button>
      </form>
    </div>
  )
}