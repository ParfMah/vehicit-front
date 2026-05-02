// Composant image avec gestion d'erreur et skeleton loader
import React, { useState } from 'react'

const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 280'%3E%3Crect width='400' height='280' fill='%231A1A1A'/%3E%3Cpath d='M160 140 L200 100 L240 140 M180 140 L180 160 L220 160 L220 140' stroke='%23333' stroke-width='2' fill='none'/%3E%3Ccircle cx='175' cy='165' r='8' fill='%23333'/%3E%3Ccircle cx='225' cy='165' r='8' fill='%23333'/%3E%3C/svg%3E"

export default function ImageWithFallback({
  src,
  alt,
  style = {},
  className = '',
  ...props
}) {
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(false)

  const imgSrc = error || !src ? PLACEHOLDER : src

  return (
    <div style={{ position: 'relative', overflow: 'hidden', ...style }} className={className}>
      {/* Skeleton affiché pendant le chargement */}
      {loading && !error && (
        <div
          className="skeleton"
          style={{ position: 'absolute', inset: 0 }}
        />
      )}
      <img
        src={imgSrc}
        alt={alt}
        onLoad={() => setLoading(false)}
        onError={() => { setError(true); setLoading(false) }}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: loading ? 0 : 1,
          transition: 'opacity 0.3s ease',
        }}
        {...props}
      />
    </div>
  )
}
