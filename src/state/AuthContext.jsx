// frontend/src/state/AuthContext.jsx
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../lib/api.js'
import { getToken, setToken, clearToken, getUser, setUser, logout as doLogout } from '../lib/auth.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(getUser())
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const token = getToken()
    if (token && !user) {
      api.get('/api/auth/me')
        .then((res) => {
          setUserState(res.data.user)
          setUser(res.data.user)
        })
        .catch(() => {})
    }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    async register(payload) {
      setLoading(true)
      try {
        const res = await api.post('/api/auth/register', payload)
        setToken(res.data.token)
        setUser(res.data.user)
        setUserState(res.data.user)
        return res.data.user
      } finally {
        setLoading(false)
      }
    },
    async login(payload) {
      setLoading(true)
      try {
        const res = await api.post('/api/auth/login', payload)
        setToken(res.data.token)
        setUser(res.data.user)
        setUserState(res.data.user)
        return res.data.user
      } finally {
        setLoading(false)
      }
    },
    async logout() {
      try { await api.post('/api/auth/logout') } catch {}
      doLogout()
      setUserState(null)
    }
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
