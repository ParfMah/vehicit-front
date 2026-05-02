// Composants UI réutilisables — Button
import React from 'react'
import { motion } from 'framer-motion'

/**
 * Bouton principal avec variantes et états de chargement
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon = null,
  iconRight = null,
  onClick,
  type = 'button',
  fullWidth = false,
  className = '',
  ...props
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size === 'lg' ? 'btn--lg' : size === 'sm' ? 'btn--sm' : '',
    fullWidth ? 'btn--full' : '',
    className,
  ].filter(Boolean).join(' ')

  return (
    <motion.button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={!disabled && !loading ? { y: -1 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      {...props}
    >
      {loading ? (
        <Spinner size={16} color="currentColor" />
      ) : icon ? (
        icon
      ) : null}
      {children}
      {iconRight && !loading ? iconRight : null}
    </motion.button>
  )
}

/**
 * Spinner de chargement
 */
export function Spinner({ size = 20, color = 'var(--color-gold)' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      style={{ animation: 'spin 0.8s linear infinite', flexShrink: 0 }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <path d="M12 2a10 10 0 1 0 10 10" />
    </svg>
  )
}

/**
 * Badge coloré (neuf/occasion/état)
 */
export function Badge({ children, variant = 'gold' }) {
  return (
    <span className={`badge badge--${variant}`}>
      {children}
    </span>
  )
}

/**
 * En-tête de section centré avec ligne or
 */
export function SectionHeader({ tag, title, subtitle, align = 'center' }) {
  return (
    <div
      className="section-header"
      style={{ textAlign: align, ...(align !== 'center' ? { marginLeft: 0 } : {}) }}
    >
      {tag && (
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: 'var(--space-4)',
        }}>
          <span style={{
            fontFamily: 'var(--font-condensed)',
            fontSize: 'var(--text-xs)',
            fontWeight: 700,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'var(--color-gold)',
          }}>{tag}</span>
        </div>
      )}
      <h2 style={{
        fontFamily: 'var(--font-display)',
        fontSize: 'clamp(2rem, 5vw, var(--text-5xl))',
        color: 'var(--color-cream)',
        letterSpacing: '0.04em',
        lineHeight: 1,
      }}>{title}</h2>
      {subtitle && (
        <p style={{
          fontSize: 'var(--text-lg)',
          color: 'var(--color-gray-400)',
          marginTop: 'var(--space-4)',
          maxWidth: 560,
          marginLeft: align === 'center' ? 'auto' : 0,
          marginRight: align === 'center' ? 'auto' : 0,
          lineHeight: 1.6,
        }}>{subtitle}</p>
      )}
      <div className="gold-line" style={{
        marginTop: 'var(--space-5)',
        ...(align === 'center' ? { marginLeft: 'auto', marginRight: 'auto' } : {}),
      }} />
    </div>
  )
}

/**
 * Carte de statistique (utilisée dans le dashboard et homepage)
 */
export function StatCard({ icon, value, label, trend }) {
  return (
    <div style={{
      background: 'var(--color-dark)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-lg)',
      padding: 'var(--space-6)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{
          width: 44, height: 44,
          background: 'var(--color-gold-muted)',
          borderRadius: 'var(--radius-md)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--color-gold)',
        }}>
          {icon}
        </div>
        {trend !== undefined && (
          <span style={{
            fontSize: 'var(--text-xs)',
            fontFamily: 'var(--font-condensed)',
            fontWeight: 600,
            color: trend >= 0 ? 'var(--color-success)' : 'var(--color-error)',
          }}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div style={{ marginTop: 'var(--space-4)' }}>
        <p style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-3xl)',
          color: 'var(--color-cream)',
          lineHeight: 1,
        }}>{value}</p>
        <p style={{
          fontFamily: 'var(--font-condensed)',
          fontSize: 'var(--text-sm)',
          color: 'var(--color-gray-400)',
          marginTop: 'var(--space-1)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
        }}>{label}</p>
      </div>
    </div>
  )
}

/**
 * Empty state affiché quand une liste est vide
 */
export function EmptyState({ icon, title, description, action }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--space-16)',
      textAlign: 'center',
    }}>
      <div style={{
        width: 64, height: 64,
        background: 'var(--color-gold-muted)',
        borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--color-gold)',
        marginBottom: 'var(--space-5)',
      }}>
        {icon}
      </div>
      <h3 style={{
        fontFamily: 'var(--font-condensed)',
        fontSize: 'var(--text-xl)',
        fontWeight: 600,
        color: 'var(--color-cream)',
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
      }}>{title}</h3>
      {description && (
        <p style={{
          fontSize: 'var(--text-sm)',
          color: 'var(--color-gray-400)',
          marginTop: 'var(--space-2)',
          maxWidth: 360,
        }}>{description}</p>
      )}
      {action && (
        <div style={{ marginTop: 'var(--space-6)' }}>
          {action}
        </div>
      )}
    </div>
  )
}
