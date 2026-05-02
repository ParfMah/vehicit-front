// Page CMS — Gestion des commandes
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/creditUtils'
import { Spinner } from '../../components/common/UI'
import Pagination from '../../components/common/Pagination'
import ConfirmModal from '../../components/common/ConfirmModal'
import './AdminPages.css'

const STATI = ['in_attesa','in_lavorazione','approvata','rifiutata','consegnata','annullata']
const STATO_CFG = {
  in_attesa:      { label:'In Attesa',      bg:'var(--color-warning-bg)',  color:'var(--color-warning)'  },
  in_lavorazione: { label:'In Lavorazione', bg:'var(--color-info-bg)',     color:'var(--color-info)'     },
  approvata:      { label:'Approvata',      bg:'var(--color-success-bg)',  color:'var(--color-success)'  },
  rifiutata:      { label:'Rifiutata',      bg:'var(--color-error-bg)',    color:'var(--color-error)'    },
  consegnata:     { label:'Consegnata',     bg:'rgba(39,174,96,0.12)',     color:'#27AE60'               },
  annullata:      { label:'Annullata',      bg:'var(--color-error-bg)',    color:'var(--color-error)'    },
}

function StatusBadge({ stato }) {
  const c = STATO_CFG[stato] || { label: stato, bg:'#333', color:'#888' }
  return (
    <span style={{ padding:'3px 10px', borderRadius:'999px', fontSize:'var(--text-xs)',
      fontFamily:'var(--font-condensed)', fontWeight:700, letterSpacing:'0.06em',
      background:c.bg, color:c.color, border:`1px solid ${c.color}44`, whiteSpace:'nowrap' }}>
      {c.label}
    </span>
  )
}

