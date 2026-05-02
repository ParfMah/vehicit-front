// Layout principal — wrappé autour de toutes les pages publiques
import React, { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

export default function MainLayout() {
  const { pathname } = useLocation()

  // Scroll vers le haut à chaque changement de page
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <>
      {/* Barre de navigation fixe */}
      <Navbar />

      {/* Contenu de la page — padding-top pour compenser la navbar fixe */}
      <main style={{ paddingTop: 'var(--navbar-height)' }}>
        <Outlet />
      </main>

      {/* Pied de page */}
      <Footer />
    </>
  )
}
