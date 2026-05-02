// Page 404 — Not Found
import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'

export default function NotFoundPage() {
  return (
    <>
      <Helmet><title>Pagina non trovata — Hax-ISA</title></Helmet>
      <section style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 'var(--space-16)' }}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(5rem, 20vw, 10rem)', color: 'var(--color-gold)', lineHeight: 1, marginBottom: 'var(--space-4)', opacity: 0.3 }}>404</p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 3rem)', color: 'var(--color-cream)', letterSpacing: '0.04em', marginBottom: 'var(--space-4)' }}>
            PAGINA NON TROVATA
          </h1>
          <p style={{ color: 'var(--color-gray-400)', marginBottom: 'var(--space-8)', fontSize: 'var(--text-lg)' }}>
            La pagina che cerchi non esiste o è stata spostata.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/" className="btn btn--primary btn--lg">Torna alla Home</Link>
            <Link to="/catalogo" className="btn btn--outline btn--lg">Sfoglia Veicoli</Link>
          </div>
        </motion.div>
      </section>
    </>
  )
}
