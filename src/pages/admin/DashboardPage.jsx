// Dashboard CMS Admin — statistiques et vue d'ensemble
import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useQuery } from 'react-query'
import { Helmet } from 'react-helmet-async'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/creditUtils'
import { Spinner } from '../../components/common/UI'
import './AdminPages.css'

const STATUS_COLORS = {
  in_attesa:     { bg:'var(--color-warning-bg)',  color:'var(--color-warning)',  label:'In Attesa'     },
  in_lavorazione:{ bg:'var(--color-info-bg)',     color:'var(--color-info)',     label:'In Lavorazione'},
  approvata:     { bg:'var(--color-success-bg)',  color:'var(--color-success)',  label:'Approvata'     },
  rifiutata:     { bg:'var(--color-error-bg)',    color:'var(--color-error)',    label:'Rifiutata'     },
  consegnata:    { bg:'var(--color-success-bg)',  color:'var(--color-success)',  label:'Consegnata'    },
  annullata:     { bg:'var(--color-error-bg)',    color:'var(--color-error)',    label:'Annullata'     },
}

function StatCard({ icon, label, value, sub, color = 'var(--color-gold)', delay = 0 }) {
  return (
    <motion.div className="dash-stat-card"
      initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
      transition={{ duration:0.4, delay }}>
      <div className="dash-stat-card__icon" style={{ background:`${color}18`, color }}>
        {icon}
      </div>
      <div>
        <p className="dash-stat-card__value">{value ?? <Spinner size={20}/>}</p>
        <p className="dash-stat-card__label">{label}</p>
        {sub && <p className="dash-stat-card__sub">{sub}</p>}
      </div>
    </motion.div>
  )
}

