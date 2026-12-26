import { editorialTiles } from '../data/designs.js'
import { useStore } from '../context/StoreContext.jsx'

export default function EditorialGrid() {
  const { navigate } = useStore()

  return (
    <section className="editorial-tiles-section" aria-label="Curated edits">
      <div className="editorial-tiles-grid">
        {editorialTiles.map((tile) => (
          <a
            key={tile.key}
            href={tile.href}
            className={`editorial-tile ${tile.contain ? 'editorial-tile--contain' : ''}`}
            onClick={(e) => {
              e.preventDefault()
              navigate(tile.href)
            }}
          >
            <img
              src={tile.image}
              alt={tile.title}
              className={`editorial-tile-img ${tile.contain ? 'editorial-tile-img--contain' : ''}`}
              loading="lazy"
            />
            <div className="editorial-tile-scrim" aria-hidden="true" />
            <div className="editorial-tile-content">
              <h2 className="editorial-tile-title">{tile.title}</h2>
              <span className="btn btn-inverted">View Products</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
