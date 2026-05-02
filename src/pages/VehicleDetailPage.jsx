// Page détail véhicule — galerie, specs, CTA achat/crédit, véhicules similaires
import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { useVehicle } from '../hooks/useVehicles'
import { useVehicles } from '../hooks/useVehicles'
import { useCart } from '../context/CartContext'
import { formatCurrency, formatMileage } from '../utils/creditUtils'
import ImageGallery from '../components/vehicles/ImageGallery'
import VehicleCard from '../components/vehicles/VehicleCard'
import Breadcrumb from '../components/common/Breadcrumb'
import { Spinner } from '../components/common/UI'
import './VehicleDetailPage.css'

// Données de démo pour le fallback
const DEMO_VEHICLE = {
  _id: 'v7',
  marca: 'BMW', modello: 'X5 xDrive30d', anno: 2023,
  prezzo: 89900, chilometri: 0, tipo: 'nuovo',
  carburante: 'Diesel', cambio: 'Automatico', potenza: 286,
  colore: 'Grigio Mineral', posti: 5, porte: 5,
  cilindrata: '3000 cc', trazione: '4x4', peso: 2145,
  consumo: '7.2 l/100km', emissioni: 'Euro 6d',
  inEvidenza: true, immagini: [],
  equipaggiamenti: [
    'Navigatore BMW Live',
    'Cerchi in lega 20"',
    'Telecamera posteriore',
    'Sensori di parcheggio',
    'Sedili in pelle',
    'Tetto panoramico',
    'Fari LED adattativi',
    'Pacchetto M Sport',
    'Head-Up Display',
    'Assistente alla guida',
    'Caricatore wireless',
    'Impianto Hi-Fi Harman Kardon',
  ],
  descrizione: 'BMW X5 xDrive30d in condizioni eccellenti. Questo esemplare dispone di tutti gli optional del pacchetto M Sport con interni in pelle Dakota e finiture in alluminio spazzolato. Perfetto per chi cerca prestazioni, comfort e praticità in un SUV premium.',
}

const DEMO_SIMILAR = [
  { _id:'v11', marca:'Mercedes', modello:'GLC 300 4MATIC',  anno:2023, prezzo:67800, chilometri:0,     tipo:'nuovo', carburante:'Ibrido', cambio:'Automatico', potenza:258, immagini:[] },
  { _id:'v16', marca:'Porsche',  modello:'Macan S',          anno:2023, prezzo:82000, chilometri:0,     tipo:'nuovo', carburante:'Benzina',cambio:'Automatico', potenza:380, immagini:[] },
  { _id:'v6',  marca:'Porsche',  modello:'Cayenne 3.0 TDI',  anno:2020, prezzo:72000, chilometri:38000, tipo:'usato', carburante:'Diesel', cambio:'Automatico', potenza:286, immagini:[] },
]

// ── Ligne de spec ──
function SpecRow({ label, value, highlight }) {
  if (!value) return null
  return (
    <div className={`spec-row ${highlight ? 'spec-row--highlight' : ''}`}>
      <span className="spec-row__label">{label}</span>
      <span className="spec-row__value">{value}</span>
    </div>
  )
}

// ── Badge équipement ──
function EquipBadge({ text }) {
  return (
    <span className="equip-badge">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="2.5">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      {text}
    </span>
  )
}

