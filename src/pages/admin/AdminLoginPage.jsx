// Page de connexion CMS Admin Hax-ISA
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useForm } from 'react-hook-form'
import { useAuth } from '../../context/AuthContext'
import { Spinner } from '../../components/common/UI'

export default function AdminLoginPage() {
  const navigate       = useNavigate()
  const { login, isAdmin } = useAuth()
  const [error, setError]  = useState(null)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState:{ errors } } = useForm()

  // Rediriger si déjà connecté
  useEffect(() => {
    if (isAdmin) navigate('/admin/dashboard', { replace: true })
  }, [isAdmin])

  const onSubmit = async ({ email, password }) => {
    setLoading(true)
    setError(null)
    try {
      await login(email, password)
      navigate('/admin/dashboard', { replace: true })
    } catch (err) {
      setError(err?.response?.data?.message || 'Credenziali non valide')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet><title>Admin Login — Hax-ISA</title></Helmet>

      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #0D0B07 0%, #0A0A0A 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 'var(--space-4)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Fond décoratif */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(200,168,75,0.04) 0%, transparent 70%)',
        }} />
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'linear-gradient(rgba(200,168,75,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(200,168,75,0.03) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }} />

        <motion.div
          style={{
            background: 'var(--color-dark)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-10)',
            width: '100%',
            maxWidth: 400,
            position: 'relative',
          }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Ligne dorée en haut */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 2,
            background: 'linear-gradient(90deg, transparent, var(--color-gold), transparent)',
            borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
          }} />

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
            <div style={{ display:'flex', alignItems:'baseline', justifyContent:'center', gap:6, marginBottom:'var(--space-2)' }}>
              <span style={{ fontFamily:'var(--font-display)', fontSize:'2.2rem', color:'var(--color-gold)', letterSpacing:'0.06em' }}>HAX</span>
              <span style={{ color:'var(--color-gray-600)' }}>—</span>
              <span style={{ fontFamily:'var(--font-display)', fontSize:'2.2rem', color:'var(--color-cream)', letterSpacing:'0.06em' }}>ISA</span>
            </div>
            <p style={{ fontFamily:'var(--font-condensed)', fontSize:'var(--text-xs)', letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--color-gold)', marginBottom:'var(--space-1)' }}>
              CMS Amministratore
            </p>
            <p style={{ fontSize:'var(--text-sm)', color:'var(--color-gray-400)' }}>
              Accedi al pannello di gestione
            </p>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'var(--space-4)' }}>
            <div className="form-group">
              <label className="form-label">Email Amministratore <span className="required">*</span></label>
              <input
                className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                type="email"
                placeholder="admin@hax-isa.it"
                autoComplete="email"
                {...register('email', {
                  required: 'Email obbligatoria',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Email non valida' }
                })}
              />
              {errors.email && <p className="form-error">{errors.email.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Password <span className="required">*</span></label>
              <input
                className={`form-input ${errors.password ? 'form-input--error' : ''}`}
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                {...register('password', { required: 'Password obbligatoria' })}
              />
              {errors.password && <p className="form-error">{errors.password.message}</p>}
            </div>

            {/* Erreur de connexion */}
            {error && (
              <motion.div
                initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
                style={{
                  display:'flex', alignItems:'center', gap:'var(--space-2)',
                  padding:'var(--space-3) var(--space-4)',
                  background:'var(--color-error-bg)',
                  border:'1px solid rgba(192,57,43,0.3)',
                  borderRadius:'var(--radius-sm)',
                  fontSize:'var(--text-sm)',
                  color:'var(--color-error)',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </motion.div>
            )}

            <motion.button
              type="submit"
              className="btn btn--primary btn--lg"
              style={{ width:'100%', justifyContent:'center', marginTop:'var(--space-2)' }}
              disabled={loading}
              whileHover={!loading ? { y:-1 } : {}}
              whileTap={!loading ? { scale:0.98 } : {}}
            >
              {loading
                ? <><Spinner size={16} color="var(--color-black)" /> Accesso in corso…</>
                : <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/>
                      <polyline points="10 17 15 12 10 7"/>
                      <line x1="15" y1="12" x2="3" y2="12"/>
                    </svg>
                    Accedi al CMS
                  </>
              }
            </motion.button>
          </form>

          {/* Footer */}
          <p style={{ textAlign:'center', marginTop:'var(--space-6)', fontSize:'var(--text-xs)', color:'var(--color-gray-600)' }}>
            Area riservata agli amministratori.<br />
            <a href="/" style={{ color:'var(--color-gold)', textDecoration:'none' }}>← Torna al sito pubblico</a>
          </p>
        </motion.div>
      </div>
    </>
  )
}
