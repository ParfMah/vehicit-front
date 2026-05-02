// Écran de chargement plein écran affiché pendant le lazy loading des pages
import React from 'react'

export default function LoadingScreen() {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: '#0A0A0A',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
    }}>
      {/* Logo animé */}
      <div style={{
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: '3rem',
        color: '#C8A84B',
        letterSpacing: '0.1em',
        marginBottom: '2rem',
        animation: 'pulse 1.5s ease-in-out infinite',
      }}>
        HAX-ISA
      </div>

      {/* Barre de chargement */}
      <div style={{
        width: '200px',
        height: '2px',
        background: '#222',
        borderRadius: '2px',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          background: 'linear-gradient(90deg, transparent, #C8A84B, transparent)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.5s infinite',
        }} />
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  )
}
