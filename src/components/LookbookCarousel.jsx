import { useRef, useState } from 'react'
import { DEFAULT_LOOKBOOK_ITEMS, DEFAULT_SITE_CONTENT } from '../data/siteContentDefaults.js'
import { useStore } from '../context/StoreContext.jsx'
import { resolveProductHref } from '../utils/productLinks.js'

export default function LookbookCarousel() {
  const { navigate, siteSettings, catalog } = useStore()
  const content = { ...DEFAULT_SITE_CONTENT, ...(siteSettings?.content || {}) }
  const items =
    Array.isArray(siteSettings?.lookbookItems) && siteSettings.lookbookItems.length > 0
      ? siteSettings.lookbookItems
      : DEFAULT_LOOKBOOK_ITEMS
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
          <h2 className="section-title">{content.lookbookTitle}</h2>
        </div>

        <div ref={trackRef} className="lookbook-grid-track">
          {items.map((look, index) => {
            const href = resolveProductHref(look.href || '/products', catalog)
            return (
              <a
                key={look.id || `look-${index}`}
                href={href}
                className="lookbook-card"
                onClick={(e) => {
                  e.preventDefault()
                  navigate(href)
                }}
              >
                <img src={look.image} alt={look.title} loading="lazy" />
                {look.tag && <span className="lookbook-tag-pill">{look.tag}</span>}
                <div className="lookbook-card-caption">
                  <p className="lookbook-card-title">{look.title}</p>
                  {look.subtitle && <p className="lookbook-card-sub">{look.subtitle}</p>}
                </div>
              </a>
            )
          })}
        </div>

        <div className="lookbook-dots" role="tablist" aria-label="Lookbook slides">
          {items.map((look, index) => (
            <button
              key={look.id || `look-dot-${index}`}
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
