// Service commandes — création et gestion des demandes d'achat
import apiClient from './apiClient'

export const orderService = {
  // Créer une nouvelle commande
  create: (data) => apiClient.post('/orders', data),

  // Récupérer toutes les commandes (admin)
  getAll: (params) => apiClient.get('/orders', { params }),

  // Récupérer une commande par ID
  getById: (id) => apiClient.get(`/orders/${id}`),

  // Mettre à jour le statut d'une commande (admin)
  updateStatus: (id, status) => apiClient.patch(`/orders/${id}/status`, { status }),

  // Supprimer une commande (admin)
  delete: (id) => apiClient.delete(`/orders/${id}`),
}
