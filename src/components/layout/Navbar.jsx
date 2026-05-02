// Navbar principale — sticky, responsive, avec menu mobile animé
import React, { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import './Navbar.css'

const NAV_LINKS = [
  { to: '/',          label: 'Home',       exact: true },
  { to: '/catalogo',  label: 'Catalogo' },
  { to: '/chi-siamo', label: 'Chi Siamo' },
  { to: '/contatti',  label: 'Contatti' },
]

export default function Navbar() {
  const [scrolled,    setScrolled]    = useState(false)
  const [menuOpen,    setMenuOpen]    = useState(false)
  const [activeDropdown, setActiveDropdown] = useState(null)
  const location = useLocation()
  const menuRef  = useRef(null)

  // Détection du scroll pour changer l'apparence de la navbar
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Fermer le menu mobile à chaque changement de route
  useEffect(() => {
    setMenuOpen(false)
    setActiveDropdown(null)
  }, [location])

  // Fermer le menu si clic extérieur
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Bloquer le scroll du body quand menu mobile ouvert
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  return (
    <>
      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`} ref={menuRef}>
        <div className="navbar__inner container">

          {/* ── Logo ── */}
          <Link to="/" className="navbar__logo">
            <span className="navbar__logo-hax">HAX</span>
            <span className="navbar__logo-separator">—</span>
            <span className="navbar__logo-isa">ISA</span>
            <span className="navbar__logo-tag">International Sale of Automobiles</span>
          </Link>

          {/* ── Liens desktop ── */}
          <nav className="navbar__links" aria-label="Navigazione principale">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.exact}
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                }
              >
                {link.label}
                <span className="navbar__link-underline" />
              </NavLink>
            ))}
          </nav>

          {/* ── Actions desktop ── */}
          <div className="navbar__actions">
            <Link to="/catalogo" className="btn btn--primary btn--sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              Cerca Veicolo
            </Link>
          </div>

          {/* ── Burger menu mobile ── */}
          <button
            className={`navbar__burger ${menuOpen ? 'navbar__burger--open' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Apri menu"
            aria-expanded={menuOpen}
          >
            <span /><span /><span />
          </button>
        </div>
      </header>

      {/* ── Menu mobile (overlay) ── */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="navbar__backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
            />

            {/* Panneau mobile */}
            <motion.div
              className="navbar__mobile"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Header mobile */}
              <div className="navbar__mobile-header">
                <span className="navbar__logo-hax" style={{ fontSize: '1.5rem', fontFamily: 'Bebas Neue' }}>
                  HAX<span style={{ color: 'var(--color-gray-600)', margin: '0 6px' }}>—</span>ISA
                </span>
                <button
                  className="navbar__mobile-close"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Chiudi menu"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>

              {/* Navigation mobile */}
              <nav className="navbar__mobile-nav">
                {NAV_LINKS.map((link, i) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.3 }}
                  >
                    <NavLink
                      to={link.to}
                      end={link.exact}
                      className={({ isActive }) =>
                        `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
                      }
                    >
                      {link.label}
                    </NavLink>
                  </motion.div>
                ))}
              </nav>

              {/* CTA mobile */}
              <div className="navbar__mobile-cta">
                <Link to="/catalogo" className="btn btn--primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Cerca Veicolo
                </Link>
                <a href="tel:+390000000000" className="btn btn--ghost" style={{ width: '100%', justifyContent: 'center' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/>
                  </svg>
                  Chiamaci
                </a>
              </div>

              {/* Info contact rapide */}
              <div className="navbar__mobile-info">
                <p>Lun – Ven: 9:00 – 18:30</p>
                <p>Sab: 9:00 – 13:00</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
