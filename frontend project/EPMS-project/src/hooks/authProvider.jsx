import { useCallback, useEffect, useState } from 'react'
import { getSessionAPI, loginAPI, logoutAPI, registerAPI } from '../api/authAPI'
import { AuthContext } from '../context/AuthContext'

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  // Check existing session on mount
  useEffect(() => {
    let isMounted = true
    const checkSession = async () => {
      try {
        const res = await getSessionAPI()
        if (isMounted) setUser(res.data?.loggedIn ? res.data.user : null)
      } catch {
        if (isMounted) setUser(null)
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    checkSession()
    return () => { isMounted = false }
  }, [])

  const login = useCallback(async (credentials) => {
    const res = await loginAPI(credentials)
    setUser(res.data.user)
    return res.data.user
  }, [])

  const register = useCallback(async (credentials) => {
    await registerAPI(credentials)
    const res = await loginAPI({ username: credentials.username, password: credentials.password })
    setUser(res.data.user)
    return res.data.user
  }, [])

  const logout = useCallback(async () => {
    await logoutAPI()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}
