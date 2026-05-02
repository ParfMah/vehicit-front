// Page catalogue véhicules — filtres, tri, grille/liste, pagination
import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import { useVehicles } from '../hooks/useVehicles'
import VehicleCard from '../components/vehicles/VehicleCard'
import CatalogueFilters from '../components/vehicles/CatalogueFilters'
import Pagination from '../components/common/Pagination'
import { EmptyState } from '../components/common/UI'
import './CataloguePage.css'

// Options de tri
const SORT_OPTIONS = [
  { value: 'recente',      label: 'Più Recenti'        },
  { value: 'prezzo_asc',   label: 'Prezzo: Crescente'  },
  { value: 'prezzo_desc',  label: 'Prezzo: Decrescente' },
  { value: 'anno_desc',    label: 'Anno: Più Recente'  },
  { value: 'km_asc',       label: 'Chilometri: Minori' },
]

const PER_PAGE = 12

// Applique les filtres localement sur les données (fallback si API pas connectée)
function applyFilters(vehicles, filters, sortBy, query) {
  let result = [...vehicles]

  if (query) {
    const q = query.toLowerCase()
    result = result.filter(v =>
      v.marca?.toLowerCase().includes(q) ||
      v.modello?.toLowerCase().includes(q) ||
      v.carburante?.toLowerCase().includes(q) ||
      v.colore?.toLowerCase().includes(q)
    )
  }

  if (filters.tipo?.length) {
    result = result.filter(v => filters.tipo.includes(v.tipo))
  }
  if (filters.marca?.length) {
    result = result.filter(v => filters.marca.includes(v.marca))
  }
  if (filters.carburante?.length) {
    result = result.filter(v => filters.carburante.includes(v.carburante))
  }
  if (filters.cambio?.length) {
    result = result.filter(v => filters.cambio.includes(v.cambio))
  }
  if (filters.annoMin) {
    result = result.filter(v => v.anno >= Number(filters.annoMin))
  }
  if (filters.annoMax) {
    result = result.filter(v => v.anno <= Number(filters.annoMax))
  }
  if (filters.prezzoRange) {
    const [min, max] = filters.prezzoRange.split('-').map(Number)
    result = result.filter(v => v.prezzo >= min && v.prezzo <= max)
  }
  if (filters.kmMax) {
    result = result.filter(v => !v.chilometri || v.chilometri <= filters.kmMax)
  }

  // Tri
  result.sort((a, b) => {
    switch (sortBy) {
      case 'prezzo_asc':  return a.prezzo - b.prezzo
      case 'prezzo_desc': return b.prezzo - a.prezzo
      case 'anno_desc':   return b.anno - a.anno
      case 'km_asc':      return (a.chilometri || 0) - (b.chilometri || 0)
      default:            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    }
  })

  return result
}

