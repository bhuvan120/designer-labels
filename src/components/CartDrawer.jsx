import { useStore } from '../context/StoreContext.jsx'
import { getBagOrderMessage, getWhatsAppUrl } from '../utils/whatsapp.js'

function CloseIcon() {
  return (
    <svg className="header-icon-svg" viewBox="0 0 24 24" aria-hidden="true">
      <line x1="5" y1="5" x2="19" y2="19" />
      <line x1="19" y1="5" x2="5" y2="19" />
    </svg>
  )
}

export default function CartDrawer() {
  const {
    bag,
    bagOpen,
    setBagOpen,
    updateBagQuantity,
    removeFromBag,
    navigate,
    siteSettings,
  } = useStore()

  const orderUrl = getWhatsAppUrl(getBagOrderMessage(bag), siteSettings.whatsappNumber)

  return (
    <>
      <div
        className={`drawer-overlay ${bagOpen ? 'is-open' : ''}`}
        onClick={() => setBagOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`bag-drawer ${bagOpen ? 'is-open' : ''}`}
        aria-label="Inquiry bag"
        aria-hidden={!bagOpen}
      >
        <div className="bag-drawer-header">
          <h2 className="bag-drawer-title">Inquiry Bag</h2>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => setBagOpen(false)}
            aria-label="Close inquiry bag"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="bag-drawer-body">
          {bag.length === 0 ? (
            <div className="bag-empty-state">
              <p>Your inquiry bag is empty.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setBagOpen(false)
                  navigate('/products')
                }}
              >
                Explore Collection
              </button>
            </div>
          ) : (
            bag.map((item) => (
              <div key={item.key} className="bag-item">
                <a
                  href={`/products/${item.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    navigate(`/products/${item.id}`)
                  }}
                >
                  <img src={item.image} alt={item.title} className="bag-item-image" />
                </a>
                <div className="bag-item-info">
                  <div>
                    <a
                      href={`/products/${item.id}`}
                      className="bag-item-title"
                      onClick={(e) => {
                        e.preventDefault()
                        navigate(`/products/${item.id}`)
                      }}
                    >
                      {item.title}
                    </a>
                    <p className="bag-item-meta">
                      Size: {item.size} ·{' '}
                      <strong style={{ color: 'var(--heading-color)' }}>{item.price}</strong>
                    </p>
                    {item.measurements && (
                      <p className="bag-item-notes">Notes: {item.measurements}</p>
                    )}
                  </div>

                  <div className="bag-item-controls">
                    <div className="qty-selector">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateBagQuantity(item.key, -1)}
                        aria-label={`Decrease quantity for ${item.title}`}
                      >
                        −
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateBagQuantity(item.key, 1)}
                        aria-label={`Increase quantity for ${item.title}`}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="bag-remove-btn"
                      onClick={() => removeFromBag(item.key)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {bag.length > 0 && (
          <div className="bag-drawer-footer">
            <p className="bag-footer-note">
              Send your selected pieces directly to Niharika on WhatsApp for pricing &amp; tailoring.
            </p>
            <a
              href={orderUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-full"
            >
              Send Inquiry on WhatsApp
            </a>
          </div>
        )}
      </aside>
    </>
  )
}
