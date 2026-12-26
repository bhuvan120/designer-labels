import { useStore } from '../context/StoreContext.jsx'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../utils/whatsapp.js'

export default function AboutSection() {
  const { navigate } = useStore()

  return (
    <>
      <section className="editorial-page-hero">
        <p className="section-subheading">Our Story</p>
        <h1 className="section-title">Wearable Stories, Crafted In India</h1>
        <p>
          Contemporary designer wear created in limited editions — where imagination meets
          individuality and timeless craft.
        </p>
      </section>

      <section className="about-split">
        <div className="about-emblem-card">
          <img src="/brand/niharika-badri-logo.jpeg" alt="Niharika Badri logo" />
          <p className="timeline-subtitle">Label by Niharika Badri</p>
        </div>

        <div className="about-copy">
          <p className="section-subheading" style={{ marginBottom: '-4px' }}>
            The Label
          </p>
          <h2 className="section-title" style={{ marginBottom: '6px' }}>
            Designed With Imagination. Created To Stand Apart.
          </h2>
          <p>
            Label by Niharika Badri crafts contemporary Indian clothing rooted in storytelling,
            luminous natural silks, and imaginative surface artistry. Each limited-edition piece is
            designed to feel personal — whether worn under daylight or softly glowing after dusk.
          </p>
          <p>
            From the contemporary floral sarees of <strong>Parnika — Whispers of Nature</strong> to
            the deep-sea radium embroidery of <strong>Luminous Tides</strong> (spanning pure
            Chanderi silk sarees, women’s coords, and kidswear), every silhouette balances poetry
            with thoughtful tailoring.
          </p>
          <p>
            Alongside the main label, Niharika collaborates with her art-to-wear sister label{' '}
            <strong>Kala by Niharika</strong> (<em>@_kala_by_niharika</em>) — translating original
            paintings from canvas onto limited-edition pure silk scarves.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '10px' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/products')}>
              Explore Collection
            </button>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-dark"
            >
              Follow {INSTAGRAM_HANDLE}
            </a>
          </div>
        </div>
      </section>

      <section className="about-values-grid" aria-label="Collection pillars">
        <div className="about-value-cell">
          <h3>Parnika — Sarees</h3>
          <p>
            Whispers of Nature: earthy mustard, ivory, and deep emerald green sarees detailed with
            delicate floral artistry.
          </p>
        </div>
        <div className="about-value-cell">
          <h3>Luminous Tides</h3>
          <p>
            Pure Chanderi silk pieces featuring pearl accents and glow-in-the-dark radium jellyfish
            and sea turtle embroidery.
          </p>
        </div>
        <div className="about-value-cell">
          <h3>Kala By Niharika</h3>
          <p>
            From canvas to silk — limited-edition 20 × 20&quot; wearable artwork scarves uniting fine
            art and slow fashion.
          </p>
        </div>
      </section>

      <section
        className="page-section page-section--bordered"
        style={{ background: 'var(--light-background)' }}
      >
        <div className="section-inner" style={{ maxWidth: '920px', textAlign: 'center' }}>
          <p className="section-subheading">Craft &amp; Atelier</p>
          <h2 className="section-title" style={{ marginBottom: '20px' }}>
            From Runway Archive To Custom Commissions
          </h2>
          <p style={{ color: 'var(--text-color)', fontSize: '18px', lineHeight: 1.8 }}>
            Every garment is thoughtfully crafted in limited quantities across mulberry silk, pure
            Chanderi silk, silk organza, bamboo cotton, and Giza cotton. Standard sizing (XS–XXL) and
            made-to-measure custom tailoring are available on order directly via WhatsApp or
            Instagram DM.
          </p>
          <div style={{ marginTop: '28px' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/contact')}
            >
              Commission A Custom Piece
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
