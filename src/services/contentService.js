// Service de gestion du contenu éditorial du site (CMS)
import apiClient from './apiClient'

export const contentService = {
  // Récupérer le contenu d'une section (ex: 'homepage', 'about', 'contact')
  getSection: (section) => apiClient.get(`/content/${section}`),

  // Récupérer tout le contenu (admin)
  getAll: () => apiClient.get('/content'),

  // Mettre à jour une section (admin)
  update: (section, data) => apiClient.put(`/content/${section}`, data),
}
