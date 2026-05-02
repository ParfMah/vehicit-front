// Page CMS — Gestion des véhicules (liste + formulaire modal)
import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { Helmet } from 'react-helmet-async'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import apiClient from '../../services/apiClient'
import { formatCurrency, formatMileage } from '../../utils/creditUtils'
import { Spinner } from '../../components/common/UI'
import ConfirmModal from '../../components/common/ConfirmModal'
import Pagination from '../../components/common/Pagination'
import './AdminPages.css'

const CARBURANTI = ['Benzina','Diesel','Ibrido','Elettrico','GPL','Metano','Mild Hybrid','Plug-in Hybrid']
const CAMBI      = ['Manuale','Automatico','Sequenziale','CVT']
const TRAZIONI   = ['Anteriore','Posteriore','Integrale','4x4','4WD','AWD']

// ── Formulaire modal véhicule ──
function VehicleModal({ vehicle, onClose }) {
  const qc = useQueryClient()
  const isEdit = Boolean(vehicle?._id)
  const { register, handleSubmit, formState:{ errors }, watch } = useForm({
    defaultValues: vehicle || { tipo:'nuovo', disponibile:true }
  })
  const tipo = watch('tipo')
  const [saving, setSaving] = useState(false)
  const [equipInput, setEquipInput] = useState(vehicle?.equipaggiamenti?.join('\n') || '')

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      const fd = new FormData()
      // Ajouter tous les champs textuels
      Object.entries(data).forEach(([k,v]) => {
        if (v !== undefined && v !== null && v !== '') fd.append(k, v)
      })
      // Equipaggiamenti : array depuis textarea
      fd.delete('equipaggiamenti')
      const equips = equipInput.split('\n').map(e=>e.trim()).filter(Boolean)
      fd.append('equipaggiamenti', JSON.stringify(equips))

      if (isEdit) {
        await apiClient.put(`/vehicles/${vehicle._id}`, fd, { headers:{'Content-Type':'multipart/form-data'} })
        toast.success('Veicolo aggiornato')
      } else {
        await apiClient.post('/vehicles', fd, { headers:{'Content-Type':'multipart/form-data'} })
        toast.success('Veicolo creato')
      }
      qc.invalidateQueries('adminVehicles')
      onClose()
    } catch(e) {
      toast.error(e?.response?.data?.message || 'Errore durante il salvataggio')
    } finally { setSaving(false) }
  }

  return (
    <div className="admin-modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <motion.div className="admin-modal"
        initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }}
        exit={{ opacity:0, scale:0.95 }} transition={{ duration:0.25 }}>

        <div className="admin-modal__header">
          <h3 className="admin-modal__title">{isEdit ? 'Modifica Veicolo' : 'Nuovo Veicolo'}</h3>
          <button className="admin-modal__close" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="admin-modal__body" style={{ display:'flex', flexDirection:'column', gap:'var(--space-4)', maxHeight:'70vh', overflowY:'auto' }}>

            {/* Tipo */}
            <div className="form-group">
              <label className="form-label">Tipo <span className="required">*</span></label>
              <div style={{ display:'flex', gap:'var(--space-3)' }}>
                {['nuovo','usato'].map(t => (
                  <label key={t} style={{ display:'flex', alignItems:'center', gap:'var(--space-2)', cursor:'pointer' }}>
                    <input type="radio" value={t} {...register('tipo')} style={{ accentColor:'var(--color-gold)' }} />
                    <span style={{ fontFamily:'var(--font-condensed)', textTransform:'uppercase', fontSize:'var(--text-sm)', color:'var(--color-cream)' }}>
                      {t === 'nuovo' ? '🆕 Nuovo' : '🔄 Usato'}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Marca + Modello */}
            <div className="admin-form-grid">
              <div className="form-group">
                <label className="form-label">Marca <span className="required">*</span></label>
                <input className={`form-input ${errors.marca?'form-input--error':''}`}
                  placeholder="BMW" {...register('marca',{required:'Obbligatorio'})} />
                {errors.marca && <p className="form-error">{errors.marca.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Modello <span className="required">*</span></label>
                <input className={`form-input ${errors.modello?'form-input--error':''}`}
                  placeholder="Serie 3" {...register('modello',{required:'Obbligatorio'})} />
                {errors.modello && <p className="form-error">{errors.modello.message}</p>}
              </div>
            </div>

            {/* Anno + Prezzo */}
            <div className="admin-form-grid">
              <div className="form-group">
                <label className="form-label">Anno <span className="required">*</span></label>
                <input className={`form-input ${errors.anno?'form-input--error':''}`}
                  type="number" placeholder="2023"
                  {...register('anno',{required:'Obbligatorio', min:{value:1900,message:'Anno non valido'}})} />
                {errors.anno && <p className="form-error">{errors.anno.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Prezzo (€) <span className="required">*</span></label>
                <input className={`form-input ${errors.prezzo?'form-input--error':''}`}
                  type="number" step="100" placeholder="35000"
                  {...register('prezzo',{required:'Obbligatorio', min:{value:0,message:'Non valido'}})} />
                {errors.prezzo && <p className="form-error">{errors.prezzo.message}</p>}
              </div>
            </div>

            {/* Chilometri (solo usato) */}
            {tipo === 'usato' && (
              <div className="form-group">
                <label className="form-label">Chilometri</label>
                <input className="form-input" type="number" placeholder="25000" {...register('chilometri')} />
              </div>
            )}

            {/* Caratteristiche tecniche */}
            <div className="admin-form-grid-3">
              <div className="form-group">
                <label className="form-label">Carburante</label>
                <select className="form-input" {...register('carburante')}>
                  <option value="">—</option>
                  {CARBURANTI.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Cambio</label>
                <select className="form-input" {...register('cambio')}>
                  <option value="">—</option>
                  {CAMBI.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Trazione</label>
                <select className="form-input" {...register('trazione')}>
                  <option value="">—</option>
                  {TRAZIONI.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="admin-form-grid-3">
              <div className="form-group">
                <label className="form-label">Potenza (CV)</label>
                <input className="form-input" type="number" placeholder="150" {...register('potenza')} />
              </div>
              <div className="form-group">
                <label className="form-label">Colore</label>
                <input className="form-input" placeholder="Grigio Metallizzato" {...register('colore')} />
              </div>
              <div className="form-group">
                <label className="form-label">Posti</label>
                <input className="form-input" type="number" min={2} max={9} placeholder="5" {...register('posti')} />
              </div>
            </div>

            {/* Consumi */}
            <div className="admin-form-grid">
              <div className="form-group">
                <label className="form-label">Consumo</label>
                <input className="form-input" placeholder="7.2 l/100km" {...register('consumo')} />
              </div>
              <div className="form-group">
                <label className="form-label">Emissioni</label>
                <input className="form-input" placeholder="Euro 6d" {...register('emissioni')} />
              </div>
            </div>

            {/* Equipaggiamenti */}
            <div className="form-group">
              <label className="form-label">Equipaggiamenti (uno per riga)</label>
              <textarea className="form-input" rows={5} value={equipInput}
                onChange={e => setEquipInput(e.target.value)}
                placeholder={"Navigatore\nCerchi in lega 18\"\nTelecamera posteriore"}
                style={{ resize:'vertical', fontFamily:'monospace', fontSize:'var(--text-sm)' }} />
            </div>

            {/* Descrizione */}
            <div className="form-group">
              <label className="form-label">Descrizione</label>
              <textarea className="form-input" rows={3} {...register('descrizione')}
                placeholder="Note del venditore…" style={{ resize:'vertical' }} />
            </div>

            {/* Flags */}
            <div style={{ display:'flex', gap:'var(--space-6)' }}>
              <label style={{ display:'flex', alignItems:'center', gap:'var(--space-2)', cursor:'pointer', fontSize:'var(--text-sm)', color:'var(--color-cream)' }}>
                <input type="checkbox" {...register('disponibile')} style={{ accentColor:'var(--color-gold)', width:16, height:16 }} />
                Disponibile
              </label>
              <label style={{ display:'flex', alignItems:'center', gap:'var(--space-2)', cursor:'pointer', fontSize:'var(--text-sm)', color:'var(--color-cream)' }}>
                <input type="checkbox" {...register('inEvidenza')} style={{ accentColor:'var(--color-gold)', width:16, height:16 }} />
                In Evidenza
              </label>
            </div>
          </div>

          <div className="admin-modal__footer">
            <button type="button" className="btn btn--ghost" onClick={onClose}>Annulla</button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? <><Spinner size={14} color="var(--color-black)" /> Salvataggio…</> : isEdit ? 'Aggiorna Veicolo' : 'Crea Veicolo'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

// ════════════════════════════════════════════
export default function VehiclesPage() {
  const qc = useQueryClient()
  const [search,  setSearch]  = useState('')
  const [filter,  setFilter]  = useState('')
  const [page,    setPage]    = useState(1)
  const [modal,   setModal]   = useState(null)  // null | 'new' | vehicle obj
  const [delVeh,  setDelVeh]  = useState(null)

  const { data, isLoading } = useQuery(
    ['adminVehicles', search, filter, page],
    () => apiClient.get('/vehicles', { params:{ q:search||undefined, tipo:filter||undefined, page, limit:15, disponibile:'all' } }),
    { keepPreviousData:true }
  )

  const deleteMut = useMutation(id => apiClient.delete(`/vehicles/${id}`), {
    onSuccess: () => { toast.success('Veicolo eliminato'); qc.invalidateQueries('adminVehicles') },
  })
  const featMut = useMutation(id => apiClient.patch(`/vehicles/${id}/toggle-featured`), {
    onSuccess: () => qc.invalidateQueries('adminVehicles'),
  })

  const vehicles   = data?.data?.data   || []
  const total      = data?.data?.pagination?.total || 0
  const totalPages = data?.data?.pagination?.totalPages || 1

  return (
    <>
      <Helmet><title>Veicoli — Hax-ISA Admin</title></Helmet>
      <div className="admin-page">

        <div className="admin-page__header">
          <div>
            <h1 className="admin-page__title">Veicoli</h1>
            <p className="admin-page__sub">{total} veicoli nel catalogo</p>
          </div>
          <div className="admin-page__actions">
            <button className="btn btn--primary" onClick={() => setModal('new')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Nuovo Veicolo
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="admin-toolbar">
          <div className="admin-toolbar__search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-gray-600)" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input className="admin-toolbar__search-input" placeholder="Cerca marca, modello…"
              value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
          </div>
          <select className="admin-toolbar__filter" value={filter} onChange={e => { setFilter(e.target.value); setPage(1) }}>
            <option value="">Tutti i tipi</option>
            <option value="nuovo">Nuovi</option>
            <option value="usato">Usati</option>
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
                  <th>Veicolo</th>
                  <th>Tipo</th>
                  <th>Prezzo</th>
                  <th>Km</th>
                  <th>Stato</th>
                  <th>Evidenza</th>
                  <th>Azioni</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map(v => (
                  <tr key={v._id}>
                    <td>
                      <div>
                        <p style={{ fontFamily:'var(--font-condensed)', fontWeight:700, color:'var(--color-cream)' }}>
                          {v.marca} {v.modello}
                        </p>
                        <p className="td-muted">{v.anno} · {v.carburante || '—'} · {v.cambio || '—'}</p>
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge--${v.tipo === 'nuovo' ? 'new' : 'used'}`}>
                        {v.tipo === 'nuovo' ? 'Nuovo' : 'Usato'}
                      </span>
                    </td>
                    <td className="td-gold">{formatCurrency(v.prezzo)}</td>
                    <td className="td-muted">{v.tipo === 'usato' ? formatMileage(v.chilometri) : '—'}</td>
                    <td>
                      <span style={{
                        padding:'2px 8px', borderRadius:'999px',
                        fontSize:'var(--text-xs)', fontFamily:'var(--font-condensed)', fontWeight:700,
                        background: v.disponibile ? 'var(--color-success-bg)' : 'var(--color-error-bg)',
                        color: v.disponibile ? 'var(--color-success)' : 'var(--color-error)',
                      }}>
                        {v.disponibile ? 'Disponibile' : 'Non Disp.'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="tbl-btn"
                        style={ v.inEvidenza ? { color:'var(--color-gold)', borderColor:'var(--color-gold-dark)', background:'var(--color-gold-muted)' } : {} }
                        onClick={() => featMut.mutate(v._id)}
                        title={v.inEvidenza ? 'Rimuovi da evidenza' : 'Metti in evidenza'}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill={v.inEvidenza?'currentColor':'none'} stroke="currentColor" strokeWidth="2">
                          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
                        </svg>
                      </button>
                    </td>
                    <td>
                      <div className="td-actions">
                        <button className="tbl-btn" onClick={() => setModal(v)} title="Modifica">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                          </svg>
                        </button>
                        <button className="tbl-btn tbl-btn--danger" onClick={() => setDelVeh(v)} title="Elimina">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14H6L5 6"/>
                            <path d="M10 11v6M14 11v6"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {vehicles.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign:'center', padding:'2rem', color:'var(--color-gray-600)' }}>
                    Nessun veicolo trovato
                  </td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Modal véhicule */}
      <AnimatePresence>
        {modal && (
          <VehicleModal vehicle={modal === 'new' ? null : modal} onClose={() => setModal(null)} />
        )}
      </AnimatePresence>

      {/* Confirm delete */}
      <ConfirmModal
        open={Boolean(delVeh)}
        title="Elimina Veicolo"
        message={`Sei sicuro di voler eliminare "${delVeh?.marca} ${delVeh?.modello}"? L'operazione è irreversibile.`}
        onConfirm={() => { deleteMut.mutate(delVeh._id); setDelVeh(null) }}
        onCancel={() => setDelVeh(null)}
      />
    </>
  )
}
