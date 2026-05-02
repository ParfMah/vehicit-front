// Composant de pagination réutilisable
import React from 'react'

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  // Génère le tableau de numéros de pages à afficher
  const getPages = () => {
    const pages = []
    const delta = 2

    for (let i = Math.max(1, page - delta); i <= Math.min(totalPages, page + delta); i++) {
      pages.push(i)
    }

    if (pages[0] > 1) {
      if (pages[0] > 2) pages.unshift('...')
      pages.unshift(1)
    }

    if (pages[pages.length - 1] < totalPages) {
      if (pages[pages.length - 1] < totalPages - 1) pages.push('...')
      pages.push(totalPages)
    }

    return pages
  }

  const btnStyle = (active) => ({
    width: 36, height: 36,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: 'var(--radius-sm)',
    fontFamily: 'var(--font-condensed)',
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    cursor: active ? 'default' : 'pointer',
    border: active ? '1px solid var(--color-gold)' : '1px solid var(--color-border)',
    background: active ? 'var(--color-gold-muted)' : 'transparent',
    color: active ? 'var(--color-gold)' : 'var(--color-gray-400)',
    transition: 'all var(--transition-base)',
  })

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 'var(--space-2)',
      marginTop: 'var(--space-10)',
    }}>
      {/* Précédent */}
      <button
        style={btnStyle(false)}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>

      {/* Numéros de pages */}
      {getPages().map((p, i) =>
        p === '...'
          ? <span key={`dot-${i}`} style={{ color: 'var(--color-gray-600)', padding: '0 4px' }}>…</span>
          : <button key={p} style={btnStyle(p === page)} onClick={() => onPageChange(p)}>{p}</button>
      )}

      {/* Suivant */}
      <button
        style={btnStyle(false)}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>
    </div>
  )
}
