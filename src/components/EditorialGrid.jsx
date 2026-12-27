import { DEFAULT_EDITORIAL_TILES } from '../data/siteContentDefaults.js'
import { useStore } from '../context/StoreContext.jsx'
import { resolveProductHref } from '../utils/productLinks.js'

export default function EditorialGrid() {
  const { navigate, siteSettings, catalog } = useStore()
  const tiles =
    Array.isArray(siteSettings?.editorialTiles) && siteSettings.editorialTiles.length > 0
      ? siteSettings.editorialTiles
      : DEFAULT_EDITORIAL_TILES

  return (
    <section className="editorial-tiles-section" aria-label="Curated edits">
      <div className="editorial-tiles-grid">
        {tiles.map((tile, idx) => {
          const href = resolveProductHref(tile.href || '/products', catalog)
          return (
            <a
              key={tile.key || `tile-${idx}`}
              href={href}
              className={`editorial-tile ${tile.contain ? 'editorial-tile--contain' : ''}`}
              onClick={(e) => {
                e.preventDefault()
                navigate(href)
              }}
            >
              <img
                src={tile.image}
                alt={tile.title}
                className={`editorial-tile-img ${tile.contain ? 'editorial-tile-img--contain' : ''}`}
                loading="lazy"
              />
              <div className="editorial-tile-scrim" aria-hidden="true" />
              {tile.tag && <span className="editorial-tile-tag">{tile.tag}</span>}
              <div className="editorial-tile-content">
                <h2 className="editorial-tile-title">{tile.title}</h2>
                <span className="btn btn-inverted">{tile.ctaLabel || 'View Products'}</span>
              </div>
            </a>
          )
        })}
      </div>
    </section>
  )
}
