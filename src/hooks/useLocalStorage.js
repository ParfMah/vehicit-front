// Hook utilitaire — synchronisation état React / localStorage
import { useState, useEffect, useCallback } from 'react'

/**
 * Hook useLocalStorage
 * Synchronise un état React avec le localStorage
 * @param {string} key    - Clé de stockage
 * @param {any}    initial - Valeur par défaut
 */
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Ignorer les erreurs (private browsing, quota exceeded)
    }
  }, [key, value])

  const remove = useCallback(() => {
    window.localStorage.removeItem(key)
    setValue(initial)
  }, [key, initial])

  return [value, setValue, remove]
}
