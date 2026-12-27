import { useStore } from '../context/StoreContext.jsx'
import { DEFAULT_SITE_CONTENT } from '../data/siteContentDefaults.js'

export default function AboutSection() {
  const { navigate, siteSettings } = useStore()
  const content = { ...DEFAULT_SITE_CONTENT, ...(siteSettings?.content || {}) }

  return (
    <>
      <section className="editorial-page-hero">
        <p className="section-subheading">{content.aboutHeroSubheading}</p>
        <h1 className="section-title">{content.aboutHeroTitle}</h1>
        <p>{content.aboutHeroSubtitle}</p>
      </section>

      <section className="about-split">
        <div className="about-emblem-card">
          <img src="/brand/niharika-badri-logo.jpeg" alt="Niharika Badri logo" />
          <p className="timeline-subtitle">Label by Niharika Badri</p>
        </div>

        <div className="about-copy">
          <p className="section-subheading" style={{ marginBottom: '-4px' }}>
            {content.aboutBrandSubheading}
          </p>
          <h2 className="section-title" style={{ marginBottom: '6px' }}>
            {content.aboutBrandTitle}
          </h2>
          {content.aboutParagraph1 && <p>{content.aboutParagraph1}</p>}
          {content.aboutParagraph2 && <p>{content.aboutParagraph2}</p>}
          {content.aboutParagraph3 && <p>{content.aboutParagraph3}</p>}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '10px' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/products')}>
              Explore Collection
            </button>
            <a
              href={siteSettings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-dark"
            >
              Follow {siteSettings.instagramHandle}
            </a>
          </div>
        </div>
      </section>

      <section className="about-values-grid" aria-label="Collection pillars">
        <div className="about-value-cell">
          <h3>{content.aboutPillar1Title}</h3>
          <p>{content.aboutPillar1Text}</p>
        </div>
        <div className="about-value-cell">
          <h3>{content.aboutPillar2Title}</h3>
          <p>{content.aboutPillar2Text}</p>
        </div>
        <div className="about-value-cell">
          <h3>{content.aboutPillar3Title}</h3>
          <p>{content.aboutPillar3Text}</p>
        </div>
      </section>

      <section
        className="page-section page-section--bordered"
        style={{ background: 'var(--light-background)' }}
      >
        <div className="section-inner" style={{ maxWidth: '920px', textAlign: 'center' }}>
          <p className="section-subheading">{content.aboutAtelierSubheading}</p>
          <h2 className="section-title" style={{ marginBottom: '20px' }}>
            {content.aboutAtelierTitle}
          </h2>
          <p style={{ color: 'var(--text-color)', fontSize: '18px', lineHeight: 1.8 }}>
            {content.aboutAtelierText}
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
