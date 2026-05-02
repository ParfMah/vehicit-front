// Contexte d'authentification — gère l'état de connexion admin et client
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  // Vérification de la session au montage du composant
  useEffect(() => {
    const token = localStorage.getItem('hax_token')
    if (token) {
      authService.verifyToken(token)
        .then(userData => setUser(userData))
        .catch(() => localStorage.removeItem('hax_token'))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  // Connexion admin
  const login = useCallback(async (email, password) => {
    const { user: userData, token } = await authService.login(email, password)
    localStorage.setItem('hax_token', token)
    setUser(userData)
    return userData
  }, [])

  // Déconnexion
  const logout = useCallback(() => {
    localStorage.removeItem('hax_token')
    setUser(null)
  }, [])

  const isAdmin  = user?.role === 'admin'
  const isLogged = Boolean(user)

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, isLogged, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook personnalisé
export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return ctx
}
