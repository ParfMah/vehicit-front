// Page CMS — Gestion des utilisateurs
import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import apiClient from '../../services/apiClient'
import { Spinner } from '../../components/common/UI'
import ConfirmModal from '../../components/common/ConfirmModal'
import Pagination from '../../components/common/Pagination'
import './AdminPages.css'

function UserModal({ user, onClose }) {
  const qc = useQueryClient()
  const isEdit = Boolean(user?._id)
  const { register, handleSubmit, formState:{ errors } } = useForm({ defaultValues: user || { ruolo:'cliente', attivo:true } })
  const [saving, setSaving] = useState(false)

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      if (isEdit) {
        await apiClient.put(`/users/${user._id}`, data)
        toast.success('Utente aggiornato')
      } else {
        await apiClient.post('/users', data)
        toast.success('Utente creato')
      }
      qc.invalidateQueries('adminUsers')
      onClose()
    } catch(e) { toast.error(e?.response?.data?.message || 'Errore') }
    finally { setSaving(false) }
  }

  return (
    <div className="admin-modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <motion.div className="admin-modal"
        initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }}
        exit={{ opacity:0, scale:0.95 }} transition={{ duration:0.25 }}>
        <div className="admin-modal__header">
          <h3 className="admin-modal__title">{isEdit ? 'Modifica Utente' : 'Nuovo Utente'}</h3>
          <button className="admin-modal__close" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="admin-modal__body" style={{ display:'flex', flexDirection:'column', gap:'var(--space-4)' }}>
            <div className="admin-form-grid">
              <div className="form-group">
                <label className="form-label">Nome <span className="required">*</span></label>
                <input className="form-input" {...register('nome', { required:'Obbligatorio' })} />
                {errors.nome && <p className="form-error">{errors.nome.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Cognome <span className="required">*</span></label>
                <input className="form-input" {...register('cognome', { required:'Obbligatorio' })} />
                {errors.cognome && <p className="form-error">{errors.cognome.message}</p>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email <span className="required">*</span></label>
              <input className="form-input" type="email" {...register('email', { required:'Obbligatorio' })} />
              {errors.email && <p className="form-error">{errors.email.message}</p>}
            </div>
            {!isEdit && (
              <div className="form-group">
                <label className="form-label">Password <span className="required">*</span></label>
                <input className="form-input" type="password"
                  {...register('password', { required:'Obbligatorio', minLength:{ value:8, message:'Min 8 caratteri' } })} />
                {errors.password && <p className="form-error">{errors.password.message}</p>}
              </div>
            )}
            <div className="admin-form-grid">
              <div className="form-group">
                <label className="form-label">Ruolo</label>
                <select className="form-input" {...register('ruolo')}>
                  <option value="cliente">Cliente</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Telefono</label>
                <input className="form-input" {...register('telefono')} />
              </div>
            </div>
            <label style={{ display:'flex', alignItems:'center', gap:'var(--space-2)', cursor:'pointer', fontSize:'var(--text-sm)', color:'var(--color-cream)' }}>
              <input type="checkbox" {...register('attivo')} style={{ accentColor:'var(--color-gold)', width:16, height:16 }} />
              Account Attivo
            </label>
          </div>
          <div className="admin-modal__footer">
            <button type="button" className="btn btn--ghost" onClick={onClose}>Annulla</button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? <><Spinner size={14} color="var(--color-black)" /> Salvataggio…</> : isEdit ? 'Aggiorna' : 'Crea Utente'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default function UsersPage() {
  const qc = useQueryClient()
  const [search, setSearch]  = useState('')
  const [filter, setFilter]  = useState('')
  const [page,   setPage]    = useState(1)
  const [modal,  setModal]   = useState(null)
  const [delU,   setDelU]    = useState(null)

  const { data, isLoading } = useQuery(
    ['adminUsers', search, filter, page],
    () => apiClient.get('/users', { params: { q:search||undefined, ruolo:filter||undefined, page, limit:15 } }),
    { keepPreviousData: true }
  )

  const toggleMut = useMutation(id => apiClient.patch(`/users/${id}/toggle`), {
    onSuccess: (r) => { toast.success(r.data?.message || 'Stato aggiornato'); qc.invalidateQueries('adminUsers') }
  })
  const deleteMut = useMutation(id => apiClient.delete(`/users/${id}`), {
    onSuccess: () => { toast.success('Utente eliminato'); qc.invalidateQueries('adminUsers') }
  })

  const users      = data?.data?.data   || []
  const total      = data?.data?.pagination?.total || 0
  const totalPages = data?.data?.pagination?.totalPages || 1

  const RUOLO_CFG = {
    admin:   { label:'Admin',   color:'var(--color-error)',   bg:'var(--color-error-bg)' },
    manager: { label:'Manager', color:'#5DADE2',              bg:'rgba(36,113,163,0.12)' },
    cliente: { label:'Cliente', color:'var(--color-gray-400)',bg:'var(--color-dark-mid)' },
  }

  return (
    <>
      <Helmet><title>Utenti — Hax-ISA Admin</title></Helmet>
      <div className="admin-page">
        <div className="admin-page__header">
          <div>
            <h1 className="admin-page__title">Utenti</h1>
            <p className="admin-page__sub">{total} utenti registrati</p>
          </div>
          <div className="admin-page__actions">
            <button className="btn btn--primary" onClick={() => setModal('new')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Nuovo Utente
            </button>
          </div>
        </div>

        <div className="admin-toolbar">
          <div className="admin-toolbar__search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-gray-600)" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input className="admin-toolbar__search-input" placeholder="Cerca nome, email…"
              value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
          </div>
          <select className="admin-toolbar__filter" value={filter} onChange={e => { setFilter(e.target.value); setPage(1) }}>
            <option value="">Tutti i ruoli</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="cliente">Cliente</option>
          </select>
        </div>

        <div className="admin-table-wrap">
          {isLoading ? (
            <div style={{ display:'flex', justifyContent:'center', padding:'3rem' }}><Spinner size={28} /></div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr><th>Utente</th><th>Email</th><th>Ruolo</th><th>Stato</th><th>Ultimo Accesso</th><th>Azioni</th></tr>
              </thead>
              <tbody>
                {users.map(u => {
                  const rc = RUOLO_CFG[u.ruolo] || {}
                  return (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:'var(--space-3)' }}>
                          <div style={{ width:34, height:34, background:'var(--color-gold-muted)', border:'1px solid var(--color-gold-dark)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--font-condensed)', fontSize:'var(--text-xs)', fontWeight:800, color:'var(--color-gold)', flexShrink:0 }}>
                            {u.nome?.[0]}{u.cognome?.[0]}
                          </div>
                          <div>
                            <p style={{ fontFamily:'var(--font-condensed)', fontWeight:700, color:'var(--color-cream)' }}>{u.nome} {u.cognome}</p>
                            {u.telefono && <p className="td-muted">{u.telefono}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="td-muted">{u.email}</td>
                      <td>
                        <span style={{ padding:'2px 10px', borderRadius:'999px', fontSize:'var(--text-xs)', fontFamily:'var(--font-condensed)', fontWeight:700, background:rc.bg, color:rc.color }}>
                          {rc.label || u.ruolo}
                        </span>
                      </td>
                      <td>
                        <span style={{ padding:'2px 8px', borderRadius:'999px', fontSize:'var(--text-xs)', fontFamily:'var(--font-condensed)', fontWeight:700, background: u.attivo?'var(--color-success-bg)':'var(--color-error-bg)', color: u.attivo?'var(--color-success)':'var(--color-error)' }}>
                          {u.attivo ? 'Attivo' : 'Disabilitato'}
                        </span>
                      </td>
                      <td className="td-muted">{u.ultimoAccesso ? new Date(u.ultimoAccesso).toLocaleDateString('it-IT') : '—'}</td>
                      <td>
                        <div className="td-actions">
                          <button className="tbl-btn" onClick={() => setModal(u)} title="Modifica">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                          </button>
                          <button className="tbl-btn" onClick={() => toggleMut.mutate(u._id)} title={u.attivo ? 'Disabilita' : 'Attiva'}
                            style={ !u.attivo ? { color:'var(--color-success)', borderColor:'var(--color-success-bg)' } : {} }>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              {u.attivo
                                ? <><path d="M18.36 6.64A9 9 0 015.64 19.36"/><path d="M6.34 6.34A9 9 0 0119 12c0 .65-.07 1.28-.2 1.9"/><line x1="1" y1="1" x2="23" y2="23"/></>
                                : <><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></>
                              }
                            </svg>
                          </button>
                          <button className="tbl-btn tbl-btn--danger" onClick={() => setDelU(u)} title="Elimina">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {users.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign:'center', padding:'2rem', color:'var(--color-gray-600)' }}>Nessun utente trovato</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <AnimatePresence>
        {modal && <UserModal user={modal === 'new' ? null : modal} onClose={() => setModal(null)} />}
      </AnimatePresence>

      <ConfirmModal
        open={Boolean(delU)}
        title="Elimina Utente"
        message={`Eliminare l'utente "${delU?.nome} ${delU?.cognome}"? Operazione irreversibile.`}
        onConfirm={() => { deleteMut.mutate(delU._id); setDelU(null) }}
        onCancel={() => setDelU(null)}
      />
    </>
  )
}
