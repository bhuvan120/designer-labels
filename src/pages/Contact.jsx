import ContactSection from '../components/ContactSection.jsx'
import JoinSection from '../components/JoinSection.jsx'
import { useStore } from '../context/StoreContext.jsx'
import { DEFAULT_SITE_CONTENT } from '../data/siteContentDefaults.js'

export default function Contact() {
  const { siteSettings } = useStore()
  const content = { ...DEFAULT_SITE_CONTENT, ...(siteSettings?.content || {}) }

  return (
    <>
      <section className="editorial-page-hero">
        <p className="section-subheading">{content.contactHeroSubheading}</p>
        <h1 className="section-title">{content.contactHeroTitle}</h1>
        <p>{content.contactHeroSubtitle}</p>
      </section>
      <ContactSection />
      <JoinSection />
    </>
  )
}
