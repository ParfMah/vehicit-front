// Contexte panier — stocke le véhicule sélectionné et les données de commande
import React, { createContext, useContext, useState, useCallback } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  // Véhicule en cours de commande
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  // Type de paiement : 'cash' | 'credit'
  const [paymentType, setPaymentType] = useState('cash')
  // Données de simulation crédit
  const [creditData, setCreditData] = useState(null)
  // Données du formulaire client
  const [customerData, setCustomerData] = useState(null)

  // Sélectionner un véhicule pour commande
  const selectVehicle = useCallback((vehicle) => {
    setSelectedVehicle(vehicle)
    setCreditData(null)
    setCustomerData(null)
  }, [])

  // Réinitialisation complète
  const clearOrder = useCallback(() => {
    setSelectedVehicle(null)
    setPaymentType('cash')
    setCreditData(null)
    setCustomerData(null)
  }, [])

  return (
    <CartContext.Provider value={{
      selectedVehicle, selectVehicle,
      paymentType, setPaymentType,
      creditData, setCreditData,
      customerData, setCustomerData,
      clearOrder,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart doit être utilisé dans CartProvider')
  return ctx
}
