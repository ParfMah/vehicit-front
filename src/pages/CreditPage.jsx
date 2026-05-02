// Page simulateur de crédit — parcours complet avec vérification des données
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import { useVehicle } from '../hooks/useVehicles'
import { useCart } from '../context/CartContext'
import { formatCurrency } from '../utils/creditUtils'
import CreditSimulator from '../components/credit/CreditSimulator'
import ImageWithFallback from '../components/common/ImageWithFallback'
import Breadcrumb from '../components/common/Breadcrumb'
import { Spinner } from '../components/common/UI'
import './CreditPage.css'

// Données de démo
const DEMO_VEHICLE = {
  _id: 'v7', marca: 'BMW', modello: 'X5 xDrive30d', anno: 2023,
  prezzo: 89900, chilometri: 0, tipo: 'nuovo',
  carburante: 'Diesel', cambio: 'Automatico', potenza: 286,
  colore: 'Grigio Mineral', immagini: [],
}

// ── Étapes du parcours crédit ──
const STEPS = [
  { id: 1, label: 'Simulazione',    icon: '📊' },
  { id: 2, label: 'Verifica Dati',  icon: '✅' },
  { id: 3, label: 'Dati Personali', icon: '👤' },
  { id: 4, label: 'Conferma',       icon: '🎉' },
]

