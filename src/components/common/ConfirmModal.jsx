// Modal de confirmation réutilisable (suppression, validation, etc.)
import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Conferma',
  cancelLabel  = 'Annulla',
  onConfirm,
  onCancel,
  variant = 'danger',  // 'danger' | 'warning' | 'info'
}) {
  if (!open) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 'var(--z-modal)',
          padding: 'var(--space-4)',
        }}
        onClick={(e) => e.target === e.currentTarget && onCancel()}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          style={{
            background: 'var(--color-dark)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-8)',
            maxWidth: 420,
            width: '100%',
          }}
        >
          <h3 style={{
            fontFamily: 'var(--font-condensed)',
            fontSize: 'var(--text-xl)',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: variant === 'danger' ? 'var(--color-error)' : 'var(--color-cream)',
            marginBottom: 'var(--space-3)',
          }}>{title}</h3>

          <p style={{
            fontSize: 'var(--text-base)',
            color: 'var(--color-gray-400)',
            lineHeight: 1.6,
            marginBottom: 'var(--space-8)',
          }}>{message}</p>

          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
            <button className="btn btn--ghost btn--sm" onClick={onCancel}>
              {cancelLabel}
            </button>
            <button
              className={`btn btn--sm ${variant === 'danger' ? 'btn--danger' : 'btn--primary'}`}
              onClick={onConfirm}
            >
              {confirmLabel}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
