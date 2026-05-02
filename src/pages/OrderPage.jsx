// Page de commande — formulaire client, récapitulatif, engagement obligatoire
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { useVehicle } from '../hooks/useVehicles'
import { useCreateOrder } from '../hooks/useOrders'
import { useCart } from '../context/CartContext'
import { formatCurrency, formatMileage } from '../utils/creditUtils'
import ImageWithFallback from '../components/common/ImageWithFallback'
import Breadcrumb from '../components/common/Breadcrumb'
import { Spinner } from '../components/common/UI'
import './OrderPage.css'

// Véhicule de démo
const DEMO_VEHICLE = {
  _id: 'v7', marca: 'BMW', modello: 'X5 xDrive30d', anno: 2023,
  prezzo: 89900, chilometri: 0, tipo: 'nuovo',
  carburante: 'Diesel', cambio: 'Automatico', potenza: 286,
  colore: 'Grigio Mineral', immagini: [],
}

const PAESI_EUROPEI = [
  'Italia','Germania','Francia','Spagna','Portogallo','Belgio',
  'Paesi Bassi','Austria','Svizzera','Polonia','Svezia','Danimarca',
  'Norvegia','Finlandia','Repubblica Ceca','Slovacchia','Ungheria',
  'Romania','Bulgaria','Grecia','Croazia','Slovenia',
]

// ── Indicateur d'étapes ──
const ORDER_STEPS = [
  { id:1, label:'Dati Personali' },
  { id:2, label:'Indirizzo'      },
  { id:3, label:'Riepilogo'      },
  { id:4, label:'Conferma'       },
]

