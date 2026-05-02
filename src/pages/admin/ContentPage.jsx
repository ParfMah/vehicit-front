// Page CMS — Gestion du contenu éditorial du site
import React, { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import { motion } from 'framer-motion'
import apiClient from '../../services/apiClient'
import { Spinner } from '../../components/common/UI'
import './AdminPages.css'

const SECTIONS = [
  { key:'homepage', label:'Homepage',    icon:'🏠' },
  { key:'about',    label:'Chi Siamo',   icon:'ℹ️' },
  { key:'contact',  label:'Contatti',    icon:'📞' },
  { key:'footer',   label:'Footer',      icon:'📌' },
  { key:'catalogo', label:'Catalogo',    icon:'🚗' },
]

function ContentEditor({ sectionKey, onSaved }) {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery(
    ['contentSection', sectionKey],
    () => apiClient.get(`/content/${sectionKey}`)
  )
  const [fields, setFields] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data?.data?.contenuto) setFields(data.data.contenuto)
  }, [data])

  const updateMut = useMutation(
    (contenuto) => apiClient.put(`/content/${sectionKey}`, { contenuto }),
    {
      onSuccess: () => {
        toast.success('Contenuto aggiornato')
        qc.invalidateQueries(['contentSection', sectionKey])
        onSaved?.()
      },
    }
  )

  const handleSave = async () => {
    setSaving(true)
    await updateMut.mutateAsync(fields)
    setSaving(false)
  }

  if (isLoading) return <div style={{ display:'flex', justifyContent:'center', padding:'3rem' }}><Spinner /></div>

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'var(--space-5)' }}>
      {Object.entries(fields).map(([key, value]) => (
        <div key={key} className="form-group">
          <label className="form-label">{key}</label>
          {String(value).length > 80 ? (
            <textarea
              className="form-input"
              rows={3}
              value={value || ''}
              onChange={e => setFields(f => ({ ...f, [key]: e.target.value }))}
              style={{ resize:'vertical' }}
            />
          ) : (
            <input
              className="form-input"
              value={value || ''}
              onChange={e => setFields(f => ({ ...f, [key]: e.target.value }))}
            />
          )}
        </div>
      ))}

      <div style={{ display:'flex', justifyContent:'flex-end', paddingTop:'var(--space-4)', borderTop:'1px solid var(--color-border)' }}>
        <button className="btn btn--primary" onClick={handleSave} disabled={saving}>
          {saving ? <><Spinner size={14} color="var(--color-black)" /> Salvataggio…</> : 'Salva Modifiche'}
        </button>
      </div>
    </div>
  )
}

export default function ContentPage() {
  const [activeSection, setActiveSection] = useState('homepage')

  return (
    <>
      <Helmet><title>Contenuto — Hax-ISA Admin</title></Helmet>
      <div className="admin-page">
        <div className="admin-page__header">
          <div>
            <h1 className="admin-page__title">Contenuto</h1>
            <p className="admin-page__sub">Modifica i testi e le sezioni del sito</p>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'220px 1fr', gap:'var(--space-6)', alignItems:'flex-start' }}>
          {/* Menu sezioni */}
          <div style={{ background:'var(--color-dark)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-lg)', overflow:'hidden' }}>
            {SECTIONS.map(s => (
              <button key={s.key}
                onClick={() => setActiveSection(s.key)}
                style={{
                  display:'flex', alignItems:'center', gap:'var(--space-3)',
                  width:'100%', padding:'var(--space-4) var(--space-4)',
                  fontFamily:'var(--font-condensed)', fontSize:'var(--text-sm)',
                  fontWeight:700, letterSpacing:'0.06em', textTransform:'uppercase',
                  cursor:'pointer', transition:'all 0.2s', textAlign:'left',
                  borderBottom:'1px solid var(--color-border)',
                  background: activeSection===s.key ? 'var(--color-gold-muted)' : 'transparent',
                  color: activeSection===s.key ? 'var(--color-gold)' : 'var(--color-gray-400)',
                }}>
                <span>{s.icon}</span>
                {s.label}
              </button>
            ))}
          </div>

          {/* Editor */}
          <motion.div
            key={activeSection}
            initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.25 }}
            style={{ background:'var(--color-dark)', border:'1px solid var(--color-border)', borderRadius:'var(--radius-lg)', padding:'var(--space-6)' }}>
            <h3 style={{ fontFamily:'var(--font-condensed)', fontSize:'var(--text-lg)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--color-cream)', marginBottom:'var(--space-6)', paddingBottom:'var(--space-4)', borderBottom:'1px solid var(--color-border)' }}>
              {SECTIONS.find(s => s.key===activeSection)?.icon} {SECTIONS.find(s => s.key===activeSection)?.label}
            </h3>
            <ContentEditor sectionKey={activeSection} />
          </motion.div>
        </div>
      </div>
    </>
  )
}
