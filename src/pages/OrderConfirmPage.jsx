// Page de confirmation de commande — succès avec récapitulatif et prochaines étapes
import React, { useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { useOrder } from '../hooks/useOrders'
import { formatCurrency } from '../utils/creditUtils'
import './OrderConfirmPage.css'

// Animation confetti simple en CSS
function ConfettiPiece({ delay, x, color }) {
  return (
    <motion.div
      style={{
        position: 'fixed',
        top: -10,
        left: `${x}%`,
        width: 8,
        height: 8,
        borderRadius: '2px',
        background: color,
        zIndex: 0,
        pointerEvents: 'none',
      }}
      initial={{ y: -10, opacity: 1, rotate: 0 }}
      animate={{
        y: window.innerHeight + 20,
        opacity: [1, 1, 0],
        rotate: 360 * (Math.random() > 0.5 ? 1 : -1),
        x: (Math.random() - 0.5) * 200,
      }}
      transition={{
        duration: 3 + Math.random() * 2,
        delay,
        ease: 'easeIn',
      }}
    />
  )
}

const CONFETTI_COLORS = ['#C8A84B','#E2C97E','#F5F0E8','#9A7A30','#FFFFFF']

const NEXT_STEPS = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <polyline points="22,6 12,13 2,6"/>
      </svg>
    ),
    step:  '01',
    title: 'Email di Conferma',
    desc:  'Riceverai una email con tutti i dettagli dell\'ordine entro pochi minuti.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.92z"/>
      </svg>
    ),
    step:  '02',
    title: 'Contatto del Consulente',
    desc:  'Un nostro consulente ti contatterà entro 24 ore lavorative per confermare i dettagli.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
    step:  '03',
    title: 'Verifica Documentazione',
    desc:  'Prepareremo tutta la documentazione necessaria. Per il finanziamento, seguirà l\'istruttoria creditizia.',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="1" y="3" width="15" height="13" rx="1"/>
        <path d="M16 8h4l3 3v5h-7V8z"/>
        <circle cx="5.5" cy="18.5" r="2.5"/>
        <circle cx="18.5" cy="18.5" r="2.5"/>
      </svg>
    ),
    step:  '04',
    title: 'Consegna a Domicilio',
    desc:  'Una volta completate le procedure, il veicolo verrà consegnato al tuo indirizzo. Tempi medi: 5–10 giorni lavorativi.',
  },
]

