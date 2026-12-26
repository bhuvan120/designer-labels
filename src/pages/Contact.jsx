import ContactSection from '../components/ContactSection.jsx'
import JoinSection from '../components/JoinSection.jsx'

export default function Contact() {
  return (
    <>
      <section className="editorial-page-hero">
        <p className="section-subheading">Get In Touch</p>
        <h1 className="section-title">Contact &amp; Custom Orders</h1>
        <p>
          For piece inquiries, bespoke sizing, or fashion design collaborations, reach out directly.
        </p>
      </section>
      <ContactSection />
      <JoinSection />
    </>
  )
}