function StepBar({ current }) {
  return (
    <div className="order-stepbar">
      {ORDER_STEPS.map((s, i) => (
        <React.Fragment key={s.id}>
          <div className={`order-step ${
            s.id < current  ? 'done' :
            s.id === current ? 'active' : 'pending'
          }`}>
            <div className="order-step__dot">
              {s.id < current
                ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                : <span>{s.id}</span>
              }
            </div>
            <span className="order-step__label">{s.label}</span>
          </div>
          {i < ORDER_STEPS.length - 1 && (
            <div className={`order-step__line ${s.id < current ? 'done' : ''}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

// ── Ligne de récapitulatif ──
function SummaryRow({ label, value, bold, gold }) {
  if (!value && value !== 0) return null
  return (
    <div className={`summary-row ${bold ? 'summary-row--bold' : ''} ${gold ? 'summary-row--gold' : ''}`}>
      <span className="summary-row__label">{label}</span>
      <span className="summary-row__value">{value}</span>
    </div>
  )
}

// ════════════════════════════════════════════
export default function OrderPage() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const {
    selectedVehicle, paymentType,
    creditData, customerData, setCustomerData, clearOrder,
  } = useCart()

  const { data: vehicleData, isLoading } = useVehicle(id)
  const createOrder = useCreateOrder()

  const vehicle = vehicleData?.vehicle || selectedVehicle || DEMO_VEHICLE
  const isCredit = paymentType === 'credit'

  const [step,         setStep]         = useState(1)
  const [formData,     setFormData]     = useState(customerData || {})
  const [submitError,  setSubmitError]  = useState(null)
  const [submitting,   setSubmitting]   = useState(false)

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    trigger,
    getValues,
  } = useForm({
    defaultValues: formData,
    mode: 'onBlur',
  })

  // Avancer d'une étape avec validation partielle
  const goToStep = async (targetStep) => {
    // Valider les champs de l'étape courante avant d'avancer
    let fieldsToValidate = []
    if (step === 1) fieldsToValidate = ['nome','cognome','email','telefono','dataNascita','codiceFiscale']
    if (step === 2) fieldsToValidate = ['indirizzo','citta','cap','paese']

    const valid = await trigger(fieldsToValidate)
    if (!valid) return

    const vals = getValues()
    setFormData(vals)
    setCustomerData(vals)
    setStep(targetStep)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Soumission finale
  const onSubmit = async (data) => {
    // Vérification case d'engagement (bloquante)
    if (!data.consenso) {
      setSubmitError('Devi accettare le condizioni per procedere.')
      return
    }
    if (!data.veridicita) {
      setSubmitError('Devi confermare la veridicità dei dati inseriti.')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      const orderPayload = {
        vehicleId:   vehicle._id,
        tipoPagamento: paymentType,
        creditData:  isCredit ? creditData : null,
        cliente: {
          nome:         data.nome,
          cognome:      data.cognome,
          email:        data.email,
          telefono:     data.telefono,
          dataNascita:  data.dataNascita,
          codiceFiscale: data.codiceFiscale,
          indirizzo:    data.indirizzo,
          citta:        data.citta,
          cap:          data.cap,
          paese:        data.paese,
          note:         data.note,
        },
        prezzoVeicolo:   vehicle.prezzo,
        noteAggiuntive:  data.note,
      }

      const result = await createOrder.mutateAsync(orderPayload)
      clearOrder()
      navigate(`/conferma/${result.order?._id || 'demo-' + Date.now()}`)
    } catch (err) {
      setSubmitError(err?.response?.data?.message || 'Errore durante l\'invio. Riprova.')
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'60vh' }}>
        <Spinner size={36} />
      </div>
    )
  }

  const isNew = vehicle.tipo === 'nuovo'

  return (
    <>
      <Helmet>
        <title>Ordine — {vehicle.marca} {vehicle.modello} — Hax-ISA</title>
      </Helmet>

      <div className="order-page">
        <div className="container">

          <Breadcrumb items={[
            { to:'/',                    label:'Home'     },
            { to:'/catalogo',            label:'Catalogo' },
            { to:`/veicolo/${vehicle._id}`, label:`${vehicle.marca} ${vehicle.modello}` },
            { label: isCredit ? 'Finanziamento' : 'Acquisto' },
          ]} />

          <StepBar current={step} />

          <div className="order-layout">

            {/* ── Colonne principale ── */}
            <div className="order-main">
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <AnimatePresence mode="wait">

                  {/* ────────── STEP 1 : Dati Personali ────────── */}
                  {step === 1 && (
                    <motion.div key="s1" className="order-form-block"
                      initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
                      exit={{ opacity:0, x:20 }} transition={{ duration:0.3 }}>

                      <h2 className="order-form-block__title">
                        <span className="order-form-block__num">1</span>
                        Dati Personali
                      </h2>

                      <div className="form-grid-2">
                        <div className="form-group">
                          <label className="form-label">Nome <span className="required">*</span></label>
                          <input className={`form-input ${errors.nome ? 'form-input--error' : ''}`}
                            placeholder="Mario"
                            {...register('nome', {
                              required: 'Il nome è obbligatorio',
                              minLength: { value:2, message:'Minimo 2 caratteri' }
                            })}
                          />
                          {errors.nome && <p className="form-error">{errors.nome.message}</p>}
                        </div>

                        <div className="form-group">
                          <label className="form-label">Cognome <span className="required">*</span></label>
                          <input className={`form-input ${errors.cognome ? 'form-input--error' : ''}`}
                            placeholder="Rossi"
                            {...register('cognome', {
                              required: 'Il cognome è obbligatorio',
                              minLength: { value:2, message:'Minimo 2 caratteri' }
                            })}
                          />
                          {errors.cognome && <p className="form-error">{errors.cognome.message}</p>}
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Indirizzo Email <span className="required">*</span></label>
                        <input className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                          type="email" placeholder="mario.rossi@email.it"
                          {...register('email', {
                            required: 'L\'email è obbligatoria',
                            pattern: { value:/^[^\s@]+@[^\s@]+\.[^\s@]+$/, message:'Email non valida' }
                          })}
                        />
                        {errors.email && <p className="form-error">{errors.email.message}</p>}
                      </div>

                      <div className="form-grid-2">
                        <div className="form-group">
                          <label className="form-label">Telefono <span className="required">*</span></label>
                          <input className={`form-input ${errors.telefono ? 'form-input--error' : ''}`}
                            placeholder="+39 000 000 0000"
                            {...register('telefono', {
                              required: 'Il telefono è obbligatorio',
                              pattern: { value:/^[\+\d\s\-\(\)]{8,20}$/, message:'Numero non valido' }
                            })}
                          />
                          {errors.telefono && <p className="form-error">{errors.telefono.message}</p>}
                        </div>

                        <div className="form-group">
                          <label className="form-label">Data di Nascita <span className="required">*</span></label>
                          <input className={`form-input ${errors.dataNascita ? 'form-input--error' : ''}`}
                            type="date"
                            {...register('dataNascita', {
                              required: 'La data di nascita è obbligatoria',
                              validate: v => {
                                const age = Math.floor((Date.now() - new Date(v)) / (365.25 * 24 * 60 * 60 * 1000))
                                return age >= 18 || 'Devi avere almeno 18 anni'
                              }
                            })}
                          />
                          {errors.dataNascita && <p className="form-error">{errors.dataNascita.message}</p>}
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Codice Fiscale <span className="required">*</span></label>
                        <input className={`form-input ${errors.codiceFiscale ? 'form-input--error' : ''}`}
                          placeholder="RSSMRA80A01H501U"
                          style={{ textTransform:'uppercase', letterSpacing:'0.1em' }}
                          {...register('codiceFiscale', {
                            required: 'Il codice fiscale è obbligatorio',
                            pattern: {
                              value: /^[A-Z]{6}[0-9]{2}[A-Z][0-9]{2}[A-Z][0-9]{3}[A-Z]$/i,
                              message: 'Codice fiscale non valido (16 caratteri)'
                            }
                          })}
                        />
                        {errors.codiceFiscale && <p className="form-error">{errors.codiceFiscale.message}</p>}
                      </div>

                      <div className="order-form-actions">
                        <button type="button" className="btn btn--primary btn--lg" onClick={() => goToStep(2)}>
                          Continua
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="9 18 15 12 9 6"/>
                          </svg>
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* ────────── STEP 2 : Indirizzo di Consegna ────────── */}
                  {step === 2 && (
                    <motion.div key="s2" className="order-form-block"
                      initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
                      exit={{ opacity:0, x:20 }} transition={{ duration:0.3 }}>

                      <h2 className="order-form-block__title">
                        <span className="order-form-block__num">2</span>
                        Indirizzo di Consegna
                      </h2>

                      <div className="order-delivery-note">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="2">
                          <rect x="1" y="3" width="15" height="13" rx="1"/>
                          <path d="M16 8h4l3 3v5h-7V8z"/>
                          <circle cx="5.5" cy="18.5" r="2.5"/>
                          <circle cx="18.5" cy="18.5" r="2.5"/>
                        </svg>
                        Il veicolo verrà consegnato direttamente a questo indirizzo.
                        Consegna disponibile in tutta Europa.
                      </div>

                      <div className="form-group">
                        <label className="form-label">Via / Indirizzo Completo <span className="required">*</span></label>
                        <input className={`form-input ${errors.indirizzo ? 'form-input--error' : ''}`}
                          placeholder="Via Roma 1, Interno 3"
                          {...register('indirizzo', { required: 'L\'indirizzo è obbligatorio' })}
                        />
                        {errors.indirizzo && <p className="form-error">{errors.indirizzo.message}</p>}
                      </div>

                      <div className="form-grid-3">
                        <div className="form-group" style={{ gridColumn:'span 2' }}>
                          <label className="form-label">Città <span className="required">*</span></label>
                          <input className={`form-input ${errors.citta ? 'form-input--error' : ''}`}
                            placeholder="Milano"
                            {...register('citta', { required: 'La città è obbligatoria' })}
                          />
                          {errors.citta && <p className="form-error">{errors.citta.message}</p>}
                        </div>

                        <div className="form-group">
                          <label className="form-label">CAP <span className="required">*</span></label>
                          <input className={`form-input ${errors.cap ? 'form-input--error' : ''}`}
                            placeholder="20100"
                            {...register('cap', {
                              required: 'Il CAP è obbligatorio',
                              pattern: { value:/^\d{4,6}$/, message:'CAP non valido' }
                            })}
                          />
                          {errors.cap && <p className="form-error">{errors.cap.message}</p>}
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Paese <span className="required">*</span></label>
                        <select className={`form-input ${errors.paese ? 'form-input--error' : ''}`}
                          {...register('paese', { required: 'Il paese è obbligatorio' })}>
                          <option value="">Seleziona il paese…</option>
                          {PAESI_EUROPEI.map(p => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                        {errors.paese && <p className="form-error">{errors.paese.message}</p>}
                      </div>

                      <div className="form-group">
                        <label className="form-label">Note per la Consegna (opzionale)</label>
                        <textarea className="form-input" rows={3}
                          placeholder="Orari preferiti, indicazioni aggiuntive…"
                          style={{ resize:'vertical' }}
                          {...register('note')}
                        />
                      </div>

                      <div className="order-form-actions">
                        <button type="button" className="btn btn--ghost" onClick={() => setStep(1)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="15 18 9 12 15 6"/>
                          </svg>
                          Indietro
                        </button>
                        <button type="button" className="btn btn--primary btn--lg" onClick={() => goToStep(3)}>
                          Continua
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="9 18 15 12 9 6"/>
                          </svg>
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* ────────── STEP 3 : Riepilogo + Engagement ────────── */}
                  {step === 3 && (
                    <motion.div key="s3" className="order-form-block"
                      initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
                      exit={{ opacity:0, x:20 }} transition={{ duration:0.3 }}>

                      <h2 className="order-form-block__title">
                        <span className="order-form-block__num">3</span>
                        Riepilogo Ordine
                      </h2>

                      {/* Récap données personnelles */}
                      <div className="recap-section">
                        <div className="recap-section__header">
                          <span>Dati Personali</span>
                          <button type="button" className="recap-edit" onClick={() => setStep(1)}>Modifica</button>
                        </div>
                        <div className="recap-grid">
                          <SummaryRow label="Nome"          value={`${formData.nome || ''} ${formData.cognome || ''}`.trim()} />
                          <SummaryRow label="Email"         value={formData.email} />
                          <SummaryRow label="Telefono"      value={formData.telefono} />
                          <SummaryRow label="Codice Fiscale" value={formData.codiceFiscale} />
                        </div>
                      </div>

                      {/* Récap adresse */}
                      <div className="recap-section">
                        <div className="recap-section__header">
                          <span>Indirizzo di Consegna</span>
                          <button type="button" className="recap-edit" onClick={() => setStep(2)}>Modifica</button>
                        </div>
                        <div className="recap-grid">
                          <SummaryRow label="Via"    value={formData.indirizzo} />
                          <SummaryRow label="Città"  value={`${formData.citta || ''} ${formData.cap || ''}`.trim()} />
                          <SummaryRow label="Paese"  value={formData.paese} />
                          {formData.note && <SummaryRow label="Note" value={formData.note} />}
                        </div>
                      </div>

                      {/* Récap véhicule + paiement */}
                      <div className="recap-section recap-section--vehicle">
                        <div className="recap-section__header">
                          <span>Veicolo e Pagamento</span>
                        </div>
                        <div className="recap-vehicle-row">
                          <div className="recap-vehicle-img">
                            <ImageWithFallback src={vehicle.immagini?.[0]} alt={vehicle.modello} style={{ height:'100%' }} />
                          </div>
                          <div className="recap-vehicle-info">
                            <p className="recap-vehicle-brand">{vehicle.marca}</p>
                            <h3 className="recap-vehicle-model">{vehicle.modello}</h3>
                            <p className="recap-vehicle-specs">
                              {vehicle.anno} · {vehicle.carburante}
                              {!isNew && vehicle.chilometri > 0 && ` · ${formatMileage(vehicle.chilometri)}`}
                            </p>
                          </div>
                        </div>

                        <div className="recap-payment-section">
                          <div className={`recap-payment-badge ${isCredit ? 'credit' : 'cash'}`}>
                            {isCredit ? '💳 Finanziamento a Rate' : '💵 Acquisto in Contanti'}
                          </div>

                          {isCredit && creditData ? (
                            <div className="recap-credit-detail">
                              <SummaryRow label="Anticipo"        value={formatCurrency(creditData.downPayment)} />
                              <SummaryRow label="Importo Fin."    value={formatCurrency(creditData.financedAmount)} />
                              <SummaryRow label="Durata"          value={`${creditData.months} mesi`} />
                              <SummaryRow label="Tasso"           value={`${creditData.annualRate}%`} />
                              <SummaryRow label="Rata Mensile"    value={formatCurrency(creditData.monthlyPayment)} bold />
                              <SummaryRow label="Costo Totale"    value={formatCurrency(creditData.totalCost)} gold />
                            </div>
                          ) : (
                            <div className="recap-credit-detail">
                              <SummaryRow label="Prezzo Veicolo"  value={formatCurrency(vehicle.prezzo)} bold gold />
                              <SummaryRow label="Modalità"        value="Pagamento in contanti al ritiro/consegna" />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* ── ENGAGEMENT OBLIGATOIRE ── */}
                      <div className="order-engagement">
                        <h3 className="order-engagement__title">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                          </svg>
                          Dichiarazioni e Consensi Obbligatori
                        </h3>

                        {/* Case 1 — véridicité des données */}
                        <label className={`engagement-checkbox ${errors.veridicita ? 'engagement-checkbox--error' : ''}`}>
                          <input type="checkbox"
                            {...register('veridicita', { required: 'Devi confermare la veridicità dei dati' })}
                          />
                          <div className="engagement-checkbox__box">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                          </div>
                          <div className="engagement-checkbox__text">
                            <strong>Dichiaro che i dati inseriti sono veritieri e completi.</strong>
                            <span>Confermo che le informazioni personali e l'indirizzo di consegna sono corretti e aggiornati.</span>
                          </div>
                        </label>
                        {errors.veridicita && <p className="form-error" style={{ marginLeft:'2rem' }}>{errors.veridicita.message}</p>}

                        {/* Case 2 — conditions générales */}
                        <label className={`engagement-checkbox ${errors.consenso ? 'engagement-checkbox--error' : ''}`}>
                          <input type="checkbox"
                            {...register('consenso', { required: 'Devi accettare le condizioni per procedere' })}
                          />
                          <div className="engagement-checkbox__box">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                          </div>
                          <div className="engagement-checkbox__text">
                            <strong>Accetto le Condizioni Generali di Vendita e la Privacy Policy. *</strong>
                            <span>
                              Ho letto e accetto i{' '}
                              <a href="#" style={{ color:'var(--color-gold)' }}>Termini di Servizio</a>
                              {' '}e la{' '}
                              <a href="#" style={{ color:'var(--color-gold)' }}>Informativa sulla Privacy</a>.
                              {isCredit && ' Per il finanziamento, confermo di soddisfare i requisiti di credito.'}
                            </span>
                          </div>
                        </label>
                        {errors.consenso && <p className="form-error" style={{ marginLeft:'2rem' }}>{errors.consenso.message}</p>}

                        {/* Case 3 — marketing (optionnel) */}
                        <label className="engagement-checkbox engagement-checkbox--optional">
                          <input type="checkbox" {...register('marketing')} />
                          <div className="engagement-checkbox__box">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                          </div>
                          <div className="engagement-checkbox__text">
                            <strong>Desidero ricevere offerte e novità via email. (Facoltativo)</strong>
                            <span>Puoi disiscriverti in qualsiasi momento.</span>
                          </div>
                        </label>
                      </div>

                      {/* Erreur de soumission */}
                      {submitError && (
                        <div className="order-submit-error">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10"/>
                            <line x1="12" y1="8" x2="12" y2="12"/>
                            <line x1="12" y1="16" x2="12.01" y2="16"/>
                          </svg>
                          {submitError}
                        </div>
                      )}

                      <div className="order-form-actions">
                        <button type="button" className="btn btn--ghost" onClick={() => setStep(2)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="15 18 9 12 15 6"/>
                          </svg>
                          Indietro
                        </button>
                        <motion.button
                          type="submit"
                          className="btn btn--primary btn--lg order-submit-btn"
                          disabled={submitting}
                          whileHover={!submitting ? { scale:1.01 } : {}}
                          whileTap={!submitting ? { scale:0.98 } : {}}
                        >
                          {submitting ? (
                            <><Spinner size={16} color="var(--color-black)" /> Invio in corso…</>
                          ) : (
                            <>
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="20 6 9 17 4 12"/>
                              </svg>
                              Invia Richiesta d'Acquisto
                            </>
                          )}
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                </AnimatePresence>
              </form>
            </div>

            {/* ── Sidebar récapitulatif fixe ── */}
            <aside className="order-sidebar">
              <div className="order-sidebar__card">
                <div className="order-sidebar__title">Il Tuo Ordine</div>

                {/* Image véhicule */}
                <div className="order-sidebar__img">
                  <ImageWithFallback
                    src={vehicle.immagini?.[0]}
                    alt={`${vehicle.marca} ${vehicle.modello}`}
                    style={{ height:'100%' }}
                  />
                  <span className={`badge badge--${isNew ? 'new' : 'used'}`}
                    style={{ position:'absolute', top:8, left:8 }}>
                    {isNew ? 'Nuovo' : 'Usato'}
                  </span>
                </div>

                <p className="order-sidebar__brand">{vehicle.marca}</p>
                <h3 className="order-sidebar__model">{vehicle.modello}</h3>
                <p className="order-sidebar__specs">
                  {vehicle.anno} · {vehicle.carburante} · {vehicle.cambio}
                </p>

                <div className="divider" style={{ margin:'var(--space-4) 0' }} />

                {/* Détails paiement */}
                <div className={`order-sidebar__payment-type ${isCredit ? 'credit' : 'cash'}`}>
                  {isCredit ? '💳 Finanziamento' : '💵 Contanti'}
                </div>

                {isCredit && creditData ? (
                  <>
                    <div className="order-sidebar__main-price">
                      {formatCurrency(creditData.monthlyPayment)}
                      <span>/mese</span>
                    </div>
                    <div className="order-sidebar__rows">
                      <div className="order-sidebar__row"><span>Anticipo</span><strong>{formatCurrency(creditData.downPayment)}</strong></div>
                      <div className="order-sidebar__row"><span>Durata</span><strong>{creditData.months} mesi</strong></div>
                      <div className="order-sidebar__row"><span>Tasso</span><strong>{creditData.annualRate}%</strong></div>
                      <div className="order-sidebar__row order-sidebar__row--total">
                        <span>Totale</span><strong>{formatCurrency(creditData.totalCost)}</strong>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="order-sidebar__main-price">
                    {formatCurrency(vehicle.prezzo)}
                  </div>
                )}

                {/* Indicateur sécurité */}
                <div className="order-sidebar__secure">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                  Transazione sicura e protetta
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  )
}
