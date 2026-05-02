// Footer Hax-ISA — liens, contacts, mentions légales
import React from 'react'
import { Link } from 'react-router-dom'
import './Footer.css'

const FOOTER_LINKS = {
  'Veicoli': [
    { to: '/catalogo?tipo=nuovo', label: 'Auto Nuove' },
    { to: '/catalogo?tipo=usato', label: 'Auto Usate' },
    { to: '/catalogo?marca=',     label: 'Tutte le Marche' },
    { to: '/catalogo',            label: 'Offerte Speciali' },
  ],
  'Servizi': [
    { to: '/catalogo',    label: 'Finanziamento' },
    { to: '/contatti',    label: 'Consegna a Domicilio' },
    { to: '/chi-siamo',   label: 'Garanzia Veicoli' },
    { to: '/contatti',    label: 'Assistenza Post-Vendita' },
  ],
  'Azienda': [
    { to: '/chi-siamo',  label: 'Chi Siamo' },
    { to: '/contatti',   label: 'Contatti' },
    { to: '/chi-siamo',  label: 'Lavora con Noi' },
    { to: '/chi-siamo',  label: 'Partner Europei' },
  ],
}

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer__top container">

        {/* ── Colonne marque ── */}
        <div className="footer__brand">
          <div className="footer__logo">
            <span className="footer__logo-hax">HAX</span>
            <span className="footer__logo-sep">—</span>
            <span className="footer__logo-isa">ISA</span>
          </div>
          <p className="footer__brand-desc">
            International Sale of Automobiles.<br />
            Veicoli nuovi e usati in tutta Europa.<br />
            Finanziamento personalizzato e consegna a domicilio.
          </p>

          {/* Infos contact */}
          <div className="footer__contact">
            <a href="tel:+390000000000" className="footer__contact-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/>
              </svg>
              +39 000 000 0000
            </a>
            <a href="mailto:info@hax-isa.it" className="footer__contact-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              info@hax-isa.it
            </a>
            <span className="footer__contact-item footer__contact-item--text">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
              Lun–Ven 9:00–18:30 · Sab 9:00–13:00
            </span>
            <span className="footer__contact-item footer__contact-item--text">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              Via Roma 1, Milano, Italia
            </span>
          </div>
        </div>

        {/* ── Colonnes de liens ── */}
        {Object.entries(FOOTER_LINKS).map(([title, links]) => (
          <div className="footer__col" key={title}>
            <h4 className="footer__col-title">{title}</h4>
            <ul className="footer__col-links">
              {links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="footer__col-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* ── Newsletter ── */}
        <div className="footer__newsletter">
          <h4 className="footer__col-title">Newsletter</h4>
          <p className="footer__newsletter-desc">
            Ricevi le nostre ultime offerte e novità direttamente nella tua casella email.
          </p>
          <div className="footer__newsletter-form">
            <input
              type="email"
              placeholder="La tua email"
              className="footer__newsletter-input"
            />
            <button className="btn btn--primary btn--sm">
              Iscriviti
            </button>
          </div>
        </div>
      </div>

      {/* ── Séparateur ── */}
      <div className="divider" />

      {/* ── Bottom bar ── */}
      <div className="footer__bottom container">
        <p className="footer__copy">
          © {year} Hax-ISA S.r.l. — P.IVA IT00000000000 — Tutti i diritti riservati
        </p>
        <div className="footer__bottom-links">
          <a href="#" className="footer__bottom-link">Privacy Policy</a>
          <span>·</span>
          <a href="#" className="footer__bottom-link">Cookie Policy</a>
          <span>·</span>
          <a href="#" className="footer__bottom-link">Termini di Servizio</a>
        </div>
        {/* Drapeaux pays européens */}
        <div className="footer__countries" title="Consegna in tutta Europa">
          {['🇮🇹','🇩🇪','🇫🇷','🇪🇸','🇵🇹','🇧🇪','🇳🇱','🇦🇹','🇨🇭'].map(flag => (
            <span key={flag} className="footer__flag">{flag}</span>
          ))}
        </div>
      </div>
    </footer>
  )
}
