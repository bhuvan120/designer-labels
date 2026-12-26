import { useEffect, useState } from 'react'
import { heroSlides } from '../data/designs.js'
import { useStore } from '../context/StoreContext.jsx'

export default function Hero() {
  const { navigate } = useStore()
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % heroSlides.length)
    }, 6500)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <section className="hero-slideshow" aria-label="Featured collections">
      {heroSlides.map((slide, index) => (
        <div
          key={slide.id}
          className={`hero-slide ${index === activeIndex ? 'is-active' : ''}`}
          aria-hidden={index !== activeIndex}
        >
          <div className="hero-triptych">
            {slide.images.map((panel, panelIdx) => (
              <div
                key={`${slide.id}-p-${panelIdx}`}
                className={`hero-triptych-panel ${panelIdx > 0 ? 'hero-triptych-panel--secondary' : ''}`}
              >
                <img
                  src={panel.src}
                  alt={panelIdx === 0 ? slide.title : ''}
                  className="hero-slide-image"
                  style={{
                    objectPosition: panel.position || 'center 8%',
                    ...(panel.scale ? { transform: `scale(${panel.scale})`, transformOrigin: 'center top' } : {}),
                  }}
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              </div>
            ))}
          </div>
          <div className="hero-slide-scrim" aria-hidden="true" />
          <div className="hero-slide-content">
            <p className="hero-eyebrow">{slide.eyebrow}</p>
            <h1 className="hero-title">{slide.title}</h1>
            <a
              href={slide.ctaHref}
              className="btn btn-inverted"
              onClick={(e) => {
                e.preventDefault()
                navigate(slide.ctaHref)
              }}
            >
              {slide.ctaLabel}
            </a>
          </div>
        </div>
      ))}

      <div className="hero-dots" role="tablist" aria-label="Hero slides">
        {heroSlides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Show slide ${index + 1}: ${slide.title}`}
            className={`hero-dot ${index === activeIndex ? 'is-active' : ''}`}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>
    </section>
  )
}