// Données de démonstration complètes
const DEMO_VEHICLES = [
  { _id:'v1',  marca:'BMW',        modello:'Serie 3 320d',      anno:2022, prezzo:38500, chilometri:22000, tipo:'usato',  carburante:'Diesel',   cambio:'Automatico', potenza:190, colore:'Grigio Metallizzato', immagini:[] },
  { _id:'v2',  marca:'Mercedes',   modello:'Classe A 180',      anno:2023, prezzo:32800, chilometri:8000,  tipo:'usato',  carburante:'Benzina',  cambio:'Automatico', potenza:136, colore:'Bianco Perla',        immagini:[] },
  { _id:'v3',  marca:'Audi',       modello:'A4 Avant 2.0 TDI',  anno:2021, prezzo:28900, chilometri:45000, tipo:'usato',  carburante:'Diesel',   cambio:'Automatico', potenza:150, colore:'Nero',                immagini:[] },
  { _id:'v4',  marca:'Volkswagen', modello:'Golf 8 GTI',         anno:2023, prezzo:42000, chilometri:0,     tipo:'nuovo',  carburante:'Benzina',  cambio:'Manuale',    potenza:245, colore:'Rosso',               immagini:[] },
  { _id:'v5',  marca:'Toyota',     modello:'RAV4 Hybrid',        anno:2023, prezzo:48500, chilometri:0,     tipo:'nuovo',  carburante:'Ibrido',   cambio:'Automatico', potenza:222, colore:'Bianco',              immagini:[] },
  { _id:'v6',  marca:'Porsche',    modello:'Cayenne 3.0 TDI',    anno:2020, prezzo:72000, chilometri:38000, tipo:'usato',  carburante:'Diesel',   cambio:'Automatico', potenza:286, colore:'Argento',             immagini:[] },
  { _id:'v7',  marca:'BMW',        modello:'X5 xDrive30d',       anno:2023, prezzo:89900, chilometri:0,     tipo:'nuovo',  carburante:'Diesel',   cambio:'Automatico', potenza:286, colore:'Grigio',              immagini:[], inEvidenza:true },
  { _id:'v8',  marca:'Renault',    modello:'Mégane E-Tech',      anno:2023, prezzo:36900, chilometri:0,     tipo:'nuovo',  carburante:'Elettrico',cambio:'Automatico', potenza:220, colore:'Blu',                 immagini:[] },
  { _id:'v9',  marca:'Fiat',       modello:'500X Sport',         anno:2022, prezzo:22400, chilometri:14000, tipo:'usato',  carburante:'Benzina',  cambio:'Automatico', potenza:150, colore:'Rosso',               immagini:[] },
  { _id:'v10', marca:'Audi',       modello:'Q3 Sportback',       anno:2022, prezzo:41500, chilometri:19000, tipo:'usato',  carburante:'Benzina',  cambio:'Automatico', potenza:150, colore:'Nero',                immagini:[] },
  { _id:'v11', marca:'Mercedes',   modello:'GLC 300 4MATIC',     anno:2023, prezzo:67800, chilometri:0,     tipo:'nuovo',  carburante:'Ibrido',   cambio:'Automatico', potenza:258, colore:'Grigio',              immagini:[], inEvidenza:true },
  { _id:'v12', marca:'Volkswagen', modello:'Tiguan 2.0 TDI',     anno:2020, prezzo:26500, chilometri:58000, tipo:'usato',  carburante:'Diesel',   cambio:'Automatico', potenza:150, colore:'Bianco',              immagini:[] },
  { _id:'v13', marca:'Alfa Romeo', modello:'Giulia 2.0 Turbo',   anno:2021, prezzo:35800, chilometri:31000, tipo:'usato',  carburante:'Benzina',  cambio:'Automatico', potenza:200, colore:'Rosso',               immagini:[] },
  { _id:'v14', marca:'Toyota',     modello:'C-HR GR Sport',      anno:2023, prezzo:31900, chilometri:0,     tipo:'nuovo',  carburante:'Ibrido',   cambio:'Automatico', potenza:184, colore:'Bianco',              immagini:[] },
  { _id:'v15', marca:'Ford',       modello:'Mustang Mach-E',     anno:2022, prezzo:49900, chilometri:12000, tipo:'usato',  carburante:'Elettrico',cambio:'Automatico', potenza:269, colore:'Grigio',              immagini:[] },
  { _id:'v16', marca:'Porsche',    modello:'Macan S',             anno:2023, prezzo:82000, chilometri:0,     tipo:'nuovo',  carburante:'Benzina',  cambio:'Automatico', potenza:380, colore:'Nero',               immagini:[], inEvidenza:true },
]

