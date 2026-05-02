// Hook de protection des routes admin — frontend
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-toastify'

/**
 * Hook de garde pour les pages admin
 * Redirige vers /admin/login si l'utilisateur n'est pas admin
 */
export function useAdminGuard() {
  const { user, isAdmin, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && !isAdmin) {
      toast.error('Accesso non autorizzato. Effettuare il login.')
      navigate('/admin/login', { replace: true })
    }
  }, [user, isAdmin, loading, navigate])

  return { user, isAdmin, loading }
}

/**
 * Hook pour vérifier une permission spécifica
 * @param {string} ruolo - 'admin' | 'manager'
 */
export function useRequireRole(ruolo) {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && user?.ruolo !== ruolo && user?.ruolo !== 'admin') {
      toast.error(`Permesso insufficiente. Ruolo richiesto: ${ruolo}`)
      navigate('/admin/dashboard', { replace: true })
    }
  }, [user, loading, ruolo, navigate])

  const hasPermission = !loading && (user?.ruolo === ruolo || user?.ruolo === 'admin')
  return { hasPermission, user, loading }
}
