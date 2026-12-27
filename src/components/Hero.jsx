import { useEffect, useState } from 'react'
import { DEFAULT_HERO_SLIDES } from '../data/siteContentDefaults.js'
import { useStore } from '../context/StoreContext.jsx'
import { resolveProductHref } from '../utils/productLinks.js'

export default function Hero() {
  const { navigate, siteSettings, catalog } = useStore()
  const slides =
    Array.isArray(siteSettings?.heroSlides) && siteSettings.heroSlides.length > 0
      ? siteSettings.heroSlides
      : DEFAULT_HERO_SLIDES

  const [activeIndex, setActiveIndex] = useState(0)
  const safeIndex = activeIndex % slides.length

  useEffect(() => {
    if (slides.length <= 1) return undefined
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [slides.length])

  return (
    <section className="hero-slideshow" aria-label="Featured collections">
      {slides.map((slide, index) => {
        const panels =
          Array.isArray(slide.images) && slide.images.length > 0
            ? slide.images.filter((p) => p?.src)
            : slide.image
              ? [{ src: slide.image, position: 'center 8%' }]
              : []
        const cols = Math.max(1, Math.min(3, panels.length))
        const targetHref = resolveProductHref(slide.ctaHref || '/products', catalog)

        return (
          <div
            key={slide.id || `slide-${index}`}
            className={`hero-slide ${index === safeIndex ? 'is-active' : ''}`}
            aria-hidden={index !== safeIndex}
          >
            <div
              className="hero-triptych"
              style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            >
              {panels.map((panel, panelIdx) => (
                <div
                  key={`${slide.id || index}-p-${panelIdx}`}
                  className={`hero-triptych-panel ${panelIdx > 0 ? 'hero-triptych-panel--secondary' : ''}`}
                >
                  <img
                    src={panel.src}
                    alt={panelIdx === 0 ? slide.title : ''}
                    className="hero-slide-image"
                    style={{
                      objectPosition: panel.position || 'center 8%',
                      ...(panel.scale
                        ? { transform: `scale(${panel.scale})`, transformOrigin: 'center top' }
                        : {}),
                    }}
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                </div>
              ))}
            </div>
            <div className="hero-slide-scrim" aria-hidden="true" />
            <div className="hero-slide-content">
              {slide.tag && <span className="hero-tag-pill">{slide.tag}</span>}
              {slide.eyebrow && <p className="hero-eyebrow">{slide.eyebrow}</p>}
              {slide.title && <h1 className="hero-title">{slide.title}</h1>}
              {slide.ctaLabel && (
                <a
                  href={targetHref}
                  className="btn btn-inverted"
                  onClick={(e) => {
                    e.preventDefault()
                    navigate(targetHref)
                  }}
                >
                  {slide.ctaLabel}
                </a>
              )}
            </div>
          </div>
        )
      })}

      {slides.length > 1 && (
        <div className="hero-dots" role="tablist" aria-label="Hero slides">
          {slides.map((slide, index) => (
            <button
              key={slide.id || `dot-${index}`}
              type="button"
              role="tab"
              aria-selected={index === safeIndex}
              aria-label={`Show slide ${index + 1}: ${slide.title || 'Banner'}`}
              className={`hero-dot ${index === safeIndex ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      )}
    </section>
  )
}
