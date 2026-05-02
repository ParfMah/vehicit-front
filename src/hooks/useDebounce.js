// Hook de debounce — évite les appels API excessifs lors de la saisie
import { useState, useEffect } from 'react'

/**
 * Retarde la mise à jour d'une valeur
 * @param {any}    value - Valeur à debouncer
 * @param {number} delay - Délai en ms (défaut: 400ms)
 */
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