// ════════════════════════════════════════════
export default function VehicleDetailPage() {
  const { id }       = useParams()
  const navigate     = useNavigate()
  const { selectVehicle, setPaymentType } = useCart()

  const { data: vehicleData, isLoading } = useVehicle(id)
  const { data: similarData }            = useVehicles({ tipo: vehicleData?.vehicle?.tipo, limit: 3 })

  const vehicle = vehicleData?.vehicle || DEMO_VEHICLE
  const similar = similarData?.vehicles || DEMO_SIMILAR

  const [activeTab, setActiveTab] = useState('scheda') // 'scheda' | 'equipaggiamenti' | 'finanziamento'

  // Action achat comptant
  const handleBuyCash = () => {
    selectVehicle(vehicle)
    setPaymentType('cash')
    navigate(`/ordine/${vehicle._id}`)
  }

  // Action achat à crédit
  const handleBuyCredit = () => {
    selectVehicle(vehicle)
    setPaymentType('credit')
    navigate(`/credito/${vehicle._id}`)
  }

  if (isLoading) {
    return (
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'60vh' }}>
        <Spinner size={36} />
      </div>
    )
  }

  const isNew  = vehicle.tipo === 'nuovo'
  const minMes = formatCurrency(Math.round(vehicle.prezzo * 0.85 / 60))

  return (
    <>
      <Helmet>
        <title>{vehicle.marca} {vehicle.modello} {vehicle.anno} — Hax-ISA</title>
        <meta name="description" content={`${vehicle.marca} ${vehicle.modello} ${vehicle.anno} — ${formatCurrency(vehicle.prezzo)}. ${vehicle.tipo === 'nuovo' ? 'Veicolo nuovo' : `${formatMileage(vehicle.chilometri)}`}. Finanziamento disponibile.`} />
      </Helmet>

      <div className="detail-page">
        <div className="container">

          {/* Fil d'Ariane */}
          <Breadcrumb items={[
            { to: '/',          label: 'Home'     },
            { to: '/catalogo',  label: 'Catalogo' },
            { label: `${vehicle.marca} ${vehicle.modello}` },
          ]} />

          {/* ── Layout principal ── */}
          <div className="detail-layout">

            {/* Colonne gauche — galerie + tabs */}
            <div className="detail-left">
              <ImageGallery images={vehicle.immagini} alt={`${vehicle.marca} ${vehicle.modello}`} />

              {/* Onglets */}
              <div className="detail-tabs">
                {[
                  { key:'scheda',          label:'Scheda Tecnica'  },
                  { key:'equipaggiamenti', label:'Equipaggiamenti' },
                  { key:'finanziamento',   label:'Finanziamento'   },
                ].map(tab => (
                  <button
                    key={tab.key}
                    className={`detail-tab ${activeTab === tab.key ? 'detail-tab--active' : ''}`}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Contenu onglet scheda tecnica */}
              {activeTab === 'scheda' && (
                <motion.div
                  className="detail-specs"
                  initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.3 }}
                >
                  <div className="spec-grid">
                    <SpecRow label="Marca"        value={vehicle.marca} />
                    <SpecRow label="Modello"      value={vehicle.modello} />
                    <SpecRow label="Anno"         value={vehicle.anno} />
                    <SpecRow label="Tipo"         value={isNew ? 'Nuovo' : 'Usato'} />
                    {!isNew && <SpecRow label="Chilometri" value={formatMileage(vehicle.chilometri)} highlight />}
                    <SpecRow label="Carburante"   value={vehicle.carburante} />
                    <SpecRow label="Cambio"       value={vehicle.cambio} />
                    <SpecRow label="Potenza"      value={vehicle.potenza ? `${vehicle.potenza} CV` : null} />
                    <SpecRow label="Cilindrata"   value={vehicle.cilindrata} />
                    <SpecRow label="Trazione"     value={vehicle.trazione} />
                    <SpecRow label="Colore"       value={vehicle.colore} />
                    <SpecRow label="Posti"        value={vehicle.posti} />
                    <SpecRow label="Porte"        value={vehicle.porte} />
                    <SpecRow label="Emissioni"    value={vehicle.emissioni} />
                    <SpecRow label="Consumo"      value={vehicle.consumo} />
                    <SpecRow label="Peso"         value={vehicle.peso ? `${vehicle.peso} kg` : null} />
                  </div>

                  {/* Description */}
                  {vehicle.descrizione && (
                    <div className="detail-description">
                      <h3 className="detail-description__title">Note del Venditore</h3>
                      <p>{vehicle.descrizione}</p>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Contenu onglet équipements */}
              {activeTab === 'equipaggiamenti' && (
                <motion.div
                  className="detail-equipaggiamenti"
                  initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.3 }}
                >
                  {vehicle.equipaggiamenti?.length > 0 ? (
                    <div className="equip-grid">
                      {vehicle.equipaggiamenti.map((e, i) => (
                        <EquipBadge key={i} text={e} />
                      ))}
                    </div>
                  ) : (
                    <p style={{ color:'var(--color-gray-400)', fontStyle:'italic' }}>
                      Nessun equipaggiamento specificato.
                    </p>
                  )}
                </motion.div>
              )}

              {/* Contenu onglet finanziamento */}
              {activeTab === 'finanziamento' && (
                <motion.div
                  className="detail-fin-preview"
                  initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.3 }}
                >
                  <p style={{ color:'var(--color-gray-400)', marginBottom:'var(--space-5)' }}>
                    Esempio di finanziamento indicativo per questo veicolo.
                    Usa il simulatore per personalizzare anticipo, durata e tasso.
                  </p>
                  <div className="fin-preview-grid">
                    {[
                      { dur:'24 mesi', rate: Math.round(vehicle.prezzo * 0.9 / 24 * 1.025) },
                      { dur:'36 mesi', rate: Math.round(vehicle.prezzo * 0.9 / 36 * 1.025) },
                      { dur:'48 mesi', rate: Math.round(vehicle.prezzo * 0.9 / 48 * 1.025) },
                      { dur:'60 mesi', rate: Math.round(vehicle.prezzo * 0.9 / 60 * 1.025) },
                      { dur:'72 mesi', rate: Math.round(vehicle.prezzo * 0.9 / 72 * 1.025) },
                      { dur:'84 mesi', rate: Math.round(vehicle.prezzo * 0.9 / 84 * 1.025) },
                    ].map(row => (
                      <div key={row.dur} className="fin-preview-row">
                        <span>{row.dur}</span>
                        <strong>{formatCurrency(row.rate)}/mese</strong>
                      </div>
                    ))}
                  </div>
                  <p style={{ fontSize:'var(--text-xs)', color:'var(--color-gray-600)', marginTop:'var(--space-4)' }}>
                    * Stime indicative con anticipo 10%, tasso 2.5% annuo. Non vincolanti.
                  </p>
                  <button className="btn btn--primary" style={{ marginTop:'var(--space-5)', width:'100%' }}
                    onClick={handleBuyCredit}>
                    Simula il Tuo Finanziamento
                  </button>
                </motion.div>
              )}
            </div>

            {/* Colonne droite — info prezzo + CTA */}
            <div className="detail-right">
              <div className="detail-panel">

                {/* Badges */}
                <div className="detail-panel__badges">
                  <span className={`badge badge--${isNew ? 'new' : 'used'}`}>
                    {isNew ? 'Nuovo' : 'Usato'}
                  </span>
                  {vehicle.inEvidenza && (
                    <span className="badge badge--gold">In Evidenza</span>
                  )}
                </div>

                {/* Marca + Modello */}
                <div className="detail-panel__brand">{vehicle.marca}</div>
                <h1 className="detail-panel__model">{vehicle.modello}</h1>

                {/* Specs rapides */}
                <div className="detail-panel__quick-specs">
                  {vehicle.anno      && <span>{vehicle.anno}</span>}
                  {vehicle.carburante && <><span className="dot"/><span>{vehicle.carburante}</span></>}
                  {vehicle.cambio    && <><span className="dot"/><span>{vehicle.cambio}</span></>}
                  {vehicle.potenza   && <><span className="dot"/><span>{vehicle.potenza} CV</span></>}
                  {!isNew && vehicle.chilometri > 0 &&
                    <><span className="dot"/><span>{formatMileage(vehicle.chilometri)}</span></>
                  }
                </div>

                {/* Séparateur */}
                <div className="divider" style={{ margin:'var(--space-5) 0' }} />

                {/* Prix */}
                <div className="detail-panel__price-block">
                  <div className="detail-panel__price">{formatCurrency(vehicle.prezzo)}</div>
                  <div className="detail-panel__monthly">
                    o da <strong>{minMes}/mese</strong> con finanziamento
                  </div>
                </div>

                {/* Garanzie rapide */}
                <div className="detail-panel__guarantees">
                  {[
                    { icon:'🛡️', text:'Garanzia certificata' },
                    { icon:'🚚', text:'Consegna a domicilio' },
                    { icon:'📋', text:'Documentazione completa' },
                  ].map(g => (
                    <div key={g.text} className="detail-panel__guarantee">
                      <span>{g.icon}</span>
                      <span>{g.text}</span>
                    </div>
                  ))}
                </div>

                {/* Séparateur */}
                <div className="divider" style={{ margin:'var(--space-5) 0' }} />

                {/* CTA buttons */}
                <div className="detail-panel__ctas">
                  <motion.button
                    className="btn btn--primary btn--lg detail-panel__cta-main"
                    onClick={handleBuyCash}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                      <line x1="3" y1="6" x2="21" y2="6"/>
                      <path d="M16 10a4 4 0 0 1-8 0"/>
                    </svg>
                    Acquista Ora (Contante)
                  </motion.button>

                  <motion.button
                    className="btn btn--outline btn--lg detail-panel__cta-secondary"
                    onClick={handleBuyCredit}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="12" y1="1" x2="12" y2="23"/>
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                    </svg>
                    Finanzia a Rate
                  </motion.button>
                </div>

                {/* Contatto rapido */}
                <a href="tel:+390000000000" className="detail-panel__call">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.92z"/>
                  </svg>
                  Chiama per informazioni · +39 000 000 0000
                </a>

                {/* Référence véhicule */}
                <div className="detail-panel__ref">
                  Rif. <code>{vehicle._id?.slice(-8)?.toUpperCase() || 'DEMO0001'}</code>
                </div>
              </div>

              {/* Box info consegna */}
              <div className="detail-delivery-box">
                <div className="detail-delivery-box__header">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="2">
                    <rect x="1" y="3" width="15" height="13" rx="1"/>
                    <path d="M16 8h4l3 3v5h-7V8z"/>
                    <circle cx="5.5" cy="18.5" r="2.5"/>
                    <circle cx="18.5" cy="18.5" r="2.5"/>
                  </svg>
                  Consegna a Domicilio
                </div>
                <p>Consegniamo in tutta Europa. Tempi medi: <strong>5–10 giorni lavorativi</strong>.</p>
                <div style={{ display:'flex', gap:'var(--space-2)', flexWrap:'wrap', marginTop:'var(--space-3)' }}>
                  {['🇮🇹','🇩🇪','🇫🇷','🇪🇸','🇵🇹','🇧🇪','🇳🇱','🇦🇹'].map(f => (
                    <span key={f}>{f}</span>
                  ))}
                  <span style={{ fontSize:'var(--text-xs)', color:'var(--color-gray-600)', alignSelf:'center' }}>+10 paesi</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Veicoli simili ── */}
          {similar.length > 0 && (
            <section className="detail-similar">
              <div className="detail-similar__header">
                <h2 className="detail-similar__title">VEICOLI SIMILI</h2>
                <Link to="/catalogo" className="btn btn--ghost btn--sm">
                  Vedi Tutti
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                  </svg>
                </Link>
              </div>
              <div className="detail-similar__grid">
                {similar.filter(v => v._id !== vehicle._id).slice(0, 3).map((v, i) => (
                  <VehicleCard key={v._id} vehicle={v} index={i} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  )
}