export default function CataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams()

  // État des filtres (initialisé depuis l'URL)
  const [filters, setFilters] = useState(() => ({
    tipo:        searchParams.get('tipo')  ? [searchParams.get('tipo')]  : [],
    marca:       searchParams.get('marca') ? [searchParams.get('marca')] : [],
    carburante:  [],
    cambio:      [],
    prezzoRange: null,
    annoMin:     null,
    annoMax:     null,
    kmMax:       null,
  }))

  const [sortBy,      setSortBy]      = useState('recente')
  const [view,        setView]        = useState('grid')   // 'grid' | 'list'
  const [page,        setPage]        = useState(1)
  const [mobileOpen,  setMobileOpen]  = useState(false)
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')

  // Appel API (avec paramètres de filtre)
  const apiParams = useMemo(() => ({
    tipo:       filters.tipo?.join(',')       || undefined,
    marca:      filters.marca?.join(',')      || undefined,
    carburante: filters.carburante?.join(',') || undefined,
    sortBy,
    page,
    limit: PER_PAGE,
    q: searchQuery || undefined,
  }), [filters, sortBy, page, searchQuery])

  const { data, isLoading } = useVehicles(apiParams)

  // Fallback sur données de démo si API indisponible
  const allVehicles   = data?.vehicles || DEMO_VEHICLES
  const filtered      = useMemo(() => applyFilters(allVehicles, filters, sortBy, searchQuery), [allVehicles, filters, sortBy, searchQuery])
  const totalPages    = Math.ceil(filtered.length / PER_PAGE)
  const paginated     = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const totalCount    = data?.total || filtered.length

  // Reset page quand les filtres changent
  useEffect(() => { setPage(1) }, [filters, sortBy, searchQuery])

  // Sync URL avec les filtres principaux
  useEffect(() => {
    const params = {}
    if (filters.tipo?.length === 1) params.tipo = filters.tipo[0]
    if (filters.marca?.length === 1) params.marca = filters.marca[0]
    if (searchQuery) params.q = searchQuery
    setSearchParams(params, { replace: true })
  }, [filters, searchQuery])

  const handleReset = useCallback(() => {
    setFilters({ tipo:[], marca:[], carburante:[], cambio:[], prezzoRange:null, annoMin:null, annoMax:null, kmMax:null })
    setSearchQuery('')
  }, [])

  // Tags des filtres actifs (affichés en haut)
  const activeTags = useMemo(() => {
    const tags = []
    filters.tipo?.forEach(v => tags.push({ key: 'tipo', value: v, label: v === 'nuovo' ? 'Auto Nuove' : 'Auto Usate' }))
    filters.marca?.forEach(v => tags.push({ key: 'marca', value: v, label: v }))
    filters.carburante?.forEach(v => tags.push({ key: 'carburante', value: v, label: v }))
    filters.cambio?.forEach(v => tags.push({ key: 'cambio', value: v, label: v }))
    if (filters.prezzoRange) tags.push({ key: 'prezzoRange', value: filters.prezzoRange, label: `Prezzo: ${filters.prezzoRange.replace('-999999','+').replace('-',' – ')} €` })
    if (searchQuery)         tags.push({ key: '_query', value: searchQuery, label: `"${searchQuery}"` })
    return tags
  }, [filters, searchQuery])

  const removeTag = (tag) => {
    if (tag.key === '_query') { setSearchQuery(''); return }
    if (tag.key === 'prezzoRange') { setFilters(f => ({ ...f, prezzoRange: null })); return }
    setFilters(f => ({ ...f, [tag.key]: (f[tag.key] || []).filter(v => v !== tag.value) }))
  }

  return (
    <>
      <Helmet>
        <title>Catalogo Veicoli — Hax-ISA</title>
        <meta name="description" content="Scopri la nostra selezione di auto nuove e usate. Filtra per marca, prezzo, carburante e molto altro." />
      </Helmet>

      {/* ── Hero banner catalogo ── */}
      <section className="catalogue-hero">
        <div className="container">
          <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.5 }}>
            <p className="catalogue-hero__tag">Il Nostro Parco Auto</p>
            <h1 className="catalogue-hero__title">CATALOGO VEICOLI</h1>
            <p className="catalogue-hero__sub">
              {totalCount} veicoli disponibili · Consegna in tutta Europa
            </p>
          </motion.div>

          {/* Barre de recherche */}
          <div className="catalogue-hero__search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-gray-600)" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Cerca marca, modello, alimentazione…"
              className="catalogue-hero__search-input"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} style={{ color:'var(--color-gray-600)', cursor:'pointer' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ── Corps principal ── */}
      <div className="catalogue-layout container">

        {/* Filtres (sidebar) */}
        <CatalogueFilters
          filters={filters}
          onChange={setFilters}
          onReset={handleReset}
          isOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />

        {/* Zone résultats */}
        <div className="catalogue-main">

          {/* Barre d'outils */}
          <div className="catalogue-toolbar">
            <div className="catalogue-toolbar__left">
              {/* Bouton filtres mobile */}
              <button className="catalogue-toolbar__filter-btn" onClick={() => setMobileOpen(true)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="4" y1="6" x2="20" y2="6"/>
                  <line x1="8" y1="12" x2="16" y2="12"/>
                  <line x1="12" y1="18" x2="12" y2="18"/>
                </svg>
                Filtri
                {activeTags.length > 0 && (
                  <span className="catalogue-toolbar__filter-count">{activeTags.length}</span>
                )}
              </button>

              <span className="catalogue-toolbar__total">
                <strong>{filtered.length}</strong> veicoli trovati
              </span>
            </div>

            <div className="catalogue-toolbar__right">
              {/* Tri */}
              <select
                className="catalogue-toolbar__sort"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>

              {/* Toggle grille/liste */}
              <div className="catalogue-toolbar__view">
                <button
                  className={`catalogue-toolbar__view-btn ${view === 'grid' ? 'active' : ''}`}
                  onClick={() => setView('grid')}
                  title="Vista griglia"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
                    <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
                  </svg>
                </button>
                <button
                  className={`catalogue-toolbar__view-btn ${view === 'list' ? 'active' : ''}`}
                  onClick={() => setView('list')}
                  title="Vista lista"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="3" y="4" width="18" height="3" rx="1"/><rect x="3" y="11" width="18" height="3" rx="1"/>
                    <rect x="3" y="18" width="18" height="3" rx="1"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Tags filtres actifs */}
          <AnimatePresence>
            {activeTags.length > 0 && (
              <motion.div
                className="catalogue-active-tags"
                initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }}
              >
                {activeTags.map(tag => (
                  <button key={`${tag.key}-${tag.value}`} className="catalogue-tag" onClick={() => removeTag(tag)}>
                    {tag.label}
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                ))}
                <button className="catalogue-tag catalogue-tag--reset" onClick={handleReset}>
                  Azzera tutto
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Grille / Liste véhicules */}
          {isLoading ? (
            <div className={view === 'grid' ? 'catalogue-grid' : 'catalogue-list'}>
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className={view === 'grid' ? 'vehicle-card' : 'vehicle-card vehicle-card--list'}
                  style={{ minHeight: view === 'grid' ? 340 : 160 }}>
                  <div className="skeleton" style={{ height: view === 'grid' ? 210 : '100%', width: view === 'list' ? 240 : '100%' }} />
                  {view === 'grid' && (
                    <div style={{ padding:'1rem', display:'flex', flexDirection:'column', gap:'0.6rem' }}>
                      <div className="skeleton" style={{ height:12, width:'40%', borderRadius:4 }} />
                      <div className="skeleton" style={{ height:20, width:'70%', borderRadius:4 }} />
                      <div className="skeleton" style={{ height:12, width:'55%', borderRadius:4 }} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : paginated.length === 0 ? (
            <EmptyState
              icon={<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>}
              title="Nessun veicolo trovato"
              description="Prova a modificare i filtri o la ricerca per trovare il veicolo che cerchi."
              action={<button className="btn btn--outline" onClick={handleReset}>Azzera Filtri</button>}
            />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${view}-${page}`}
                className={view === 'grid' ? 'catalogue-grid' : 'catalogue-list'}
                initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
                transition={{ duration:0.2 }}
              >
                {paginated.map((v, i) => (
                  <VehicleCard key={v._id} vehicle={v} index={i} view={view} />
                ))}
              </motion.div>
            </AnimatePresence>
          )}

          {/* Pagination */}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>
    </>
  )
}
