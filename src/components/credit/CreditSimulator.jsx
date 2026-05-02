// Simulateur de crédit automobile — composant réutilisable
// Formule PMT : M × [r(1+r)^n] / [(1+r)^n - 1]
import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  calculateCredit,
  validateDownPayment,
  formatCurrency,
  CREDIT_DURATIONS,
  CREDIT_RATES,
} from '../../utils/creditUtils'
import './CreditSimulator.css'

// ── Composant curseur de saisie numérique ──
function NumericInput({ label, value, onChange, min, max, step = 100, prefix = '€', required, error }) {
  const [raw, setRaw] = useState(value?.toString() || '')

  useEffect(() => {
    setRaw(value?.toString() || '')
  }, [value])

  const handleChange = (e) => {
    const v = e.target.value.replace(/[^\d]/g, '')
    setRaw(v)
    const n = Number(v)
    if (!isNaN(n)) onChange(n)
  }

  const handleBlur = () => {
    const n = Number(raw)
    if (!isNaN(n)) {
      const clamped = Math.min(Math.max(n, min || 0), max || Infinity)
      setRaw(clamped.toString())
      onChange(clamped)
    }
  }

  return (
    <div className="form-group">
      <label className="form-label">
        {label}
        {required && <span className="required"> *</span>}
      </label>
      <div className={`numeric-input ${error ? 'numeric-input--error' : ''}`}>
        <span className="numeric-input__prefix">{prefix}</span>
        <input
          type="text"
          inputMode="numeric"
          value={raw}
          onChange={handleChange}
          onBlur={handleBlur}
          className="numeric-input__field"
          placeholder="0"
        />
        {/* Boutons +/- */}
        <div className="numeric-input__btns">
          <button type="button" onClick={() => onChange(Math.max((value || 0) - step, min || 0))}>−</button>
          <button type="button" onClick={() => onChange(Math.min((value || 0) + step, max || Infinity))}>+</button>
        </div>
      </div>
      {error && <p className="form-error">{error}</p>}
    </div>
  )
}

