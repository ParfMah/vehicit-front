// Service véhicules — CRUD complet
import apiClient from './apiClient'

export const vehicleService = {
  // Récupérer tous les véhicules avec filtres
  getAll: (params) => apiClient.get('/vehicles', { params }),

  // Récupérer un véhicule par ID
  getById: (id) => apiClient.get(`/vehicles/${id}`),

  // Véhicules en vedette pour la page d'accueil
  getFeatured: () => apiClient.get('/vehicles/featured'),

  // Créer un véhicule (admin)
  create: (data) => apiClient.post('/vehicles', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  // Modifier un véhicule (admin)
  update: (id, data) => apiClient.put(`/vehicles/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),

  // Supprimer un véhicule (admin)
  delete: (id) => apiClient.delete(`/vehicles/${id}`),

  // Récupérer les marques disponibles
  getBrands: () => apiClient.get('/vehicles/brands'),
}
