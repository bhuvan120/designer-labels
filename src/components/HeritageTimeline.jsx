import { useState } from 'react'
import { collectionsTimeline } from '../data/designs.js'
import { DEFAULT_SITE_CONTENT } from '../data/siteContentDefaults.js'
import { useStore } from '../context/StoreContext.jsx'
import { resolveProductHref } from '../utils/productLinks.js'

export default function HeritageTimeline() {
  const { navigate, siteSettings, catalog } = useStore()
  const content = { ...DEFAULT_SITE_CONTENT, ...(siteSettings?.content || {}) }
  const [activeKey, setActiveKey] = useState(collectionsTimeline[0].key)
  const active =
    collectionsTimeline.find((item) => item.key === activeKey) ||
    collectionsTimeline[0]
  const targetHref = resolveProductHref(active.href, catalog)

  return (
    <section className="page-section page-section--bordered" aria-label="Collections heritage">
      <div className="section-inner">
        <div className="section-header-center">
          <h2 className="section-title">{content.collectionsTitle}</h2>
        </div>

        <div className="timeline-split">
          <div className="timeline-media">
            <img src={active.image} alt={active.title} />
          </div>
          <div className="timeline-content-panel">
            <p className="timeline-subtitle">{active.subtitle}</p>
            <h3 className="timeline-title">{active.title}</h3>
            <p className="timeline-description">{active.description}</p>
            <div>
              <a
                href={targetHref}
                className="text-link-underline"
                onClick={(e) => {
                  e.preventDefault()
                  navigate(targetHref)
                }}
              >
                {content.collectionsCta}
              </a>
            </div>
          </div>
        </div>

        <div className="timeline-nav-bar" role="tablist" aria-label="Signature collections">
          {collectionsTimeline.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={item.key === activeKey}
              className={`timeline-nav-btn ${item.key === activeKey ? 'is-active' : ''}`}
              onClick={() => setActiveKey(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
