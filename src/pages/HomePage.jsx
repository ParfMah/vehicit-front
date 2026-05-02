// Page d'accueil Hax-ISA — hero + sections marketing complètes
import React, { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useState } from 'react'
import { useFeaturedVehicles } from '../hooks/useVehicles'
import { formatCurrency } from '../utils/creditUtils'
import { SectionHeader } from '../components/common/UI'
import ImageWithFallback from '../components/common/ImageWithFallback'
import './HomePage.css'

const FALLBACK_VEHICLES = [
  { _id: '1', marca: 'BMW',        modello: 'Serie 5',   anno: 2023, prezzo: 58900, chilometri: 0,     tipo: 'nuovo', carburante: 'Ibrido'  },
  { _id: '2', marca: 'Mercedes',   modello: 'Classe C',  anno: 2022, prezzo: 42500, chilometri: 18000, tipo: 'usato', carburante: 'Diesel'  },
  { _id: '3', marca: 'Audi',       modello: 'Q5',        anno: 2023, prezzo: 67200, chilometri: 0,     tipo: 'nuovo', carburante: 'Benzina' },
  { _id: '4', marca: 'Volkswagen', modello: 'Tiguan',    anno: 2021, prezzo: 31800, chilometri: 35000, tipo: 'usato', carburante: 'Diesel'  },
]

const SERVICES = [
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
    title: 'Consegna a Domicilio',
    desc: 'Consegniamo il tuo veicolo direttamente a casa tua in tutta Europa. Comodamente, senza stress.',
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
    title: 'Finanziamento Flessibile',
    desc: 'Piani da 12 a 84 mesi. Tasso agevolato dal 2% al 3,5% annuo. Anticipo minimo 10%.',
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    title: 'Garanzia Certificata',
    desc: 'Ogni veicolo è ispezionato e certificato. Garanzia estesa disponibile su tutti i modelli.',
  },
  {
    icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    title: 'Supporto 7/7',
    desc: 'Il nostro team di esperti è disponibile ogni giorno per guidarti nella scelta del veicolo ideale.',
  },
]

const STATS = [
  { value: '2.400+', label: 'Veicoli Venduti'       },
  { value: '18',     label: 'Paesi Europei'          },
  { value: '96%',    label: 'Clienti Soddisfatti'    },
  { value: '12+',    label: 'Anni di Esperienza'     },
]

const BRANDS = ['BMW','Mercedes','Audi','Volkswagen','Toyota','Porsche','Ferrari','Lamborghini','Renault','Peugeot']

// ── Carte véhicule vedette ──
function FeaturedCard({ vehicle, index }) {
  const navigate = useNavigate()
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const mainImg = vehicle.immagini?.[0] || null

  return (
    <motion.div
      ref={ref}
      className="featured-card"
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onClick={() => navigate(`/veicolo/${vehicle._id}`)}
      style={{ cursor: 'pointer' }}
    >
      <div className="featured-card__img">
        <ImageWithFallback src={mainImg} alt={`${vehicle.marca} ${vehicle.modello}`} style={{ height: '100%' }} />
        <div className="featured-card__badges">
          <span className={`badge badge--${vehicle.tipo === 'nuovo' ? 'new' : 'used'}`}>
            {vehicle.tipo === 'nuovo' ? 'Nuovo' : 'Usato'}
          </span>
          {vehicle.tipo === 'usato' && vehicle.chilometri > 0 && (
            <span className="badge badge--gold">
              {new Intl.NumberFormat('it-IT').format(vehicle.chilometri)} km
            </span>
          )}
        </div>
      </div>
      <div className="featured-card__body">
        <div>
          <p className="featured-card__brand">{vehicle.marca}</p>
          <h3 className="featured-card__model">{vehicle.modello}</h3>
          <div className="featured-card__meta">
            <span>{vehicle.anno}</span>
            {vehicle.carburante && <><span className="dot" /><span>{vehicle.carburante}</span></>}
          </div>
        </div>
        <div className="featured-card__footer">
          <p className="featured-card__price">{formatCurrency(vehicle.prezzo)}</p>
          <span className="featured-card__cta">
            Scopri
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
            </svg>
          </span>
        </div>
      </div>
    </motion.div>
  )
}

// ── Compteur animé ──
function AnimatedStat({ value, label, index }) {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true })
  return (
    <motion.div
      ref={ref}
      className="stat-item"
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <span className="stat-item__value">{value}</span>
      <span className="stat-item__label">{label}</span>
    </motion.div>
  )
}

