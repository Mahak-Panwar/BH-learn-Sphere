// frontend/src/lib/auth.js
const KEY = 'learnx_token'
const USER_KEY = 'learnx_user'

export function getToken() {
  return localStorage.getItem(KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(KEY, token)
}

export function clearToken() {
  localStorage.removeItem(KEY)
}

export function getUser() {
  const raw = localStorage.getItem(USER_KEY)
  return raw ? JSON.parse(raw) : null
}

export function setUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user || null))
}

export function logout() {
  clearToken()
  setUser(null)
}