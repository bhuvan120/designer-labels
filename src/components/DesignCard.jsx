import { useStore } from '../context/StoreContext.jsx'

export default function DesignCard({ design }) {
  const { navigate } = useStore()
  const href = `/products/${design.id}`
  const isContain = design.category === 'Design Details' || design.cardContain
  const hasAlt = Boolean(design.altImage && design.altImage !== design.image)

  const handleOpen = (event) => {
    event.preventDefault()
    navigate(href)
  }

  return (
    <article className="product-card">
      <a
        href={href}
        className={`product-card-media ${isContain ? 'product-card-media--contain' : ''}`}
        onClick={handleOpen}
      >
        {design.badge && (
          <span className="product-card-badge">{design.badge}</span>
        )}
        <img
          src={design.image}
          alt={design.title}
          className={`product-card-img product-card-img--primary ${isContain ? 'product-card-img--contain' : ''} ${hasAlt ? 'has-alt' : ''}`}
          style={design.cardImageStyle}
          loading="lazy"
        />
        {hasAlt && (
          <img
            src={design.altImage}
            alt=""
            aria-hidden="true"
            className="product-card-img product-card-img--alt"
            loading="lazy"
          />
        )}
      </a>

      <div className="product-card-info">
        <a href={href} className="product-card-title" onClick={handleOpen}>
          {design.title}
        </a>
        <p className="product-card-price">{design.price}</p>
      </div>
    </article>
  )
}
