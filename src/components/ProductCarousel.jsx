import { useRef } from 'react'
import DesignCard from './DesignCard.jsx'
import { useStore } from '../context/StoreContext.jsx'

function ChevronIcon({ direction }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      {direction === 'left' ? (
        <polyline points="15 5 8 12 15 19" />
      ) : (
        <polyline points="9 5 16 12 9 19" />
      )}
    </svg>
  )
}

export default function ProductCarousel({
  designs,
  subheading,
  title,
  ctaLabel = 'View All Products',
  ctaHref = '/products',
}) {
  const { navigate } = useStore()
  const trackRef = useRef(null)

  const scrollTrack = (direction) => {
    const track = trackRef.current
    if (!track) return
    const distance = Math.max(track.clientWidth * 0.75, 280)
    track.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    })
  }

  return (
    <section className="page-section page-section--bordered">
      <div className="section-inner">
        <div className="section-header-center">
          {subheading && <p className="section-subheading">{subheading}</p>}
          <h2 className="section-title">{title}</h2>
        </div>

        <div className="carousel-wrap">
          <button
            type="button"
            className="carousel-nav-btn carousel-nav-btn--prev"
            onClick={() => scrollTrack('left')}
            aria-label="Scroll previous"
          >
            <ChevronIcon direction="left" />
          </button>

          <div ref={trackRef} className="carousel-track">
            {designs.map((design) => (
              <div key={design.id} className="carousel-slide">
                <DesignCard design={design} />
              </div>
            ))}
          </div>

          <button
            type="button"
            className="carousel-nav-btn carousel-nav-btn--next"
            onClick={() => scrollTrack('right')}
            aria-label="Scroll next"
          >
            <ChevronIcon direction="right" />
          </button>
        </div>

        <div className="section-action-center">
          <a
            href={ctaHref}
            className="btn btn-primary"
            onClick={(e) => {
              e.preventDefault()
              navigate(ctaHref)
            }}
          >
            {ctaLabel}
          </a>
        </div>
      </div>
    </section>
  )
}
