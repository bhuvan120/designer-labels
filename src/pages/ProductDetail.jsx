import { useMemo, useRef, useState } from 'react'
import DesignCard from '../components/DesignCard.jsx'
import { sizeChartData } from '../data/designs.js'
import { useStore } from '../context/StoreContext.jsx'
import { findProductByIdOrAlias } from '../utils/productLinks.js'
import {
  getProductOrderMessage,
  getWhatsAppUrl,
} from '../utils/whatsapp.js'

function RulerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <rect x="2" y="7" width="20" height="10" />
      <line x1="6" y1="7" x2="6" y2="11" />
      <line x1="10" y1="7" x2="10" y2="13" />
      <line x1="14" y1="7" x2="14" y2="11" />
      <line x1="18" y1="7" x2="18" y2="13" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg className="header-icon-svg" viewBox="0 0 24 24" aria-hidden="true">
      <line x1="5" y1="5" x2="19" y2="19" />
      <line x1="19" y1="5" x2="5" y2="19" />
    </svg>
  )
}

export default function ProductDetail({ productId }) {
  const { navigate, addToBag, catalog: designs, siteSettings } = useStore()
  const design = useMemo(
    () => findProductByIdOrAlias(productId, designs),
    [designs, productId],
  )

  const [selectedSize, setSelectedSize] = useState(() =>
    design?.sizes?.includes('M') ? 'M' : design?.sizes?.[0] || 'Custom',
  )
  const [quantity, setQuantity] = useState(1)
  const [measurements, setMeasurements] = useState('')
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [sizeChartOpen, setSizeChartOpen] = useState(false)
  const [chartUnit, setChartUnit] = useState('inches')
  const [copied, setCopied] = useState(false)
  const imageRefs = useRef([])

  const related = useMemo(() => {
    if (!design) return designs.slice(0, 4)
    const sameCategory = designs.filter(
      (item) => item.id !== design.id && item.category === design.category,
    )
    const others = designs.filter(
      (item) => item.id !== design.id && item.category !== design.category,
    )
    return [...sameCategory, ...others].slice(0, 4)
  }, [designs, design])

  if (!design) {
    return (
      <section className="page-section" style={{ textAlign: 'center', paddingBlock: '120px' }}>
        <h1 className="section-title" style={{ marginBottom: '18px' }}>
          Piece Not Found
        </h1>
        <p style={{ color: 'var(--text-color-light)', marginBottom: '28px' }}>
          The piece you are looking for may have moved or is currently unavailable.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/products')}>
          Browse Collection
        </button>
      </section>
    )
  }

  const gallery = design.gallery?.length ? design.gallery : [design.image]
  const whatsAppUrl = getWhatsAppUrl(
    getProductOrderMessage(design, {
      size: selectedSize,
      quantity,
      measurements,
    }),
    siteSettings.whatsappNumber,
  )

  const scrollToGalleryImage = (index) => {
    setActiveImageIdx(index)
    imageRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <section className="pdp-container">
        {/* Left Sticky Thumbnail Strip + Vertically Stacked 2:3 Gallery */}
        <div className="pdp-gallery">
          <div className="pdp-thumbs" aria-label="Product thumbnails">
            {gallery.map((src, index) => (
              <button
                key={`${design.id}-thumb-${index}`}
                type="button"
                className={`pdp-thumb-btn ${index === activeImageIdx ? 'is-active' : ''}`}
                onClick={() => scrollToGalleryImage(index)}
                aria-label={`View image ${index + 1}`}
              >
                <img src={src} alt={`${design.title} thumbnail ${index + 1}`} />
              </button>
            ))}
          </div>

          <div className="pdp-images-stack">
            {gallery.map((src, index) => (
              <div
                key={`${design.id}-img-${index}`}
                ref={(el) => {
                  imageRefs.current[index] = el
                }}
                className="pdp-main-image-wrap"
              >
                <img
                  src={src}
                  alt={`${design.title} view ${index + 1}`}
                  className="pdp-main-image"
                  loading={index === 0 ? 'eager' : 'lazy'}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Sticky Info Column */}
        <div className="pdp-info-sticky">
          <h1 className="pdp-title">{design.title}</h1>
          {design.sku && <p className="pdp-sku">SKU: {design.sku}</p>}
          <p className="pdp-price">{design.price}</p>
          <p className="pdp-tax-note">{design.shipNote} · Custom tailoring available</p>

          <div className="pdp-description">
            <p>{design.fullDescription}</p>
            <div className="pdp-specs-list">
              <p className="pdp-spec-row">
                <strong>Product Material:</strong> {design.material}
              </p>
              <p className="pdp-spec-row">
                <strong>Color:</strong> {design.color}
              </p>
              <p className="pdp-spec-row">
                <strong>No. of Components:</strong> {design.components}
              </p>
              <p className="pdp-spec-row">
                <strong>Category:</strong> {design.category}
              </p>
              <p className="pdp-spec-row">
                <strong>Care Instructions:</strong> {design.care}
              </p>
            </div>
          </div>

          {/* Size Chart Trigger */}
          <button
            type="button"
            className="pdp-size-chart-trigger"
            onClick={() => setSizeChartOpen(true)}
          >
            <RulerIcon />
            <span>Size Chart</span>
          </button>

          {/* Size Selector Boxes */}
          <div>
            <span className="pdp-field-label">
              Size: <strong>{selectedSize}</strong>
            </span>
            <div className="size-swatch-list">
              {(design.sizes || ['Custom']).map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`size-swatch-btn ${selectedSize === size ? 'is-active' : ''}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity Picker */}
          <div>
            <span className="pdp-field-label">Quantity</span>
            <div className="qty-selector qty-selector-lg">
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="qty-value">{quantity}</span>
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          {/* WhatsApp Customization Callout */}
          <div className="pdp-whatsapp-note">
            <span>
              For bespoke sizing, colour edits, or expedited orders, message Niharika directly on
              WhatsApp at{' '}
              <a href={whatsAppUrl} target="_blank" rel="noreferrer">
                {siteSettings.whatsappDisplay}
              </a>
              .
            </span>
          </div>

          {/* Custom Measurement Textarea */}
          <div>
            <label htmlFor="custom-measurements" className="pdp-field-label">
              <strong>Please mention your custom measurement here.</strong>
            </label>
            <textarea
              id="custom-measurements"
              className="pdp-textarea"
              value={measurements}
              onChange={(e) => setMeasurements(e.target.value)}
              placeholder="Optional: Bust, waist, hip, height, sleeve length, or customization requests..."
            />
          </div>

          {/* Primary Actions */}
          <div className="pdp-actions-stack">
            <button
              type="button"
              className="btn btn-primary btn-full"
              onClick={() =>
                addToBag(design, { size: selectedSize, quantity, measurements })
              }
            >
              Add To Inquiry Bag
            </button>
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-dark btn-full"
            >
              Order On WhatsApp
            </a>
          </div>

          {/* Share Row */}
          <div className="pdp-share-row">
            <span>Share</span>
            <button type="button" className="pdp-share-btn" onClick={handleCopyLink}>
              {copied ? 'Link Copied' : 'Copy Link'}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${design.title} — ${window.location.href}`)}`}
              target="_blank"
              rel="noreferrer"
              className="pdp-share-btn"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Related Products Section */}
      <section className="page-section page-section--bordered">
        <div className="section-inner">
          <div className="section-header-center">
            <h2 className="section-title">You May Also Like</h2>
          </div>

          <div className="product-grid-4">
            {related.map((item) => (
              <DesignCard key={item.id} design={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Size Chart Modal */}
      {sizeChartOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Size chart"
          onMouseDown={() => setSizeChartOpen(false)}
        >
          <div className="modal-box" onMouseDown={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-corner"
              onClick={() => setSizeChartOpen(false)}
              aria-label="Close size chart"
            >
              <CloseIcon />
            </button>

            <div className="size-chart-header">
              <h2 className="section-title" style={{ fontSize: '18px' }}>
                Size Guide
              </h2>
              <div className="unit-toggle">
                <button
                  type="button"
                  className={chartUnit === 'inches' ? 'is-active' : ''}
                  onClick={() => setChartUnit('inches')}
                >
                  Inch
                </button>
                <button
                  type="button"
                  className={chartUnit === 'cm' ? 'is-active' : ''}
                  onClick={() => setChartUnit('cm')}
                >
                  CM
                </button>
              </div>
            </div>

            <table className="size-chart-table">
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Chest / Bust</th>
                  <th>Waist</th>
                  <th>Hip</th>
                  <th>Length</th>
                </tr>
              </thead>
              <tbody>
                {sizeChartData[chartUnit].map((row) => (
                  <tr key={row.size}>
                    <td>{row.size}</td>
                    <td>{row.bust}</td>
                    <td>{row.waist}</td>
                    <td>{row.hip}</td>
                    <td>{row.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p style={{ marginTop: '18px', fontSize: '15px', color: 'var(--text-color-light)' }}>
              Measurements represent standard body sizing guides. Select <strong>Custom</strong> for
              made-to-measure tailoring tailored to your exact fit.
            </p>
          </div>
        </div>
      )}
    </>
  )
}
