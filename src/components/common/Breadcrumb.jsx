// Fil d'Ariane — navigation contextuelle
import React from 'react'
import { Link } from 'react-router-dom'

export default function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" style={{ marginBottom: 'var(--space-6)' }}>
      <ol style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
        flexWrap: 'wrap',
        listStyle: 'none',
      }}>
        {items.map((item, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            {i > 0 && (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--color-gray-600)" strokeWidth="2">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            )}
            {item.to && i < items.length - 1 ? (
              <Link
                to={item.to}
                style={{
                  fontFamily: 'var(--font-condensed)',
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-gray-400)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  textDecoration: 'none',
                  transition: 'color var(--transition-base)',
                }}
                onMouseEnter={e => e.target.style.color = 'var(--color-gold)'}
                onMouseLeave={e => e.target.style.color = 'var(--color-gray-400)'}
              >
                {item.label}
              </Link>
            ) : (
              <span style={{
                fontFamily: 'var(--font-condensed)',
                fontSize: 'var(--text-sm)',
                color: 'var(--color-gold)',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