// ════════════════════════════════════════════
export default function HomePage() {
  const navigate = useNavigate()
  const { data, isLoading } = useFeaturedVehicles()
  const [searchQuery, setSearchQuery] = useState('')
  const vehicles = data?.vehicles || FALLBACK_VEHICLES

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/catalogo${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ''}`)
  }

  return (
    <>
      <Helmet>
        <title>Hax-ISA — International Sale of Automobiles</title>
        <meta name="description" content="Vendita di veicoli nuovi e usati in tutta Europa. Finanziamento personalizzato e consegna a domicilio." />
      </Helmet>

      {/* ═══ HERO ═══ */}
      <section className="hero">
        <div className="hero__bg">
          <div className="hero__bg-gradient" />
          <div className="hero__bg-grid" />
        </div>

        <div className="hero__content container">
          <motion.div className="hero__text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>

            <motion.div className="hero__tag"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
              <span className="hero__tag-dot" />
              International Sale of Automobiles · Italia
            </motion.div>

            <motion.h1 className="hero__title"
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35 }}>
              IL TUO<br />
              <span className="hero__title-gold">VEICOLO</span><br />
              IDEALE
            </motion.h1>

            <motion.p className="hero__subtitle"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5 }}>
              Selezione premium di auto nuove e usate in tutta Europa.<br />
              Finanziamento personalizzato con consegna a domicilio.
            </motion.p>

            <motion.form className="hero__search" onSubmit={handleSearch}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.65 }}>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Cerca marca, modello o tipo…"
                className="hero__search-input"
              />
              <button type="submit" className="hero__search-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                Cerca
              </button>
            </motion.form>

            <motion.div className="hero__ctas"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.8 }}>
              <Link to="/catalogo" className="btn btn--primary btn--lg">Sfoglia il Catalogo</Link>
              <Link to="/catalogo?tipo=usato" className="btn btn--ghost btn--lg">Auto Usate</Link>
            </motion.div>

            <motion.div className="hero__mini-stats"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 1.0 }}>
              {STATS.slice(0, 3).map(s => (
                <div key={s.label} className="hero__mini-stat">
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Visuel décoratif droite */}
          <motion.div className="hero__visual"
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.4 }}>
            <div className="hero__visual-card">
              <div className="hero__visual-label">VEICOLO IN EVIDENZA</div>
              <div className="hero__visual-car">
                <svg viewBox="0 0 200 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: 'auto' }}>
                  <path d="M20 65 L32 40 Q52 24 82 22 L128 22 Q156 22 170 38 L182 65 Z" fill="#1A1A1A" stroke="#C8A84B" strokeWidth="1.5"/>
                  <path d="M36 40 Q56 28 82 26 L128 26 Q152 26 164 38" fill="#111" stroke="#2E2E2E" strokeWidth="1"/>
                  <circle cx="52" cy="67" r="11" fill="#111" stroke="#C8A84B" strokeWidth="1.5"/>
                  <circle cx="52" cy="67" r="5" fill="#222" stroke="#444" strokeWidth="1"/>
                  <circle cx="148" cy="67" r="11" fill="#111" stroke="#C8A84B" strokeWidth="1.5"/>
                  <circle cx="148" cy="67" r="5" fill="#222" stroke="#444" strokeWidth="1"/>
                  <line x1="12" y1="65" x2="188" y2="65" stroke="#C8A84B" strokeWidth="0.5" strokeDasharray="4 3" opacity="0.4"/>
                  <path d="M170 50 L182 50 L186 57" fill="none" stroke="#C8A84B" strokeWidth="1.2"/>
                </svg>
              </div>
              <div className="hero__visual-info">
                <span>BMW Serie 7 · 2024</span>
                <strong>da 89.900 €</strong>
              </div>
              <div className="hero__visual-badge">NUOVO</div>
            </div>

            <motion.div className="hero__float hero__float--1"
              animate={{ y: [-6, 6, -6] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--color-gold)">
                <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
              </svg>
              Qualità Premium
            </motion.div>

            <motion.div className="hero__float hero__float--2"
              animate={{ y: [5, -5, 5] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              Garanzia Inclusa
            </motion.div>
          </motion.div>
        </div>

        {/* Flèche scroll */}
        <motion.div className="hero__scroll" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>
          <motion.div animate={{ y: [0, 7, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="1.5">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══ BANDE MARQUES ═══ */}
      <section className="brands-bar">
        <div className="brands-bar__inner container">
          <span className="brands-bar__label">Marchi Disponibili</span>
          <div className="brands-bar__list">
            {BRANDS.map(brand => (
              <Link key={brand} to={`/catalogo?marca=${brand}`} className="brands-bar__item">{brand}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ VEICOLI IN EVIDENZA ═══ */}
      <section className="section featured-section">
        <div className="container">
          <SectionHeader tag="Selezione Curata" title="VEICOLI IN EVIDENZA"
            subtitle="I modelli più richiesti, disponibili subito con consegna rapida in tutta Europa." />
          <div className="featured-filters">
            <Link to="/catalogo" className="featured-filter featured-filter--active">Tutti</Link>
            <Link to="/catalogo?tipo=nuovo" className="featured-filter">Nuovi</Link>
            <Link to="/catalogo?tipo=usato" className="featured-filter">Usati</Link>
          </div>
          <div className="featured-grid">
            {isLoading
              ? Array(4).fill(0).map((_, i) => (
                  <div key={i} className="featured-card">
                    <div className="skeleton" style={{ height: 200 }} />
                    <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div className="skeleton" style={{ height: 14, width: '40%', borderRadius: 4 }} />
                      <div className="skeleton" style={{ height: 22, width: '70%', borderRadius: 4 }} />
                      <div className="skeleton" style={{ height: 14, width: '50%', borderRadius: 4 }} />
                    </div>
                  </div>
                ))
              : vehicles.slice(0, 4).map((v, i) => <FeaturedCard key={v._id} vehicle={v} index={i} />)
            }
          </div>
          <div style={{ textAlign: 'center', marginTop: 'var(--space-10)' }}>
            <Link to="/catalogo" className="btn btn--outline btn--lg">
              Vedi Tutto il Catalogo
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ STATISTICHE ═══ */}
      <section className="stats-section">
        <div className="stats-section__inner container">
          {STATS.map((s, i) => <AnimatedStat key={s.label} {...s} index={i} />)}
        </div>
      </section>

      {/* ═══ SERVIZI ═══ */}
      <section className="section services-section">
        <div className="container">
          <SectionHeader tag="Perché Sceglierci" title="I NOSTRI SERVIZI"
            subtitle="Un'esperienza d'acquisto completa, trasparente e pensata per voi." />
          <div className="services-grid">
            {SERVICES.map((s, i) => (
              <motion.div key={s.title} className="service-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}>
                <div className="service-card__icon">{s.icon}</div>
                <h3 className="service-card__title">{s.title}</h3>
                <p className="service-card__desc">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ BANNER CREDITO ═══ */}
      <section className="credit-banner">
        <div className="credit-banner__inner container">
          <div className="credit-banner__text">
            <div className="credit-banner__tag">Finanziamento Personalizzato</div>
            <h2 className="credit-banner__title">
              ACQUISTA A RATE<br />
              <span>DAL 2% ANNUO</span>
            </h2>
            <p className="credit-banner__desc">
              Piani da 12 a 84 mesi. Anticipo minimo del 10%.<br />
              Simulazione immediata, senza impegno.
            </p>
            <div className="credit-banner__features">
              {['Anticipo flessibile','Tasso fisso garantito','Approvazione rapida','Nessuna spesa nascosta'].map(f => (
                <div key={f} className="credit-banner__feature">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  {f}
                </div>
              ))}
            </div>
            <Link to="/catalogo" className="btn btn--primary btn--lg" style={{ marginTop: 'var(--space-6)' }}>
              Simula il Tuo Finanziamento
            </Link>
          </div>
          <div className="credit-banner__calc">
            <div className="credit-banner__calc-header">Esempio di Calcolo</div>
            {[['Prezzo veicolo','€ 35.000'],['Anticipo (20%)','€ 7.000'],['Importo finanziato','€ 28.000'],['Durata','60 mesi'],['Tasso annuo','2,5%']].map(([k,v]) => (
              <div key={k} className="credit-banner__calc-row"><span>{k}</span><strong>{v}</strong></div>
            ))}
            <div className="divider" style={{ margin: 'var(--space-3) 0' }} />
            <div className="credit-banner__calc-result">
              <span>Rata mensile</span><strong>€ 498 / mese</strong>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ RECENSIONI ═══ */}
      <section className="section reviews-section">
        <div className="container">
          <SectionHeader tag="Cosa Dicono i Clienti" title="RECENSIONI"
            subtitle="Oltre 2.400 clienti soddisfatti in 18 paesi europei." />
          <div className="reviews-grid">
            {[
              { name: 'Marco B.',  city: 'Milano', text: 'Ottimo servizio, auto consegnata in 5 giorni. Il finanziamento è stato semplice e veloce da gestire.', vehicle: 'BMW Serie 3' },
              { name: 'Sophie D.', city: 'Parigi', text: "Ho acquistato la mia auto dall'Italia senza mai spostarmi. Team professionale e prezzi competitivi.", vehicle: 'Audi A4' },
              { name: 'Hans K.',   city: 'Monaco', text: 'Veicolo usato perfettamente descritto, nessuna sorpresa alla consegna. Tornerò sicuramente.', vehicle: 'Mercedes Classe A' },
            ].map((r, i) => (
              <motion.div key={r.name} className="review-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.12 }}>
                <div className="review-card__stars">★★★★★</div>
                <p className="review-card__text">"{r.text}"</p>
                <div className="review-card__footer">
                  <div><strong>{r.name}</strong><span> · {r.city}</span></div>
                  <span className="badge badge--gold">{r.vehicle}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA FINALE ═══ */}
      <section className="cta-final">
        <div className="container">
          <motion.div className="cta-final__inner"
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <p className="cta-final__tag">Pronto a iniziare?</p>
            <h2 className="cta-final__title">TROVA IL TUO PROSSIMO VEICOLO</h2>
            <p className="cta-final__sub">Catalogo aggiornato ogni giorno. Consegna in tutta Europa.</p>
            <div className="cta-final__btns">
              <Link to="/catalogo" className="btn btn--primary btn--lg">Esplora il Catalogo</Link>
              <Link to="/contatti" className="btn btn--outline btn--lg">Contattaci</Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
