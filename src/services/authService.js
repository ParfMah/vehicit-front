// Service d'authentification — appels API login/logout/verify
import apiClient from './apiClient'

export const authService = {
  // Connexion admin
  login: (email, password) =>
    apiClient.post('/auth/login', { email, password }),

  // Vérification du token JWT
  verifyToken: (token) =>
    apiClient.get('/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    }),

  // Déconnexion (optionnel côté serveur)
  logout: () =>
    apiClient.post('/auth/logout'),
}