// ── Modal détail commande ──
function OrderDetailModal({ order, onClose, onStatusChange }) {
  const [newStatus, setNewStatus] = useState(order.stato)
  const [nota, setNota] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (newStatus === order.stato) { onClose(); return }
    setSaving(true)
    await onStatusChange(order._id, newStatus, nota)
    setSaving(false)
    onClose()
  }

  const isCredit = order.tipoPagamento === 'credit'
  const v = order.vehicleId

  return (
    <div className="admin-modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <motion.div className="admin-modal" style={{ maxWidth:720 }}
        initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }}
        exit={{ opacity:0, scale:0.95 }} transition={{ duration:0.25 }}>

        <div className="admin-modal__header">
          <div>
            <h3 className="admin-modal__title">Ordine #{order.numeroOrdine || order._id?.slice(-8).toUpperCase()}</h3>
            <StatusBadge stato={order.stato} />
          </div>
          <button className="admin-modal__close" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="admin-modal__body" style={{ maxHeight:'65vh', overflowY:'auto', display:'flex', flexDirection:'column', gap:'var(--space-5)' }}>
          {/* Véhicule */}
          <div style={{ background:'var(--color-dark-mid)', borderRadius:'var(--radius-md)', padding:'var(--space-4)' }}>
            <p style={{ fontFamily:'var(--font-condensed)', fontSize:'var(--text-xs)', color:'var(--color-gold)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'var(--space-2)' }}>Veicolo</p>
            <p style={{ fontFamily:'var(--font-condensed)', fontSize:'var(--text-lg)', fontWeight:700, color:'var(--color-cream)' }}>
              {v?.marca} {v?.modello} {v?.anno}
            </p>
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:'var(--space-2)' }}>
              <span style={{ fontSize:'var(--text-sm)', color:'var(--color-gray-400)' }}>{v?.carburante} · {v?.cambio}</span>
              <span style={{ fontFamily:'var(--font-display)', fontSize:'var(--text-2xl)', color:'var(--color-gold)' }}>{formatCurrency(order.prezzoVeicolo)}</span>
            </div>
          </div>

          {/* Cliente */}
          <div>
            <p style={{ fontFamily:'var(--font-condensed)', fontSize:'var(--text-xs)', color:'var(--color-gold)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'var(--space-3)' }}>Dati Cliente</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--space-2)' }}>
              {[
                ['Nome',     `${order.cliente?.nome} ${order.cliente?.cognome}`],
                ['Email',    order.cliente?.email],
                ['Telefono', order.cliente?.telefono],
                ['Codice Fiscale', order.cliente?.codiceFiscale || '—'],
                ['Indirizzo', order.cliente?.indirizzo],
                ['Città',    `${order.cliente?.citta} ${order.cliente?.cap}`],
                ['Paese',    order.cliente?.paese],
              ].map(([k,v]) => (
                <div key={k} style={{ padding:'var(--space-2) var(--space-3)', background:'var(--color-dark)', borderRadius:'var(--radius-sm)' }}>
                  <p style={{ fontFamily:'var(--font-condensed)', fontSize:'0.65rem', color:'var(--color-gray-600)', textTransform:'uppercase', letterSpacing:'0.1em' }}>{k}</p>
                  <p style={{ fontSize:'var(--text-sm)', color:'var(--color-cream)', marginTop:2 }}>{v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pagamento */}
          {isCredit && order.creditData && (
            <div>
              <p style={{ fontFamily:'var(--font-condensed)', fontSize:'var(--text-xs)', color:'var(--color-gold)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'var(--space-3)' }}>Finanziamento</p>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'var(--space-2)' }}>
                {[
                  ['Anticipo',    formatCurrency(order.creditData.downPayment)],
                  ['Finanziato',  formatCurrency(order.creditData.financedAmount)],
                  ['Rata / mese', formatCurrency(order.creditData.monthlyPayment)],
                  ['Durata',      `${order.creditData.months} mesi`],
                  ['Tasso',       `${order.creditData.annualRate}%`],
                  ['Totale',      formatCurrency(order.creditData.totalCost)],
                ].map(([k,v]) => (
                  <div key={k} style={{ padding:'var(--space-2) var(--space-3)', background:'var(--color-dark)', borderRadius:'var(--radius-sm)' }}>
                    <p style={{ fontFamily:'var(--font-condensed)', fontSize:'0.65rem', color:'var(--color-gray-600)', textTransform:'uppercase', letterSpacing:'0.1em' }}>{k}</p>
                    <p style={{ fontFamily:'var(--font-condensed)', fontWeight:700, fontSize:'var(--text-sm)', color:'var(--color-cream)', marginTop:2 }}>{v}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cambio stato */}
          <div style={{ borderTop:'1px solid var(--color-border)', paddingTop:'var(--space-4)' }}>
            <p style={{ fontFamily:'var(--font-condensed)', fontSize:'var(--text-xs)', color:'var(--color-gold)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'var(--space-3)' }}>Aggiorna Stato</p>
            <div style={{ display:'flex', gap:'var(--space-3)', flexWrap:'wrap', marginBottom:'var(--space-4)' }}>
              {STATI.map(s => {
                const c = STATO_CFG[s]
                return (
                  <button key={s} onClick={() => setNewStatus(s)}
                    style={{ padding:'var(--space-2) var(--space-4)', borderRadius:'var(--radius-full)',
                      fontFamily:'var(--font-condensed)', fontSize:'var(--text-xs)', fontWeight:700,
                      letterSpacing:'0.06em', cursor:'pointer', transition:'all 0.2s',
                      background: newStatus===s ? c.bg : 'transparent',
                      color: newStatus===s ? c.color : 'var(--color-gray-400)',
                      border: newStatus===s ? `1px solid ${c.color}66` : '1px solid var(--color-border)',
                    }}>
                    {c.label}
                  </button>
                )
              })}
            </div>
            {(newStatus === 'rifiutata' || newStatus === 'annullata') && (
              <div className="form-group">
                <label className="form-label">Motivo (opzionale)</label>
                <input className="form-input" value={nota} onChange={e=>setNota(e.target.value)}
                  placeholder="Motivo del rifiuto o annullamento…" />
              </div>
            )}
          </div>
        </div>

        <div className="admin-modal__footer">
          <button className="btn btn--ghost" onClick={onClose}>Annulla</button>
          <button className="btn btn--primary" onClick={handleSave} disabled={saving}>
            {saving ? <><Spinner size={14} color="var(--color-black)" /> Salvataggio…</> : 'Salva Modifiche'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ════════════════════════════════════════════
export default function OrdersPage() {
  const qc = useQueryClient()
  const [search,   setSearch]   = useState('')
  const [filter,   setFilter]   = useState('')
  const [page,     setPage]     = useState(1)
  const [detail,   setDetail]   = useState(null)
  const [delOrder, setDelOrder] = useState(null)

  const { data, isLoading } = useQuery(
    ['adminOrders', search, filter, page],
    () => apiClient.get('/orders', { params: { q:search||undefined, stato:filter||undefined, page, limit:15 } }),
    { keepPreviousData: true }
  )

  const statusMut = useMutation(
    ({ id, status, nota }) => apiClient.patch(`/orders/${id}/status`, { status, nota }),
    {
      onSuccess: (_, vars) => {
        toast.success(`Stato aggiornato: ${STATO_CFG[vars.status]?.label}`)
        qc.invalidateQueries('adminOrders')
      },
    }
  )

  const deleteMut = useMutation(
    id => apiClient.delete(`/orders/${id}`),
    {
      onSuccess: () => { toast.success('Ordine eliminato'); qc.invalidateQueries('adminOrders') }
    }
  )

  const orders     = data?.data?.data   || []
  const total      = data?.data?.pagination?.total || 0
  const totalPages = data?.data?.pagination?.totalPages || 1

  return (
    <>
      <Helmet><title>Ordini — Hax-ISA Admin</title></Helmet>
      <div className="admin-page">

        <div className="admin-page__header">
          <div>
            <h1 className="admin-page__title">Ordini</h1>
            <p className="admin-page__sub">{total} ordini totali</p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="admin-toolbar">
          <div className="admin-toolbar__search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-gray-600)" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input className="admin-toolbar__search-input" placeholder="Cerca cliente, email, numero ordine…"
              value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
          </div>
          <select className="admin-toolbar__filter" value={filter} onChange={e => { setFilter(e.target.value); setPage(1) }}>
            <option value="">Tutti gli stati</option>
            {STATI.map(s => <option key={s} value={s}>{STATO_CFG[s].label}</option>)}
          </select>
        </div>

        {/* Tabella */}
        <div className="admin-table-wrap">
          {isLoading ? (
            <div style={{ display:'flex', justifyContent:'center', padding:'3rem' }}><Spinner size={28} /></div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>N° Ordine</th><th>Cliente</th><th>Veicolo</th>
                  <th>Pagamento</th><th>Importo</th><th>Data</th>
                  <th>Stato</th><th>Azioni</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id} style={{ cursor:'pointer' }} onClick={() => setDetail(o)}>
                    <td className="td-mono">#{o.numeroOrdine?.slice(-6) || o._id?.slice(-6).toUpperCase()}</td>
                    <td>
                      <p style={{ fontWeight:600 }}>{o.cliente?.nome} {o.cliente?.cognome}</p>
                      <p className="td-muted">{o.cliente?.email}</p>
                    </td>
                    <td>
                      <p>{o.vehicleId?.marca} {o.vehicleId?.modello}</p>
                      <p className="td-muted">{o.vehicleId?.anno}</p>
                    </td>
                    <td>
                      <span style={{ padding:'2px 8px', borderRadius:'999px', fontSize:'var(--text-xs)',
                        fontFamily:'var(--font-condensed)', fontWeight:700,
                        background: o.tipoPagamento==='credit' ? 'rgba(36,113,163,0.15)' : 'var(--color-gold-muted)',
                        color: o.tipoPagamento==='credit' ? '#5DADE2' : 'var(--color-gold)',
                      }}>
                        {o.tipoPagamento === 'credit' ? 'Credito' : 'Contanti'}
                      </span>
                    </td>
                    <td className="td-gold">{formatCurrency(o.prezzoVeicolo)}</td>
                    <td className="td-muted">{new Date(o.createdAt).toLocaleDateString('it-IT')}</td>
                    <td onClick={e => e.stopPropagation()}><StatusBadge stato={o.stato} /></td>
                    <td onClick={e => e.stopPropagation()}>
                      <div className="td-actions">
                        <button className="tbl-btn" onClick={() => setDetail(o)} title="Dettagli">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                          </svg>
                        </button>
                        <button className="tbl-btn tbl-btn--danger" onClick={() => setDelOrder(o)} title="Elimina">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14H6L5 6"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={8} style={{ textAlign:'center', padding:'2rem', color:'var(--color-gray-600)' }}>
                    Nessun ordine trovato
                  </td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <AnimatePresence>
        {detail && (
          <OrderDetailModal
            order={detail}
            onClose={() => setDetail(null)}
            onStatusChange={(id, status, nota) => statusMut.mutateAsync({ id, status, nota })}
          />
        )}
      </AnimatePresence>

      <ConfirmModal
        open={Boolean(delOrder)}
        title="Elimina Ordine"
        message={`Eliminare l'ordine #${delOrder?.numeroOrdine || delOrder?._id?.slice(-6).toUpperCase()}? Operazione irreversibile.`}
        onConfirm={() => { deleteMut.mutate(delOrder._id); setDelOrder(null) }}
        onCancel={() => setDelOrder(null)}
      />
    </>
  )
}
