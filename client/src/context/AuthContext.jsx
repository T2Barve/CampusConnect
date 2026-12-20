import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { AuthContext } from './authContextValue'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('campusconnect-token')))

  useEffect(() => {
    const token = localStorage.getItem('campusconnect-token')
    if (!token) return
    let active = true
    api.get('/auth/me')
      .then(({ data }) => { if (active) setUser(data.data) })
      .catch(() => { if (active) { localStorage.removeItem('campusconnect-token'); setUser(null) } })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const clearSession = () => setUser(null)
    window.addEventListener('campusconnect:unauthorized', clearSession)
    return () => window.removeEventListener('campusconnect:unauthorized', clearSession)
  }, [])

  async function login(credentials, registering = false) {
    const { data } = registering
      ? await api.post('/auth/register', credentials)
      : await api.post('/auth/login', credentials)
    localStorage.setItem('campusconnect-token', data.token)
    setUser(data.user)
    return data.user
  }

  function logout() {
    localStorage.removeItem('campusconnect-token')
    setUser(null)
  }

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
