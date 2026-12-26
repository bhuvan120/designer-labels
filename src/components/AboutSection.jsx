import { useStore } from '../context/StoreContext.jsx'

export default function AboutSection() {
  const { navigate } = useStore()

  return (
    <>
      <section className="editorial-page-hero">
        <p className="section-subheading">Our Story</p>
        <h1 className="section-title">About Niharika Badri</h1>
        <p>
          Contemporary Indian design rooted in fluid silks, sheer organza architecture, and
          made-to-order craftsmanship.
        </p>
      </section>

      <section className="about-split">
        <div className="about-emblem-card">
          <img src="/brand/niharika-badri-logo.jpeg" alt="Niharika Badri logo" />
          <p className="timeline-subtitle">Handcrafted Atelier</p>
        </div>

        <div className="about-copy">
          <p className="section-subheading" style={{ marginBottom: '-4px' }}>
            The Label
          </p>
          <h2 className="section-title" style={{ marginBottom: '6px' }}>
            Designed With Intention &amp; Form
          </h2>
          <p>
            Niharika Badri presents original womenswear, tailored menswear, and detailed garment
            development work shaped through luminous mulberry silk, bamboo cotton, Giza cotton, and
            delicate silk organza panels.
          </p>
          <p>
            Every look is finished individually with hand-placed sequin and beadwork accents,
            celebrating sculptural lines, colour harmony, and thoughtful proportion.
          </p>
          <p>
            Clients can explore the complete archive online and connect directly with Niharika to
            commission a showcased piece, request bespoke sizing, or collaborate on custom design
            projects.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '10px' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/products')}>
              Explore Collection
            </button>
            <button type="button" className="btn btn-outline-dark" onClick={() => navigate('/contact')}>
              Book A Consultation
            </button>
          </div>
        </div>
      </section>

      <section className="about-values-grid" aria-label="Label principles">
        <div className="about-value-cell">
          <h3>Signature Textiles</h3>
          <p>Mulberry silk, silk organza, bamboo cotton, and Giza cotton selected for drape and longevity.</p>
        </div>
        <div className="about-value-cell">
          <h3>Made To Order</h3>
          <p>Standard sizing from XS to XXL alongside custom made-to-measure tailoring on every garment.</p>
        </div>
        <div className="about-value-cell">
          <h3>Direct Atelier Access</h3>
          <p>Personal guidance from fabric selection to final fit directly via WhatsApp or email.</p>
        </div>
      </section>
    </>
  )
}
