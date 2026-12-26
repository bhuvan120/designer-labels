import { getProductOrderMessage, getWhatsAppUrl } from '../utils/whatsapp.js'

export default function DesignerModal({ design, onClose }) {
  if (!design) return null

  const orderUrl = getWhatsAppUrl(getProductOrderMessage(design))

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <article
        className="modal-box"
        style={{ width: 'min(920px, 100%)', padding: 0, overflow: 'hidden' }}
        role="dialog"
        aria-modal="true"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close-corner"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
          <img
            src={design.image}
            alt={design.title}
            style={{ width: '100%', height: '100%', minHeight: '420px', objectFit: 'cover', objectPosition: 'center top' }}
          />
          <div style={{ padding: '42px 36px', display: 'grid', alignContent: 'center', gap: '16px' }}>
            <p className="section-subheading" style={{ marginBottom: 0 }}>
              {design.category}
            </p>
            <h2 className="pdp-title">{design.title}</h2>
            <p className="pdp-price">{design.price}</p>
            <p>{design.fullDescription}</p>
            <a className="btn btn-primary btn-full" href={orderUrl} target="_blank" rel="noreferrer">
              Order On WhatsApp
            </a>
          </div>
        </div>
      </article>
    </div>
  )
}
