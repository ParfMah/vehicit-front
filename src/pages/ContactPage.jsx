// Page Contatti — formulaire de contact et informations
import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'

export default function ContactPage() {
  const [form, setForm] = useState({ nome: '', email: '', telefono: '', messaggio: '' })
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    // Simulation d'envoi (à connecter au backend en Partie 11)
    await new Promise(r => setTimeout(r, 1200))
    toast.success('Messaggio inviato! Ti risponderemo entro 24 ore.')
    setForm({ nome: '', email: '', telefono: '', messaggio: '' })
    setSending(false)
  }

  const contactInfo = [
    { icon: '📞', label: 'Telefono', value: '+39 000 000 0000', href: 'tel:+390000000000' },
    { icon: '✉️', label: 'Email',    value: 'info@hax-isa.it',  href: 'mailto:info@hax-isa.it' },
    { icon: '📍', label: 'Indirizzo', value: 'Via Roma 1, 20100 Milano, Italia', href: null },
    { icon: '🕐', label: 'Orari',    value: 'Lun–Ven: 9:00–18:30 · Sab: 9:00–13:00', href: null },
  ]

  return (
    <>
      <Helmet><title>Contatti — Hax-ISA</title></Helmet>

      {/* Hero */}
      <section style={{ background: 'linear-gradient(160deg, #0D0B07 0%, #0A0A0A 100%)', padding: 'var(--space-20) 0', textAlign: 'center', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p style={{ fontFamily: 'var(--font-condensed)', fontSize: 'var(--text-xs)', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-gold)', marginBottom: 'var(--space-3)' }}>Siamo qui per te</p>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(3rem, 7vw, 5rem)', color: 'var(--color-cream)', letterSpacing: '0.04em', marginBottom: 'var(--space-4)' }}>CONTATTACI</h1>
            <p style={{ fontSize: 'var(--text-lg)', color: 'var(--color-gray-400)', maxWidth: 500, margin: '0 auto' }}>
              Hai domande su un veicolo o hai bisogno di supporto? Il nostro team ti risponde entro 24 ore.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Grid contatti + form */}
      <section style={{ padding: 'var(--space-20) 0', background: 'var(--color-black)' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 'var(--space-12)', alignItems: 'start' }}>

          {/* Informazioni */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <h2 style={{ fontFamily: 'var(--font-condensed)', fontSize: 'var(--text-2xl)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-cream)', marginBottom: 'var(--space-8)' }}>
              INFORMAZIONI DI CONTATTO
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', marginBottom: 'var(--space-10)' }}>
              {contactInfo.map(info => (
                <div key={info.label} style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '1.25rem', marginTop: 2 }}>{info.icon}</span>
                  <div>
                    <p style={{ fontFamily: 'var(--font-condensed)', fontSize: 'var(--text-xs)', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-gold)', marginBottom: 4 }}>{info.label}</p>
                    {info.href
                      ? <a href={info.href} style={{ fontSize: 'var(--text-base)', color: 'var(--color-cream)', textDecoration: 'none', transition: 'color 0.2s' }}
                           onMouseEnter={e => e.target.style.color='var(--color-gold)'}
                           onMouseLeave={e => e.target.style.color='var(--color-cream)'}
                        >{info.value}</a>
                      : <p style={{ fontSize: 'var(--text-base)', color: 'var(--color-cream)' }}>{info.value}</p>
                    }
                  </div>
                </div>
              ))}
            </div>

            {/* Paesi di consegna */}
            <div style={{ background: 'var(--color-dark)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)' }}>
              <p style={{ fontFamily: 'var(--font-condensed)', fontSize: 'var(--text-xs)', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-gold)', marginBottom: 'var(--space-3)' }}>
                Consegniamo in tutta Europa
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                {['🇮🇹','🇩🇪','🇫🇷','🇪🇸','🇵🇹','🇧🇪','🇳🇱','🇦🇹','🇨🇭','🇵🇱','🇸🇪','🇩🇰'].map(f => (
                  <span key={f} style={{ fontSize: '1.4rem' }}>{f}</span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Formulaire */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            style={{ background: 'var(--color-dark)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-8)' }}>
            <h2 style={{ fontFamily: 'var(--font-condensed)', fontSize: 'var(--text-xl)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-cream)', marginBottom: 'var(--space-6)' }}>
              INVIA UN MESSAGGIO
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                <div className="form-group">
                  <label className="form-label">Nome <span className="required">*</span></label>
                  <input className="form-input" value={form.nome} onChange={e => setForm(p => ({...p, nome: e.target.value}))} required placeholder="Il tuo nome" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email <span className="required">*</span></label>
                  <input className="form-input" type="email" value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} required placeholder="email@esempio.it" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Telefono</label>
                <input className="form-input" value={form.telefono} onChange={e => setForm(p => ({...p, telefono: e.target.value}))} placeholder="+39 000 000 0000" />
              </div>
              <div className="form-group">
                <label className="form-label">Messaggio <span className="required">*</span></label>
                <textarea className="form-input" rows={5} value={form.messaggio} onChange={e => setForm(p => ({...p, messaggio: e.target.value}))} required placeholder="Scrivi il tuo messaggio…"
                  style={{ resize: 'vertical', minHeight: 120 }} />
              </div>
              <button type="submit" className="btn btn--primary" disabled={sending}>
                {sending ? 'Invio in corso…' : 'Invia Messaggio'}
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </>
  )
}
