import { useRef, useState } from 'react'
import { lookbookItems } from '../data/designs.js'
import { useStore } from '../context/StoreContext.jsx'

export default function LookbookCarousel() {
  const { navigate } = useStore()
  const trackRef = useRef(null)
  const [activeDot, setActiveDot] = useState(0)

  const scrollToIndex = (index) => {
    setActiveDot(index)
    const track = trackRef.current
    if (!track) return
    const targetChild = track.children[index]
    if (targetChild) {
      track.scrollTo({
        left: targetChild.offsetLeft,
        behavior: 'smooth',
      })
    }
  }

  return (
    <section className="page-section page-section--bordered" aria-label="Runway and lookbook">
      <div className="section-inner">
        <div className="section-header-center">
          <h2 className="section-title">Runway &amp; Studio Looks</h2>
        </div>

        <div ref={trackRef} className="lookbook-grid-track">
          {lookbookItems.map((look) => (
            <a
              key={look.id}
              href={look.href}
              className="lookbook-card"
              onClick={(e) => {
                e.preventDefault()
                navigate(look.href)
              }}
            >
              <img src={look.image} alt={look.title} loading="lazy" />
              <div className="lookbook-card-caption">
                <p className="lookbook-card-title">{look.title}</p>
                <p className="lookbook-card-sub">{look.subtitle}</p>
              </div>
            </a>
          ))}
        </div>

        <div className="lookbook-dots" role="tablist" aria-label="Lookbook slides">
          {lookbookItems.map((look, index) => (
            <button
              key={look.id}
              type="button"
              role="tab"
              aria-selected={index === activeDot}
              aria-label={`View look ${index + 1}`}
              className={`lookbook-dot ${index === activeDot ? 'is-active' : ''}`}
              onClick={() => scrollToIndex(index)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
