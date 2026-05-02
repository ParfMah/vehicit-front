// Service gestion des utilisateurs (admin)
import apiClient from './apiClient'

export const userService = {
  // Récupérer tous les utilisateurs (admin)
  getAll: (params) => apiClient.get('/users', { params }),

  // Récupérer un utilisateur par ID
  getById: (id) => apiClient.get(`/users/${id}`),

  // Créer un utilisateur admin
  create: (data) => apiClient.post('/users', data),

  // Modifier un utilisateur
  update: (id, data) => apiClient.put(`/users/${id}`, data),

  // Supprimer un utilisateur
  delete: (id) => apiClient.delete(`/users/${id}`),
}
