// Hook personnalisé pour la gestion des commandes
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { orderService } from '../services/orderService'
import { toast } from 'react-toastify'

export function useOrders(params = {}) {
  return useQuery(
    ['orders', params],
    () => orderService.getAll(params),
    { keepPreviousData: true }
  )
}

export function useOrder(id) {
  return useQuery(
    ['order', id],
    () => orderService.getById(id),
    { enabled: Boolean(id) }
  )
}

// Mutation pour créer une commande
export function useCreateOrder() {
  const queryClient = useQueryClient()
  return useMutation(orderService.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('orders')
      toast.success('Ordine inviato con successo!')
    },
  })
}

// Mutation pour changer le statut (admin)
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()
  return useMutation(
    ({ id, status }) => orderService.updateStatus(id, status),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('orders')
        toast.success('Stato aggiornato')
      },
    }
  )
}