// ── Indicateur d'étapes ──
function StepIndicator({ currentStep }) {
  return (
    <div className="step-indicator">
      {STEPS.map((step, i) => (
        <React.Fragment key={step.id}>
          <div className={`step-dot ${
            step.id < currentStep  ? 'step-dot--done' :
            step.id === currentStep ? 'step-dot--active' : 'step-dot--pending'
          }`}>
            {step.id < currentStep ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            ) : (
              <span>{step.id}</span>
            )}
            <div className="step-dot__label">{step.label}</div>
          </div>
          {i < STEPS.length - 1 && (
            <div className={`step-connector ${step.id < currentStep ? 'step-connector--done' : ''}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

// ── Récapitulatif véhicule ──
function VehicleSummary({ vehicle, creditResult }) {
  return (
    <div className="vehicle-summary">
      <div className="vehicle-summary__img">
        <ImageWithFallback
          src={vehicle.immagini?.[0]}
          alt={`${vehicle.marca} ${vehicle.modello}`}
          style={{ height: '100%' }}
        />
      </div>
      <div className="vehicle-summary__info">
        <span className={`badge badge--${vehicle.tipo === 'nuovo' ? 'new' : 'used'}`}>
          {vehicle.tipo === 'nuovo' ? 'Nuovo' : 'Usato'}
        </span>
        <p className="vehicle-summary__brand">{vehicle.marca}</p>
        <h3 className="vehicle-summary__model">{vehicle.modello}</h3>
        <div className="vehicle-summary__specs">
          <span>{vehicle.anno}</span>
          {vehicle.carburante && <><span className="dot"/><span>{vehicle.carburante}</span></>}
          {vehicle.cambio     && <><span className="dot"/><span>{vehicle.cambio}</span></>}
        </div>
        <div className="vehicle-summary__price-row">
          <span className="vehicle-summary__price">{formatCurrency(vehicle.prezzo)}</span>
          {creditResult && (
            <span className="vehicle-summary__rate">
              {formatCurrency(creditResult.monthlyPayment)}/mese
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Étape 2 : Vérification des données de simulation ──
function StepVerifica({ vehicle, creditResult, onConfirm, onEdit }) {
  return (
    <motion.div
      className="credit-step"
      initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }}
      transition={{ duration:0.35 }}
    >
      <div className="credit-step__header">
        <h2 className="credit-step__title">RIEPILOGO FINANZIAMENTO</h2>
        <p className="credit-step__sub">Verifica i dettagli prima di procedere con i tuoi dati personali.</p>
      </div>

      {/* Récapitulatif complet */}
      <div className="verifica-grid">
        <div className="verifica-section">
          <h3 className="verifica-section__title">Veicolo Selezionato</h3>
          <div className="verifica-row"><span>Marca / Modello</span><strong>{vehicle.marca} {vehicle.modello}</strong></div>
          <div className="verifica-row"><span>Anno</span><strong>{vehicle.anno}</strong></div>
          <div className="verifica-row"><span>Tipo</span><strong>{vehicle.tipo === 'nuovo' ? 'Nuovo' : 'Usato'}</strong></div>
          <div className="verifica-row highlight">
            <span>Prezzo</span><strong>{formatCurrency(vehicle.prezzo)}</strong>
          </div>
        </div>

        <div className="verifica-section">
          <h3 className="verifica-section__title">Dettagli Finanziamento</h3>
          <div className="verifica-row"><span>Anticipo Iniziale</span><strong>{formatCurrency(creditResult.downPayment)}</strong></div>
          <div className="verifica-row"><span>Importo Finanziato</span><strong>{formatCurrency(creditResult.financedAmount)}</strong></div>
          <div className="verifica-row"><span>Durata</span><strong>{creditResult.months} mesi</strong></div>
          <div className="verifica-row"><span>Tasso Annuo</span><strong>{creditResult.annualRate}%</strong></div>
        </div>

        {/* Mensualité mise en avant */}
        <div className="verifica-monthly">
          <p className="verifica-monthly__label">La Tua Rata Mensile</p>
          <p className="verifica-monthly__value">{formatCurrency(creditResult.monthlyPayment)}</p>
          <p className="verifica-monthly__sub">per {creditResult.months} mesi</p>
          <div className="divider" style={{ margin:'var(--space-4) 0' }} />
          <div className="verifica-row"><span>Interessi Totali</span><strong style={{ color:'var(--color-warning)' }}>{formatCurrency(creditResult.totalInterest)}</strong></div>
          <div className="verifica-row bold"><span>Costo Totale</span><strong>{formatCurrency(creditResult.totalCost)}</strong></div>
        </div>
      </div>

      <p className="verifica-disclaimer">
        * I dati sopra riportati sono indicativi. L'offerta definitiva è soggetta ad approvazione creditizia
        e potrà variare in base al profilo del cliente.
      </p>

      <div className="credit-step__actions">
        <button className="btn btn--ghost" onClick={onEdit}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Modifica Simulazione
        </button>
        <button className="btn btn--primary btn--lg" onClick={onConfirm}>
          Conferma e Procedi
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>
    </motion.div>
  )
}

// ════════════════════════════════════════════
// COMPOSANT PRINCIPAL
// ════════════════════════════════════════════
export default function CreditPage() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const { selectVehicle, setCreditData, setPaymentType, creditData } = useCart()

  const { data: vehicleData, isLoading } = useVehicle(id)
  const vehicle = vehicleData?.vehicle || DEMO_VEHICLE

  const [step,         setStep]         = useState(1)  // 1=sim, 2=verifica, 3=dati, 4=conferma
  const [creditResult, setCreditResult] = useState(creditData || null)

  // Synchro avec le contexte
  useEffect(() => {
    if (vehicle) {
      selectVehicle(vehicle)
      setPaymentType('credit')
    }
  }, [vehicle._id])

  // Simulation complétée — passage à l'étape suivante si action 'proceed'
  const handleSimulationComplete = (result, action) => {
    setCreditResult(result)
    setCreditData(result)
    if (action === 'proceed') {
      setStep(2)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleVerificaConfirm = () => {
    setStep(3)
    // Navigation vers le formulaire de commande avec type crédit
    navigate(`/ordine/${vehicle._id}`)
  }

  if (isLoading) {
    return (
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'60vh' }}>
        <Spinner size={36} />
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>Finanziamento {vehicle.marca} {vehicle.modello} — Hax-ISA</title>
        <meta name="description" content={`Simula il finanziamento per ${vehicle.marca} ${vehicle.modello}. Anticipo flessibile, rate da 12 a 84 mesi, tasso dal 2%.`} />
      </Helmet>

      <div className="credit-page">
        <div className="container">

          {/* Fil d'Ariane */}
          <Breadcrumb items={[
            { to:'/',                    label:'Home'              },
            { to:'/catalogo',            label:'Catalogo'          },
            { to:`/veicolo/${vehicle._id}`, label:`${vehicle.marca} ${vehicle.modello}` },
            { label:'Finanziamento'                                },
          ]} />

          {/* Indicateur d'étapes */}
          <StepIndicator currentStep={step} />

          {/* Layout */}
          <div className="credit-layout">

            {/* Colonne principale */}
            <div className="credit-main">
              <AnimatePresence mode="wait">

                {/* Étape 1 — Simulation */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    className="credit-step"
                    initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
                    exit={{ opacity:0, x:20 }} transition={{ duration:0.3 }}
                  >
                    <div className="credit-step__header">
                      <h2 className="credit-step__title">SIMULATORE DI FINANZIAMENTO</h2>
                      <p className="credit-step__sub">
                        Personalizza il tuo piano di pagamento. L'anticipo iniziale è obbligatorio.
                      </p>
                    </div>

                    <CreditSimulator
                      vehicle={vehicle}
                      onSimulationComplete={handleSimulationComplete}
                      showCTA={true}
                    />
                  </motion.div>
                )}

                {/* Étape 2 — Vérification */}
                {step === 2 && creditResult && (
                  <motion.div key="step2" exit={{ opacity:0, x:-20 }} transition={{ duration:0.3 }}>
                    <StepVerifica
                      vehicle={vehicle}
                      creditResult={creditResult}
                      onConfirm={handleVerificaConfirm}
                      onEdit={() => setStep(1)}
                    />
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

            {/* Colonne latérale */}
            <aside className="credit-sidebar">

              {/* Résumé véhicule */}
              <div className="credit-sidebar__card">
                <div className="credit-sidebar__card-title">Veicolo Selezionato</div>
                <VehicleSummary vehicle={vehicle} creditResult={creditResult} />
              </div>

              {/* Résumé simulation (si disponible) */}
              {creditResult && step === 1 && (
                <motion.div
                  className="credit-sidebar__card credit-sidebar__sim-summary"
                  initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }}
                  transition={{ duration:0.4 }}
                >
                  <div className="credit-sidebar__card-title">Simulazione Attuale</div>
                  <div className="sim-summary-main">
                    <span>{formatCurrency(creditResult.monthlyPayment)}</span>
                    <small>/mese</small>
                  </div>
                  <div className="sim-summary-rows">
                    <div className="sim-summary-row"><span>Anticipo</span><strong>{formatCurrency(creditResult.downPayment)}</strong></div>
                    <div className="sim-summary-row"><span>Durata</span><strong>{creditResult.months} mesi</strong></div>
                    <div className="sim-summary-row"><span>Tasso</span><strong>{creditResult.annualRate}%</strong></div>
                    <div className="sim-summary-row bold"><span>Totale</span><strong>{formatCurrency(creditResult.totalCost)}</strong></div>
                  </div>
                  <button
                    className="btn btn--primary"
                    style={{ width:'100%', justifyContent:'center', marginTop:'var(--space-4)' }}
                    onClick={() => { setCreditData(creditResult); setStep(2); window.scrollTo({ top:0, behavior:'smooth' }) }}
                  >
                    Procedi con questa Rata
                  </button>
                </motion.div>
              )}

              {/* Avantages crédit */}
              <div className="credit-sidebar__card">
                <div className="credit-sidebar__card-title">Vantaggi del Finanziamento</div>
                <div className="credit-advantages">
                  {[
                    { icon:'✅', text:'Tasso fisso garantito' },
                    { icon:'📅', text:'Fino a 84 mesi' },
                    { icon:'💰', text:'Anticipo minimo 10%' },
                    { icon:'⚡', text:'Risposta in 24 ore' },
                    { icon:'🔒', text:'Nessun costo nascosto' },
                    { icon:'🚗', text:'Consegna dopo approvazione' },
                  ].map(a => (
                    <div key={a.text} className="credit-advantage">
                      <span>{a.icon}</span>
                      <span>{a.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contact */}
              <div className="credit-sidebar__card credit-sidebar__contact">
                <div className="credit-sidebar__card-title">Hai Domande?</div>
                <p>Il nostro consulente finanziario è disponibile per guidarti nella scelta migliore.</p>
                <a href="tel:+390000000000" className="btn btn--ghost" style={{ width:'100%', justifyContent:'center', marginTop:'var(--space-4)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.92z"/>
                  </svg>
                  Chiama il Consulente
                </a>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  )
}
