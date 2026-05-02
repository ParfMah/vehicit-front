// Layout CMS Admin — sidebar + contenu principal
import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import './AdminLayout.css'

const NAV_ITEMS = [
  {
    to: '/admin/dashboard', label: 'Dashboard',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
  },
  {
    to: '/admin/veicoli', label: 'Veicoli',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
  },
  {
    to: '/admin/ordini', label: 'Ordini',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>,
  },
  {
    to: '/admin/utenti', label: 'Utenti',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
  },
  {
    to: '/admin/contenuto', label: 'Contenuto',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate          = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/admin/login') }

  const sidebar = (
    <aside className="admin-sidebar">
      {/* Logo */}
      <div className="admin-sidebar__logo">
        <span className="admin-sidebar__logo-hax">HAX</span>
        <span className="admin-sidebar__logo-sep">—</span>
        <span className="admin-sidebar__logo-isa">ISA</span>
        <span className="admin-sidebar__logo-tag">CMS Admin</span>
      </div>

      {/* Navigation */}
      <nav className="admin-sidebar__nav">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `admin-nav-item ${isActive ? 'admin-nav-item--active' : ''}`
            }
            onClick={() => setSidebarOpen(false)}
          >
            <span className="admin-nav-item__icon">{item.icon}</span>
            <span className="admin-nav-item__label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Lien vers le site public */}
      <div className="admin-sidebar__footer">
        <a href="/" target="_blank" rel="noreferrer" className="admin-sidebar__site-link">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
            <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
          Vai al Sito
        </a>

        {/* Profil + déconnexion */}
        <div className="admin-sidebar__profile">
          <div className="admin-sidebar__avatar">
            {user?.nome?.[0]}{user?.cognome?.[0]}
          </div>
          <div className="admin-sidebar__profile-info">
            <p className="admin-sidebar__profile-name">{user?.nome} {user?.cognome}</p>
            <p className="admin-sidebar__profile-role">{user?.ruolo}</p>
          </div>
          <button className="admin-sidebar__logout" onClick={handleLogout} title="Disconnetti">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </div>
    </aside>
  )

  return (
    <div className="admin-layout">
      {/* Sidebar desktop */}
      {sidebar}

      {/* Sidebar mobile (drawer) */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div className="admin-sidebar__backdrop"
              initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div className="admin-sidebar admin-sidebar--mobile"
              initial={{ x:'-100%' }} animate={{ x:0 }} exit={{ x:'-100%' }}
              transition={{ type:'tween', duration:0.28 }}>
              {sidebar}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Zone principale */}
      <div className="admin-main">
        {/* Top bar mobile */}
        <div className="admin-topbar">
          <button className="admin-topbar__burger" onClick={() => setSidebarOpen(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <span className="admin-topbar__title">HAX-ISA Admin</span>
          <div className="admin-topbar__avatar">{user?.nome?.[0]}{user?.cognome?.[0]}</div>
        </div>

        {/* Contenu de la page */}
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