export default function OrderConfirmPage() {
  const { orderId } = useParams()
  const { data }    = useOrder(orderId)
  const order       = data?.order

  // Génération des confettis
  const confetti = useRef(
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      delay: i * 0.08,
      x: Math.random() * 100,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    }))
  )

  return (
    <>
      <Helmet>
        <title>Ordine Confermato — Hax-ISA</title>
      </Helmet>

      {/* Confettis */}
      {confetti.current.map(c => (
        <ConfettiPiece key={c.id} delay={c.delay} x={c.x} color={c.color} />
      ))}

      <div className="confirm-page">
        <div className="container">

          {/* ── Hero succès ── */}
          <motion.div
            className="confirm-hero"
            initial={{ opacity:0, scale:0.9 }}
            animate={{ opacity:1, scale:1 }}
            transition={{ duration:0.6, type:'spring', damping:20 }}
          >
            {/* Icône succès animée */}
            <motion.div
              className="confirm-hero__icon"
              initial={{ scale:0 }}
              animate={{ scale:1 }}
              transition={{ duration:0.5, delay:0.2, type:'spring', damping:12 }}
            >
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-black)" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </motion.div>

            <motion.div
              initial={{ opacity:0, y:16 }}
              animate={{ opacity:1, y:0 }}
              transition={{ duration:0.5, delay:0.4 }}
            >
              <p className="confirm-hero__tag">Richiesta Inviata con Successo</p>
              <h1 className="confirm-hero__title">ORDINE CONFERMATO!</h1>
              <p className="confirm-hero__sub">
                La tua richiesta d'acquisto è stata ricevuta. Il nostro team la elaborerà al più presto.
              </p>
            </motion.div>

            {/* Numéro de commande */}
            <motion.div
              className="confirm-hero__order-num"
              initial={{ opacity:0 }}
              animate={{ opacity:1 }}
              transition={{ delay:0.6 }}
            >
              <span>Numero Ordine</span>
              <strong>#{orderId?.slice(-10)?.toUpperCase() || 'HAX2024001'}</strong>
            </motion.div>
          </motion.div>

          {/* ── Détails de la commande (si disponible via API) ── */}
          {order && (
            <motion.div
              className="confirm-order-detail"
              initial={{ opacity:0, y:20 }}
              animate={{ opacity:1, y:0 }}
              transition={{ duration:0.5, delay:0.5 }}
            >
              <h2 className="confirm-section-title">RIEPILOGO ORDINE</h2>
              <div className="confirm-detail-grid">
                <div className="confirm-detail-card">
                  <p className="confirm-detail-card__label">Veicolo</p>
                  <p className="confirm-detail-card__value">
                    {order.vehicleId?.marca} {order.vehicleId?.modello}
                  </p>
                </div>
                <div className="confirm-detail-card">
                  <p className="confirm-detail-card__label">Tipo Pagamento</p>
                  <p className="confirm-detail-card__value">
                    {order.tipoPagamento === 'credit' ? 'Finanziamento a Rate' : 'Acquisto in Contanti'}
                  </p>
                </div>
                {order.tipoPagamento === 'credit' && order.creditData && (
                  <div className="confirm-detail-card">
                    <p className="confirm-detail-card__label">Rata Mensile</p>
                    <p className="confirm-detail-card__value" style={{ color:'var(--color-gold)' }}>
                      {formatCurrency(order.creditData.monthlyPayment)}/mese
                    </p>
                  </div>
                )}
                <div className="confirm-detail-card">
                  <p className="confirm-detail-card__label">Prezzo Veicolo</p>
                  <p className="confirm-detail-card__value">
                    {formatCurrency(order.prezzoVeicolo)}
                  </p>
                </div>
                <div className="confirm-detail-card">
                  <p className="confirm-detail-card__label">Stato</p>
                  <p className="confirm-detail-card__value">
                    <span className="confirm-status-badge">In Attesa di Elaborazione</span>
                  </p>
                </div>
                <div className="confirm-detail-card">
                  <p className="confirm-detail-card__label">Cliente</p>
                  <p className="confirm-detail-card__value">
                    {order.cliente?.nome} {order.cliente?.cognome}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Prochaines étapes ── */}
          <motion.div
            className="confirm-next-steps"
            initial={{ opacity:0, y:24 }}
            animate={{ opacity:1, y:0 }}
            transition={{ duration:0.5, delay:0.7 }}
          >
            <h2 className="confirm-section-title">COSA SUCCEDE ORA?</h2>
            <div className="confirm-steps-grid">
              {NEXT_STEPS.map((s, i) => (
                <motion.div
                  key={s.step}
                  className="confirm-step-card"
                  initial={{ opacity:0, y:16 }}
                  animate={{ opacity:1, y:0 }}
                  transition={{ duration:0.4, delay:0.8 + i * 0.1 }}
                >
                  <div className="confirm-step-card__num">{s.step}</div>
                  <div className="confirm-step-card__icon">{s.icon}</div>
                  <h3 className="confirm-step-card__title">{s.title}</h3>
                  <p className="confirm-step-card__desc">{s.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* ── Info contact ── */}
          <motion.div
            className="confirm-contact-box"
            initial={{ opacity:0 }}
            animate={{ opacity:1 }}
            transition={{ delay:1.2 }}
          >
            <div className="confirm-contact-box__content">
              <div>
                <p className="confirm-contact-box__title">Hai Bisogno di Supporto?</p>
                <p className="confirm-contact-box__sub">
                  Il nostro team è disponibile per rispondere a qualsiasi domanda sul tuo ordine.
                </p>
              </div>
              <div className="confirm-contact-box__actions">
                <a href="tel:+390000000000" className="btn btn--primary">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.92z"/>
                  </svg>
                  Chiama Ora
                </a>
                <a href="mailto:info@hax-isa.it" className="btn btn--outline">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  Scrivi via Email
                </a>
              </div>
            </div>
          </motion.div>

          {/* ── CTA retour catalogue ── */}
          <motion.div
            className="confirm-back-cta"
            initial={{ opacity:0 }}
            animate={{ opacity:1 }}
            transition={{ delay:1.4 }}
          >
            <p>Nel frattempo, puoi continuare a esplorare il nostro catalogo.</p>
            <Link to="/catalogo" className="btn btn--ghost btn--lg">
              Torna al Catalogo
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </Link>
          </motion.div>
        </div>
      </div>
    </>
  )
}