// ── Sélecteur de durée (boutons radio visuels) ──
function DurationSelector({ value, onChange }) {
  return (
    <div className="form-group">
      <label className="form-label">Durata del Finanziamento <span className="required">*</span></label>
      <div className="duration-grid">
        {CREDIT_DURATIONS.map(d => (
          <button
            key={d.value}
            type="button"
            className={`duration-btn ${value === d.value ? 'duration-btn--active' : ''}`}
            onClick={() => onChange(d.value)}
          >
            <span className="duration-btn__months">{d.value}</span>
            <span className="duration-btn__label">mesi</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Sélecteur de taux ──
function RateSelector({ value, onChange }) {
  return (
    <div className="form-group">
      <label className="form-label">Tasso Annuo <span className="required">*</span></label>
      <div className="rate-grid">
        {CREDIT_RATES.map(r => (
          <button
            key={r.value}
            type="button"
            className={`rate-btn ${value === r.value ? 'rate-btn--active' : ''}`}
            onClick={() => onChange(r.value)}
          >
            <span className="rate-btn__pct">{r.value}%</span>
            <span className="rate-btn__label">{r.label.split('(')[1]?.replace(')','') || ''}</span>
          </button>
        ))}
      </div>
      <p className="form-hint">Il tasso viene determinato in base al profilo creditizio del cliente.</p>
    </div>
  )
}

// ── Barre de progression du financement ──
function FinancingBar({ downPayment, financed, total }) {
  const downPct    = Math.round((downPayment / total) * 100)
  const financedPct = 100 - downPct

  return (
    <div className="financing-bar">
      <div className="financing-bar__track">
        <motion.div
          className="financing-bar__down"
          initial={{ width: 0 }}
          animate={{ width: `${downPct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          title={`Anticipo: ${downPct}%`}
        />
        <motion.div
          className="financing-bar__financed"
          initial={{ width: 0 }}
          animate={{ width: `${financedPct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
          title={`Finanziato: ${financedPct}%`}
        />
      </div>
      <div className="financing-bar__legend">
        <span className="financing-bar__leg financing-bar__leg--down">
          <span /> Anticipo {downPct}%
        </span>
        <span className="financing-bar__leg financing-bar__leg--fin">
          <span /> Finanziato {financedPct}%
        </span>
      </div>
    </div>
  )
}

// ── Résultat animé (chiffre individuel) ──
function AnimatedValue({ value, prefix = '€', suffix = '' }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {prefix}{value}{suffix}
    </motion.span>
  )
}

// ════════════════════════════════════════════
// COMPOSANT PRINCIPAL
// ════════════════════════════════════════════
export default function CreditSimulator({ vehicle, onSimulationComplete, showCTA = true }) {
  const price = vehicle?.prezzo || 0

  // ── État du formulaire ──
  const [downPayment, setDownPayment]   = useState(Math.round(price * 0.2))  // 20% par défaut
  const [months,      setMonths]        = useState(60)
  const [annualRate,  setAnnualRate]    = useState(2.5)
  const [result,      setResult]        = useState(null)
  const [errors,      setErrors]        = useState({})
  const [touched,     setTouched]       = useState(false)
  const resultRef = useRef(null)

  // Min apport = 10% du prix (règle bloquante)
  const minDown = Math.round(price * 0.1)

  // Calcul automatique à chaque changement
  useEffect(() => {
    if (!price) return

    const downErr = validateDownPayment(price, downPayment)
    const newErrors = {}

    if (downErr) {
      newErrors.downPayment = downErr
      setErrors(newErrors)
      setResult(null)
      return
    }

    setErrors({})

    try {
      const calc = calculateCredit(price, downPayment, months, annualRate)
      setResult(calc)
      // Remonte le résultat au composant parent si callback fourni
      if (onSimulationComplete) onSimulationComplete(calc)
    } catch (e) {
      setErrors({ general: e.message })
      setResult(null)
    }
  }, [price, downPayment, months, annualRate])

  // Scroll vers le résultat au premier calcul réussi
  useEffect(() => {
    if (result && touched && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [result, touched])

  const handleDownChange = useCallback((v) => {
    setDownPayment(v)
    setTouched(true)
  }, [])

  if (!price) {
    return (
      <div className="credit-sim credit-sim--empty">
        <p>Nessun veicolo selezionato.</p>
      </div>
    )
  }

  return (
    <div className="credit-sim">
      {/* ── Formulaire ── */}
      <div className="credit-sim__form">

        {/* Prix du véhicule (lecture seule) */}
        <div className="credit-sim__vehicle-price">
          <span className="credit-sim__vehicle-price-label">Prezzo Veicolo</span>
          <span className="credit-sim__vehicle-price-value">{formatCurrency(price)}</span>
        </div>

        {/* Apport initial (champ bloquant) */}
        <div className="credit-sim__required-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          L'anticipo iniziale è <strong>obbligatorio</strong> (minimo {formatCurrency(minDown)})
        </div>

        <NumericInput
          label="Anticipo Iniziale"
          value={downPayment}
          onChange={handleDownChange}
          min={minDown}
          max={price - 1}
          step={500}
          required
          error={errors.downPayment}
        />

        {/* Shortcuts apport rapide */}
        <div className="credit-sim__quick-down">
          {[0.1, 0.15, 0.2, 0.25, 0.3].map(pct => {
            const amt = Math.round(price * pct)
            return (
              <button
                key={pct}
                type="button"
                className={`quick-down-btn ${downPayment === amt ? 'quick-down-btn--active' : ''}`}
                onClick={() => handleDownChange(amt)}
              >
                {Math.round(pct * 100)}%
              </button>
            )
          })}
        </div>

        {/* Barre de répartition */}
        {result && (
          <FinancingBar
            downPayment={downPayment}
            financed={result.financedAmount}
            total={price}
          />
        )}

        {/* Durée */}
        <DurationSelector value={months} onChange={(v) => { setMonths(v); setTouched(true) }} />

        {/* Taux */}
        <RateSelector value={annualRate} onChange={(v) => { setAnnualRate(v); setTouched(true) }} />

        {/* Erreur générale */}
        {errors.general && (
          <div className="credit-sim__error">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {errors.general}
          </div>
        )}
      </div>

      {/* ── Résultat du calcul ── */}
      <AnimatePresence mode="wait">
        {result ? (
          <motion.div
            ref={resultRef}
            className="credit-sim__result"
            key="result"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.4 }}
          >
            {/* Mensualité — valeur principale */}
            <div className="credit-result__main">
              <p className="credit-result__main-label">Rata Mensile</p>
              <div className="credit-result__main-value">
                <AnimatedValue value={formatCurrency(result.monthlyPayment).replace('€\xa0','').replace('€','')} />
                <span className="credit-result__main-currency">€/mese</span>
              </div>
              <p className="credit-result__main-sub">
                per {result.months} mesi · tasso {result.annualRate}% annuo
              </p>
            </div>

            {/* Détails du crédit */}
            <div className="credit-result__details">
              {[
                { label:'Prezzo Veicolo',    value: formatCurrency(result.price),          },
                { label:'Anticipo Iniziale', value: formatCurrency(result.downPayment),     highlight: true },
                { label:'Importo Finanziato',value: formatCurrency(result.financedAmount),  },
                { label:'Durata',            value: `${result.months} mesi`,               },
                { label:'Tasso Annuo',       value: `${result.annualRate}%`,               },
                { label:'Interessi Totali',  value: formatCurrency(result.totalInterest),   warn: true },
                { label:'Costo Totale',      value: formatCurrency(result.totalCost),       bold: true },
              ].map(row => (
                <div key={row.label} className={`credit-detail-row ${row.highlight ? 'highlight' : ''} ${row.bold ? 'bold' : ''}`}>
                  <span className="credit-detail-row__label">{row.label}</span>
                  <span className={`credit-detail-row__value ${row.warn ? 'warn' : ''}`}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Disclaimer légal */}
            <p className="credit-result__disclaimer">
              * Simulazione indicativa. Offerta non vincolante soggetta ad approvazione creditizia.
              Tasso Annuo Effettivo Globale (TAEG) calcolato al {result.annualRate}%.
              Importo soggetto a variazioni in base al profilo del cliente.
            </p>

            {/* CTA procéder */}
            {showCTA && (
              <div className="credit-result__cta">
                <button
                  className="btn btn--primary btn--lg"
                  style={{ width:'100%', justifyContent:'center' }}
                  onClick={() => onSimulationComplete && onSimulationComplete(result, 'proceed')}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                  Procedi con questo Finanziamento
                </button>
                <p className="credit-result__cta-note">
                  Il passo successivo è compilare i tuoi dati personali.
                </p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="placeholder"
            className="credit-sim__placeholder"
            initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
          >
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-dark)" strokeWidth="1.2">
              <line x1="12" y1="1" x2="12" y2="23"/>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
            <p>Inserisci l'anticipo iniziale per calcolare la tua rata mensile.</p>
            <p className="credit-sim__placeholder-min">
              Anticipo minimo richiesto: <strong>{formatCurrency(minDown)}</strong> (10%)
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
