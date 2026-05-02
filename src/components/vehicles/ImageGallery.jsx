// Galerie d'images du véhicule — miniatures + vue principale + zoom plein écran
import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ImageWithFallback from '../common/ImageWithFallback'
import './ImageGallery.css'

export default function ImageGallery({ images = [], alt = '' }) {
  const [activeIdx,  setActiveIdx]  = useState(0)
  const [lightboxOpen, setLightbox] = useState(false)

  // Fallback si aucune image fournie
  const imgs = images.length > 0 ? images : [null, null, null]

  const prev = useCallback(() =>
    setActiveIdx(i => (i - 1 + imgs.length) % imgs.length), [imgs.length])

  const next = useCallback(() =>
    setActiveIdx(i => (i + 1) % imgs.length), [imgs.length])

  // Navigation clavier dans la lightbox
  const handleKey = useCallback((e) => {
    if (e.key === 'ArrowLeft')  prev()
    if (e.key === 'ArrowRight') next()
    if (e.key === 'Escape')     setLightbox(false)
  }, [prev, next])

  return (
    <>
      <div className="gallery">
        {/* Image principale */}
        <div className="gallery__main" onClick={() => setLightbox(true)} title="Clicca per ingrandire">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIdx}
              className="gallery__main-img"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <ImageWithFallback
                src={imgs[activeIdx]}
                alt={`${alt} — foto ${activeIdx + 1}`}
                style={{ height: '100%' }}
              />
            </motion.div>
          </AnimatePresence>

          {/* Overlay zoom */}
          <div className="gallery__zoom-hint">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              <line x1="11" y1="8" x2="11" y2="14"/>
              <line x1="8" y1="11" x2="14" y2="11"/>
            </svg>
            Ingrandisci
          </div>

          {/* Compteur */}
          <div className="gallery__counter">
            {activeIdx + 1} / {imgs.length}
          </div>

          {/* Flèches navigation (si > 1 image) */}
          {imgs.length > 1 && (
            <>
              <button className="gallery__nav gallery__nav--prev"
                onClick={e => { e.stopPropagation(); prev() }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="15 18 9 12 15 6"/>
                </svg>
              </button>
              <button className="gallery__nav gallery__nav--next"
                onClick={e => { e.stopPropagation(); next() }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </button>
            </>
          )}
        </div>

        {/* Miniatures */}
        {imgs.length > 1 && (
          <div className="gallery__thumbs">
            {imgs.map((img, i) => (
              <button
                key={i}
                className={`gallery__thumb ${i === activeIdx ? 'gallery__thumb--active' : ''}`}
                onClick={() => setActiveIdx(i)}
              >
                <ImageWithFallback
                  src={img}
                  alt={`${alt} miniatura ${i + 1}`}
                  style={{ height: '100%' }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Lightbox plein écran ── */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            className="gallery__lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(false)}
            onKeyDown={handleKey}
            tabIndex={-1}
            style={{ outline: 'none' }}
          >
            <motion.div
              className="gallery__lightbox-img"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={e => e.stopPropagation()}
            >
              <ImageWithFallback src={imgs[activeIdx]} alt={alt} style={{ height: '100%' }} />
            </motion.div>

            {/* Fermer */}
            <button className="gallery__lightbox-close" onClick={() => setLightbox(false)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>

            {/* Navigation lightbox */}
            {imgs.length > 1 && (
              <>
                <button className="gallery__nav gallery__nav--prev gallery__nav--lb"
                  onClick={e => { e.stopPropagation(); prev() }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="15 18 9 12 15 6"/>
                  </svg>
                </button>
                <button className="gallery__nav gallery__nav--next gallery__nav--lb"
                  onClick={e => { e.stopPropagation(); next() }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </button>
              </>
            )}

            {/* Miniatures lightbox */}
            <div className="gallery__lightbox-thumbs">
              {imgs.map((img, i) => (
                <button
                  key={i}
                  className={`gallery__lightbox-thumb ${i === activeIdx ? 'active' : ''}`}
                  onClick={e => { e.stopPropagation(); setActiveIdx(i) }}
                >
                  <ImageWithFallback src={img} alt="" style={{ height: '100%' }} />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
