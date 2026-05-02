// Hook personnalisé pour la récupération des véhicules
import { useQuery } from 'react-query'
import { vehicleService } from '../services/vehicleService'

// Récupérer tous les véhicules avec filtres
export function useVehicles(filters = {}) {
  return useQuery(
    ['vehicles', filters],
    () => vehicleService.getAll(filters),
    { keepPreviousData: true }
  )
}

// Récupérer un véhicule par son ID
export function useVehicle(id) {
  return useQuery(
    ['vehicle', id],
    () => vehicleService.getById(id),
    { enabled: Boolean(id) }
  )
}

// Véhicules en vedette pour la homepage
export function useFeaturedVehicles() {
  return useQuery('featuredVehicles', vehicleService.getFeatured)
}
