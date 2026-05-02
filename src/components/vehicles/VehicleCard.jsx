// Carte véhicule — composant réutilisable (catalogue, homepage, admin)
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { formatCurrency, formatMileage } from '../../utils/creditUtils'
import ImageWithFallback from '../common/ImageWithFallback'
import './VehicleCard.css'

export default function VehicleCard({ vehicle, index = 0, view = 'grid' }) {
  const navigate = useNavigate()
  const {
    _id, marca, modello, anno, prezzo,
    chilometri, tipo, carburante, cambio,
    potenza, colore, immagini = [], inEvidenza,
  } = vehicle

  const mainImg = immagini?.[0] || null
  const isNew   = tipo === 'nuovo'

  if (view === 'list') {
    return (
      <motion.div
        className="vehicle-card vehicle-card--list"
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, delay: index * 0.06 }}
        onClick={() => navigate(`/veicolo/${_id}`)}
      >
        {/* Image */}
        <div className="vehicle-card__list-img">
          <ImageWithFallback src={mainImg} alt={`${marca} ${modello}`} style={{ height: '100%' }} />
          {inEvidenza && <div className="vehicle-card__spotlight">★</div>}
        </div>

        {/* Infos principales */}
        <div className="vehicle-card__list-body">
          <div className="vehicle-card__list-top">
            <div>
              <div className="vehicle-card__brand-row">
                <span className="vehicle-card__brand">{marca}</span>
                <span className={`badge badge--${isNew ? 'new' : 'used'}`}>
                  {isNew ? 'Nuovo' : 'Usato'}
                </span>
              </div>
              <h3 className="vehicle-card__model">{modello}</h3>
              <div className="vehicle-card__specs">
                <span>{anno}</span>
                {carburante && <><span className="dot" /><span>{carburante}</span></>}
                {cambio    && <><span className="dot" /><span>{cambio}</span></>}
                {potenza   && <><span className="dot" /><span>{potenza} CV</span></>}
                {!isNew && chilometri > 0 && <><span className="dot" /><span>{formatMileage(chilometri)}</span></>}
                {colore    && <><span className="dot" /><span>{colore}</span></>}
              </div>
            </div>
            <div className="vehicle-card__list-price">
              <p className="vehicle-card__price">{formatCurrency(prezzo)}</p>
              <p className="vehicle-card__monthly">
                da <strong>{formatCurrency(Math.round(prezzo * 0.85 / 60))}</strong>/mese
              </p>
            </div>
          </div>
          <div className="vehicle-card__list-actions">
            <button className="btn btn--primary btn--sm"
              onClick={e => { e.stopPropagation(); navigate(`/veicolo/${_id}`) }}>
              Dettagli
            </button>
            <button className="btn btn--outline btn--sm"
              onClick={e => { e.stopPropagation(); navigate(`/credito/${_id}`) }}>
              Finanzia
            </button>
          </div>
        </div>
      </motion.div>
    )
  }

  // ── Vue grille (défaut) ──
  return (
    <motion.div
      className="vehicle-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07 }}
      onClick={() => navigate(`/veicolo/${_id}`)}
    >
      {/* Image */}
      <div className="vehicle-card__img">
        <ImageWithFallback src={mainImg} alt={`${marca} ${modello}`} style={{ height: '100%' }} />
        <div className="vehicle-card__img-overlay" />

        {/* Badges superposés */}
        <div className="vehicle-card__badges">
          <span className={`badge badge--${isNew ? 'new' : 'used'}`}>
            {isNew ? 'Nuovo' : 'Usato'}
          </span>
          {inEvidenza && (
            <span className="badge badge--gold">In Evidenza</span>
          )}
        </div>

        {/* Kilométrage pour occasion */}
        {!isNew && chilometri > 0 && (
          <div className="vehicle-card__km">
            {formatMileage(chilometri)}
          </div>
        )}

        {/* Boutons action au survol */}
        <div className="vehicle-card__actions">
          <button className="vehicle-card__action-btn"
            title="Vedi dettagli"
            onClick={e => { e.stopPropagation(); navigate(`/veicolo/${_id}`) }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
          <button className="vehicle-card__action-btn"
            title="Finanziamento"
            onClick={e => { e.stopPropagation(); navigate(`/credito/${_id}`) }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"/>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Corps de la carte */}
      <div className="vehicle-card__body">
        <div className="vehicle-card__brand-row">
          <span className="vehicle-card__brand">{marca}</span>
          <span className="vehicle-card__year">{anno}</span>
        </div>
        <h3 className="vehicle-card__model">{modello}</h3>

        {/* Spécifications clés */}
        <div className="vehicle-card__specs">
          {carburante && (
            <span className="vehicle-card__spec">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 22V8l9-6 9 6v14"/><rect x="9" y="13" width="6" height="9"/>
              </svg>
              {carburante}
            </span>
          )}
          {cambio && (
            <span className="vehicle-card__spec">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="5" r="2"/><circle cx="19" cy="12" r="2"/>
                <circle cx="5" cy="19" r="2"/><path d="M12 7v4M17 13l-5 5"/>
              </svg>
              {cambio}
            </span>
          )}
          {potenza && (
            <span className="vehicle-card__spec">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
                <polyline points="17 6 23 6 23 12"/>
              </svg>
              {potenza} CV
            </span>
          )}
        </div>

        {/* Prix + mensualité indicative */}
        <div className="vehicle-card__footer">
          <div>
            <p className="vehicle-card__price">{formatCurrency(prezzo)}</p>
            <p className="vehicle-card__monthly">
              da <strong>{formatCurrency(Math.round(prezzo * 0.85 / 60))}</strong>/mese
            </p>
          </div>
          <div className="vehicle-card__arrow">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