function StatusBadge({ stato }) {
  const cfg = STATUS_COLORS[stato] || { bg:'#333', color:'#888', label: stato }
  return (
    <span style={{
      padding:'2px 10px', borderRadius:'999px',
      fontSize:'var(--text-xs)', fontFamily:'var(--font-condensed)',
      fontWeight:700, letterSpacing:'0.06em',
      background: cfg.bg, color: cfg.color,
      border:`1px solid ${cfg.color}44`,
    }}>
      {cfg.label}
    </span>
  )
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery('dashboardStats',
    () => apiClient.get('/content/dashboard/stats'),
    { refetchInterval: 30000 }
  )
  const { data: vStats } = useQuery('vehicleStats',
    () => apiClient.get('/vehicles/stats')
  )
  const { data: oStats } = useQuery('orderStats',
    () => apiClient.get('/orders/stats')
  )

  const stats    = data?.data
  const vstats   = vStats?.data
  const ostats   = oStats?.data

  // Calcul totaux véhicules
  const totVeicoli = vstats?.totale ?? '—'
  const totOrdini  = ostats?.totale ?? '—'
  const ordPending = ostats?.byStato?.find(s => s._id === 'in_attesa')?.count ?? 0
  const ricaviMese = oStats?.data?.revenueData?.slice(-1)[0]?.ricavi

  return (
    <>
      <Helmet><title>Dashboard — Hax-ISA Admin</title></Helmet>

      <div className="admin-page">
        {/* Header */}
        <div className="admin-page__header">
          <div>
            <h1 className="admin-page__title">Dashboard</h1>
            <p className="admin-page__sub">Panoramica generale di Hax-ISA</p>
          </div>
          <span className="admin-page__date">
            {new Date().toLocaleDateString('it-IT', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
          </span>
        </div>

        {/* Stat cards */}
        <div className="dash-stats-grid">
          <StatCard delay={0}   icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>} label="Veicoli Disponibili" value={totVeicoli} sub={`${vstats?.nuovo ?? 0} nuovi · ${vstats?.usato ?? 0} usati`} />
          <StatCard delay={0.07} icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>} label="Totale Ordini" value={totOrdini} sub={`${ordPending} in attesa`} color="#5DADE2" />
          <StatCard delay={0.14} icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>} label="Utenti Attivi" value={stats?.users ?? '—'} color="#27AE60" />
          <StatCard delay={0.21} icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>} label="Ricavi (Questo Mese)" value={ricaviMese ? formatCurrency(ricaviMese) : '—'} color="var(--color-gold)" />
        </div>

        {/* Grille principale */}
        <div className="dash-main-grid">

          {/* Ordini recenti */}
          <motion.div className="dash-card" initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}>
            <div className="dash-card__header">
              <h3 className="dash-card__title">Ordini Recenti</h3>
              <Link to="/admin/ordini" className="dash-card__link">Vedi tutti →</Link>
            </div>
            {isLoading ? (
              <div style={{ display:'flex', justifyContent:'center', padding:'2rem' }}><Spinner /></div>
            ) : (
              <div className="dash-table">
                <div className="dash-table__head">
                  <span>Ordine</span><span>Cliente</span><span>Veicolo</span><span>Importo</span><span>Stato</span>
                </div>
                {(stats?.ordiniRecenti || []).map(o => (
                  <Link key={o._id} to="/admin/ordini" className="dash-table__row">
                    <span className="dash-table__mono">#{o.numeroOrdine?.slice(-6) || o._id?.slice(-6).toUpperCase()}</span>
                    <span>{o.cliente?.nome} {o.cliente?.cognome}</span>
                    <span className="dash-table__muted">{o.vehicleId?.marca} {o.vehicleId?.modello}</span>
                    <span className="dash-table__gold">{formatCurrency(o.prezzoVeicolo)}</span>
                    <StatusBadge stato={o.stato} />
                  </Link>
                ))}
                {!stats?.ordiniRecenti?.length && (
                  <p style={{ padding:'1.5rem', textAlign:'center', color:'var(--color-gray-600)', fontSize:'var(--text-sm)' }}>
                    Nessun ordine recente
                  </p>
                )}
              </div>
            )}
          </motion.div>

          {/* Riepilogo stato + marche */}
          <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-5)' }}>

            {/* Stato ordini */}
            <motion.div className="dash-card" initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.35 }}>
              <div className="dash-card__header">
                <h3 className="dash-card__title">Stato Ordini</h3>
                <Link to="/admin/ordini" className="dash-card__link">Gestisci →</Link>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-2)' }}>
                {(ostats?.byStato || []).map(s => {
                  const cfg   = STATUS_COLORS[s._id] || {}
                  const total = ostats?.totale || 1
                  return (
                    <div key={s._id} style={{ display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
                      <span style={{ fontFamily:'var(--font-condensed)', fontSize:'var(--text-xs)', color:'var(--color-gray-400)', width:110, textTransform:'uppercase', letterSpacing:'0.06em' }}>
                        {cfg.label || s._id}
                      </span>
                      <div style={{ flex:1, height:6, background:'var(--color-dark-light)', borderRadius:3, overflow:'hidden' }}>
                        <motion.div
                          style={{ height:'100%', background: cfg.color || 'var(--color-gold)', borderRadius:3 }}
                          initial={{ width:0 }}
                          animate={{ width:`${Math.round(s.count / total * 100)}%` }}
                          transition={{ duration:0.8, delay:0.4 }}
                        />
                      </div>
                      <span style={{ fontFamily:'var(--font-display)', fontSize:'var(--text-lg)', color:'var(--color-cream)', minWidth:24, textAlign:'right' }}>
                        {s.count}
                      </span>
                    </div>
                  )
                })}
                {!ostats?.byStato?.length && <p style={{ color:'var(--color-gray-600)', fontSize:'var(--text-sm)', textAlign:'center', padding:'1rem' }}>Nessun dato</p>}
              </div>
            </motion.div>

            {/* Top marche */}
            <motion.div className="dash-card" initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}>
              <div className="dash-card__header">
                <h3 className="dash-card__title">Top Marchi</h3>
                <Link to="/admin/veicoli" className="dash-card__link">Catalogo →</Link>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-2)' }}>
                {(vstats?.byMarca || []).slice(0, 6).map((m, i) => (
                  <div key={m._id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'var(--space-2) 0', borderBottom:'1px solid var(--color-border)' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
                      <span style={{ fontFamily:'var(--font-display)', color:'var(--color-gold)', opacity:0.4, fontSize:'var(--text-lg)', minWidth:20 }}>{i+1}</span>
                      <span style={{ fontFamily:'var(--font-condensed)', fontWeight:700, color:'var(--color-cream)', textTransform:'uppercase', letterSpacing:'0.06em' }}>{m._id}</span>
                    </div>
                    <span style={{ fontFamily:'var(--font-condensed)', fontWeight:700, color:'var(--color-gold)', background:'var(--color-gold-muted)', padding:'2px 8px', borderRadius:'999px', fontSize:'var(--text-xs)' }}>
                      {m.count} veicoli
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Quick links */}
        <motion.div className="dash-quick-links" initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.5 }}>
          {[
            { to:'/admin/veicoli', icon:'🚗', label:'Aggiungi Veicolo',     sub:'Inserisci nuovo veicolo nel catalogo'    },
            { to:'/admin/ordini',  icon:'📋', label:'Gestisci Ordini',      sub:'Visualizza e aggiorna le richieste'      },
            { to:'/admin/utenti',  icon:'👥', label:'Gestisci Utenti',      sub:'Amministra gli account del sistema'      },
            { to:'/admin/contenuto',icon:'✏️',label:'Modifica Contenuto',   sub:'Aggiorna testi e sezioni del sito'       },
          ].map(q => (
            <Link key={q.to} to={q.to} className="dash-quick-link">
              <span className="dash-quick-link__icon">{q.icon}</span>
              <div>
                <p className="dash-quick-link__label">{q.label}</p>
                <p className="dash-quick-link__sub">{q.sub}</p>
              </div>
            </Link>
          ))}
        </motion.div>
      </div>
    </>
  )
}
