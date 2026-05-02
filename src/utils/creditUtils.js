// Utilitaires de calcul du crédit automobile
// Formule : mensualité = M × [r(1+r)^n] / [(1+r)^n - 1]
// où M = montant financé, r = taux mensuel, n = nombre de mois

/**
 * Calcule les paramètres d'un crédit automobile
 * @param {number} price        - Prix du véhicule (€)
 * @param {number} downPayment  - Apport initial (€) — OBLIGATOIRE
 * @param {number} months       - Durée en mois (12, 24, 36, 48, 60, 72, 84)
 * @param {number} annualRate   - Taux annuel (entre 2 et 3.5)
 * @returns {object}            - Détail du crédit
 */
export function calculateCredit(price, downPayment, months, annualRate) {
  // Validation des contraintes
  if (!downPayment || downPayment <= 0) {
    throw new Error("L'apport initial est obligatoire et doit être positif.")
  }

  if (downPayment >= price) {
    throw new Error("L'apport ne peut pas être supérieur ou égal au prix.")
  }

  // Validation du taux
  const rate = Math.max(2, Math.min(3.5, annualRate))

  const financedAmount  = price - downPayment
  const monthlyRate     = rate / 100 / 12
  const factor          = Math.pow(1 + monthlyRate, months)
  const monthlyPayment  = financedAmount * (monthlyRate * factor) / (factor - 1)
  const totalCost       = monthlyPayment * months + downPayment
  const totalInterest   = totalCost - price

  return {
    price:           Math.round(price * 100) / 100,
    downPayment:     Math.round(downPayment * 100) / 100,
    financedAmount:  Math.round(financedAmount * 100) / 100,
    months,
    annualRate:      rate,
    monthlyRate:     Math.round(monthlyRate * 10000) / 10000,
    monthlyPayment:  Math.round(monthlyPayment * 100) / 100,
    totalCost:       Math.round(totalCost * 100) / 100,
    totalInterest:   Math.round(totalInterest * 100) / 100,
  }
}

/**
 * Vérifie si l'apport minimum est respecté (minimum 10% du prix)
 */
export function validateDownPayment(price, downPayment) {
  const minDown = price * 0.1
  if (!downPayment || downPayment < minDown) {
    return `L'apport minimum est de ${formatCurrency(minDown)} (10% du prix)`
  }
  if (downPayment >= price) {
    return "L'apport ne peut pas dépasser le prix du véhicule"
  }
  return null
}

/**
 * Formate un nombre en euros italiens
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Formate un kilométrage
 */
export function formatMileage(km) {
  return new Intl.NumberFormat('it-IT').format(km) + ' km'
}

/**
 * Durées de crédit disponibles
 */
export const CREDIT_DURATIONS = [
  { value: 12,  label: '12 mesi (1 anno)' },
  { value: 24,  label: '24 mesi (2 anni)' },
  { value: 36,  label: '36 mesi (3 anni)' },
  { value: 48,  label: '48 mesi (4 anni)' },
  { value: 60,  label: '60 mesi (5 anni)' },
  { value: 72,  label: '72 mesi (6 anni)' },
  { value: 84,  label: '84 mesi (7 anni)' },
]

/**
 * Taux disponibles
 */
export const CREDIT_RATES = [
  { value: 2.0,  label: '2.0% (Eccellente)' },
  { value: 2.5,  label: '2.5% (Buono)' },
  { value: 3.0,  label: '3.0% (Standard)' },
  { value: 3.5,  label: '3.5% (Base)' },
]
