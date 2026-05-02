// Client HTTP Axios configuré pour Hax-ISA
import axios from 'axios'
import { toast } from 'react-toastify'

// URL de base de l'API (utilise le proxy Vite en dev)
const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// Intercepteur requête — ajoute le token JWT si présent
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hax_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// Intercepteur réponse — gestion centralisée des erreurs
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status  = error.response?.status
    const message = error.response?.data?.message || 'Errore di connessione'

    // Token expiré → redirection login admin
    if (status === 401) {
      localStorage.removeItem('hax_token')
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login'
      }
    }

    // Affichage de l'erreur uniquement si pas un 401
    if (status !== 401) {
      toast.error(message)
    }

    return Promise.reject(error)
  }
)

export default apiClient
