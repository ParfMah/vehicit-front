// Panneau de filtres latéral du catalogue
import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './CatalogueFilters.css'

const MARCHE = ['BMW','Mercedes','Audi','Volkswagen','Toyota','Porsche','Renault','Peugeot','Fiat','Alfa Romeo','Jeep','Ford','Opel','Skoda','Seat']
const CARBURANTI = ['Benzina','Diesel','Ibrido','Elettrico','GPL','Metano']
const CAMBI = ['Automatico','Manuale']
const ANNI = Array.from({ length: 15 }, (_, i) => 2025 - i)

const PRICE_RANGES = [
  { label: 'Fino a €15.000',          min: 0,     max: 15000  },
  { label: '€15.000 – €30.000',       min: 15000, max: 30000  },
  { label: '€30.000 – €50.000',       min: 30000, max: 50000  },
  { label: '€50.000 – €80.000',       min: 50000, max: 80000  },
  { label: 'Oltre €80.000',           min: 80000, max: 999999 },
]

const KM_RANGES = [
  { label: 'Fino a 20.000 km',        max: 20000  },
  { label: '20.000 – 50.000 km',      max: 50000  },
  { label: '50.000 – 100.000 km',     max: 100000 },
  { label: 'Oltre 100.000 km',        max: 999999 },
]

// ── Sous-composant section de filtre avec toggle ──
function FilterSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="filter-section">
      <button className="filter-section__header" onClick={() => setOpen(!open)}>
        <span>{title}</span>
        <svg
          width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}
        >
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden' }}
          >
            <div className="filter-section__body">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Checkbox de filtre ──
function FilterCheckbox({ label, checked, onChange, count }) {
  return (
    <label className="filter-checkbox">
      <input type="checkbox" checked={checked} onChange={onChange} className="filter-checkbox__input" />
      <span className="filter-checkbox__box">
        {checked && (
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        )}
      </span>
      <span className="filter-checkbox__label">{label}</span>
      {count !== undefined && <span className="filter-checkbox__count">{count}</span>}
    </label>
  )
}

// ════════════════════════════════════════════
export default function CatalogueFilters({ filters, onChange, onReset, isOpen, onClose, counts = {} }) {

  const toggle = useCallback((key, value) => {
    const current = filters[key] || []
    const next    = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value]
    onChange({ ...filters, [key]: next })
  }, [filters, onChange])

  const setRange = useCallback((key, value) => {
    onChange({ ...filters, [key]: value })
  }, [filters, onChange])

  const activeCount = [
    ...(filters.tipo       || []),
    ...(filters.marca      || []),
    ...(filters.carburante || []),
    ...(filters.cambio     || []),
    filters.prezzoRange ? [1] : [],
    filters.annoMin     ? [1] : [],
    filters.kmMax       ? [1] : [],
  ].flat().length

  const filtersContent = (
    <div className="catalogue-filters__content">
      {/* Header */}
      <div className="catalogue-filters__header">
        <div>
          <h3 className="catalogue-filters__title">Filtri</h3>
          {activeCount > 0 && (
            <span className="catalogue-filters__count">{activeCount} attivi</span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
          {activeCount > 0 && (
            <button className="catalogue-filters__reset" onClick={onReset}>
              Azzera
            </button>
          )}
          {/* Bouton fermer (mobile) */}
          {onClose && (
            <button className="catalogue-filters__close" onClick={onClose}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* ── Tipo ── */}
      <FilterSection title="Tipo Veicolo">
        {['nuovo','usato'].map(t => (
          <FilterCheckbox
            key={t}
            label={t === 'nuovo' ? 'Auto Nuove' : 'Auto Usate'}
            checked={(filters.tipo || []).includes(t)}
            onChange={() => toggle('tipo', t)}
            count={counts[t]}
          />
        ))}
      </FilterSection>

      {/* ── Prezzo ── */}
      <FilterSection title="Fascia di Prezzo">
        {PRICE_RANGES.map(r => (
          <FilterCheckbox
            key={r.label}
            label={r.label}
            checked={filters.prezzoRange === `${r.min}-${r.max}`}
            onChange={() => setRange('prezzoRange',
              filters.prezzoRange === `${r.min}-${r.max}` ? null : `${r.min}-${r.max}`
            )}
          />
        ))}
      </FilterSection>

      {/* ── Marca ── */}
      <FilterSection title="Marca" defaultOpen={false}>
        <div className="filter-search">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            placeholder="Cerca marca…"
            className="filter-search__input"
            onChange={e => onChange({ ...filters, _brandSearch: e.target.value })}
          />
        </div>
        {MARCHE
          .filter(m => !filters._brandSearch || m.toLowerCase().includes(filters._brandSearch.toLowerCase()))
          .map(m => (
            <FilterCheckbox
              key={m}
              label={m}
              checked={(filters.marca || []).includes(m)}
              onChange={() => toggle('marca', m)}
              count={counts.marche?.[m]}
            />
          ))
        }
      </FilterSection>

      {/* ── Anno ── */}
      <FilterSection title="Anno" defaultOpen={false}>
        <div className="filter-range-row">
          <div className="form-group">
            <label className="form-label" style={{ fontSize: '0.7rem' }}>Dal</label>
            <select
              className="form-input"
              style={{ padding: 'var(--space-2) var(--space-3)', fontSize: 'var(--text-sm)' }}
              value={filters.annoMin || ''}
              onChange={e => onChange({ ...filters, annoMin: e.target.value || null })}
            >
              <option value="">Qualsiasi</option>
              {ANNI.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" style={{ fontSize: '0.7rem' }}>Al</label>
            <select
              className="form-input"
              style={{ padding: 'var(--space-2) var(--space-3)', fontSize: 'var(--text-sm)' }}
              value={filters.annoMax || ''}
              onChange={e => onChange({ ...filters, annoMax: e.target.value || null })}
            >
              <option value="">Qualsiasi</option>
              {ANNI.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
        </div>
      </FilterSection>

      {/* ── Carburante ── */}
      <FilterSection title="Alimentazione" defaultOpen={false}>
        {CARBURANTI.map(c => (
          <FilterCheckbox
            key={c}
            label={c}
            checked={(filters.carburante || []).includes(c)}
            onChange={() => toggle('carburante', c)}
            count={counts.carburanti?.[c]}
          />
        ))}
      </FilterSection>

      {/* ── Cambio ── */}
      <FilterSection title="Cambio" defaultOpen={false}>
        {CAMBI.map(c => (
          <FilterCheckbox
            key={c}
            label={c}
            checked={(filters.cambio || []).includes(c)}
            onChange={() => toggle('cambio', c)}
          />
        ))}
      </FilterSection>

      {/* ── Chilometri (usato) ── */}
      <FilterSection title="Chilometraggio" defaultOpen={false}>
        {KM_RANGES.map(r => (
          <FilterCheckbox
            key={r.label}
            label={r.label}
            checked={filters.kmMax === r.max}
            onChange={() => setRange('kmMax', filters.kmMax === r.max ? null : r.max)}
          />
        ))}
      </FilterSection>
    </div>
  )

  return (
    <>
      {/* ── Version desktop (sidebar fixe) ── */}
      <aside className="catalogue-filters catalogue-filters--desktop">
        {filtersContent}
      </aside>

      {/* ── Version mobile (drawer latéral) ── */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="catalogue-filters__backdrop"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="catalogue-filters catalogue-filters--mobile"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
            >
              {filtersContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
