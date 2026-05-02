// Page Chi Siamo — présentation de Hax-ISA en italien
import React from 'react'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { SectionHeader } from '../components/common/UI'

const TEAM = [
  { name: 'Alessandro Ferrari', role: 'CEO & Fondatore',     desc: 'Oltre 15 anni nel settore automotive europeo. Ha fondato Hax-ISA con la visione di democratizzare l\'accesso ai migliori veicoli europei.' },
  { name: 'Marta Conti',        role: 'Responsabile Vendite', desc: 'Specializzata in finanziamenti personalizzati. Guida il team vendite con oltre 10 anni di esperienza nel settore.' },
  { name: 'Thomas Bauer',       role: 'Logistica Europa',     desc: 'Gestisce la rete di consegne in 18 paesi europei. Garanzia di puntualità e sicurezza per ogni spedizione.' },
]

export default function AboutPage() {
  return (
    <>
      <Helmet><title>Chi Siamo — Hax-ISA</title></Helmet>

      {/* Hero */}
      <section style={{ background: 'linear-gradient(160deg, #0D0B07 0%, #0A0A0A 100%)', padding: 'var(--space-24) 0', textAlign: 'center', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p style={{ fontFamily: 'var(--font-condensed)', fontSize: 'var(--text-xs)', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-gold)', marginBottom: 'var(--space-4)' }}>La nostra storia</p>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(3rem, 7vw, 5rem)', color: 'var(--color-cream)', letterSpacing: '0.04em', marginBottom: 'var(--space-5)' }}>CHI SIAMO</h1>
            <p style={{ fontSize: 'var(--text-lg)', color: 'var(--color-gray-400)', maxWidth: 620, margin: '0 auto', lineHeight: 1.7 }}>
              Hax-ISA nasce dalla passione per l'automobile e dall'ambizione di rendere l'acquisto di un veicolo
              un'esperienza semplice, trasparente e accessibile in tutta Europa.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Valori */}
      <section style={{ padding: 'var(--space-24) 0', background: 'var(--color-black)' }}>
        <div className="container">
          <SectionHeader tag="I Nostri Valori" title="PERCHÉ SCEGLIERE HAX-ISA" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-6)' }}>
            {[
              { title: 'Trasparenza Totale', desc: 'Prezzi chiari, nessuna spesa nascosta. Ogni dettaglio del veicolo è documentato e verificabile.' },
              { title: 'Eccellenza Europea', desc: 'Presenti in 18 paesi. Una rete consolidata di partner logistici per consegne rapide e sicure.' },
              { title: 'Finanziamento Su Misura', desc: 'Piani da 12 a 84 mesi. Il nostro team trova la soluzione migliore per ogni budget.' },
            ].map((v, i) => (
              <motion.div key={v.title}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.5 }}
                style={{ background: 'var(--color-dark)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-8)' }}>
                <div style={{ width: 40, height: 2, background: 'var(--color-gold)', marginBottom: 'var(--space-5)' }} />
                <h3 style={{ fontFamily: 'var(--font-condensed)', fontSize: 'var(--text-xl)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-cream)', marginBottom: 'var(--space-3)' }}>{v.title}</h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-gray-400)', lineHeight: 1.7 }}>{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section style={{ padding: 'var(--space-24) 0', background: 'var(--color-black-soft)' }}>
        <div className="container">
          <SectionHeader tag="Il Nostro Team" title="LE PERSONE DIETRO HAX-ISA" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 'var(--space-6)' }}>
            {TEAM.map((m, i) => (
              <motion.div key={m.name}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.5 }}
                style={{ textAlign: 'center', background: 'var(--color-dark)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-8)' }}>
                <div style={{ width: 72, height: 72, background: 'var(--color-gold-muted)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto var(--space-5)', fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', color: 'var(--color-gold)' }}>
                  {m.name[0]}
                </div>
                <h3 style={{ fontFamily: 'var(--font-condensed)', fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--color-cream)', marginBottom: 4 }}>{m.name}</h3>
                <p style={{ fontFamily: 'var(--font-condensed)', fontSize: 'var(--text-xs)', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-gold)', marginBottom: 'var(--space-3)' }}>{m.role}</p>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-gray-400)', lineHeight: 1.7 }}>{m.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: 'var(--space-16) 0', textAlign: 'center', borderTop: '1px solid var(--color-border)' }}>
        <div className="container">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-4xl)', color: 'var(--color-cream)', marginBottom: 'var(--space-5)' }}>PRONTO A INIZIARE?</h2>
          <div style={{ display: 'flex', gap: 'var(--space-4)', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/catalogo" className="btn btn--primary btn--lg">Sfoglia il Catalogo</Link>
            <Link to="/contatti" className="btn btn--outline btn--lg">Contattaci</Link>
          </div>
        </div>
      </section>
    </>
  )
}
