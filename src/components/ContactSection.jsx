import { useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import { DEFAULT_SITE_CONTENT } from '../data/siteContentDefaults.js'
import {
  getCustomOrderMessage,
  getWhatsAppUrl,
} from '../utils/whatsapp.js'

const initialFields = { name: '', email: '', message: '' }

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Please enter your name.'
  if (!values.email.trim()) {
    errors.email = 'Please enter your email.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (!values.message.trim()) errors.message = 'Please leave a message.'
  return errors
}

export default function ContactSection() {
  const { siteSettings } = useStore()
  const content = { ...DEFAULT_SITE_CONTENT, ...(siteSettings?.content || {}) }
  const [fields, setFields] = useState(initialFields)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (field) => (event) => {
    setFields((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validation = validate(fields)
    if (Object.keys(validation).length) {
      setErrors(validation)
      setSubmitted(false)
      return
    }
    setSubmitted(true)
    setFields(initialFields)
  }

  return (
    <section id="contact" className="contact-grid">
      <div className="contact-info-block">
        <p className="section-subheading" style={{ marginBottom: '-10px' }}>
          {content.contactInfoSubheading}
        </p>
        <h2 className="section-title">{content.contactInfoTitle}</h2>
        <p style={{ color: 'var(--text-color-light)' }}>{content.contactInfoText}</p>

        <div className="contact-detail-list">
          <div className="contact-detail-item">
            <strong style={{ minWidth: '92px' }}>WhatsApp</strong>
            <a
              href={getWhatsAppUrl(getCustomOrderMessage(), siteSettings.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
            >
              {siteSettings.whatsappDisplay}
            </a>
          </div>
          <div className="contact-detail-item">
            <strong style={{ minWidth: '92px' }}>Instagram</strong>
            <a href={siteSettings.instagramUrl} target="_blank" rel="noreferrer">
              {siteSettings.instagramHandle}
            </a>
          </div>
          <div className="contact-detail-item">
            <strong style={{ minWidth: '92px' }}>Orders</strong>
            <span>Made to order · Custom sizing available</span>
          </div>
        </div>

        <div>
          <a
            href={getWhatsAppUrl(getCustomOrderMessage(), siteSettings.whatsappNumber)}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline-dark"
          >
            Chat On WhatsApp
          </a>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="prestige-form" noValidate>
        <div className="form-row-2">
          <label className="form-field" htmlFor="contact-name">
            <span>Name</span>
            <input
              id="contact-name"
              className="form-input"
              value={fields.name}
              onChange={handleChange('name')}
              placeholder="Your full name"
              type="text"
            />
            {errors.name && <small className="form-error">{errors.name}</small>}
          </label>

          <label className="form-field" htmlFor="contact-email">
            <span>Email</span>
            <input
              id="contact-email"
              className="form-input"
              value={fields.email}
              onChange={handleChange('email')}
              placeholder="you@email.com"
              type="email"
            />
            {errors.email && <small className="form-error">{errors.email}</small>}
          </label>
        </div>

        <label className="form-field" htmlFor="contact-message">
          <span>Message</span>
          <textarea
            id="contact-message"
            className="form-textarea"
            value={fields.message}
            onChange={handleChange('message')}
            placeholder="Share which piece, occasion, or custom idea you have in mind..."
          />
          {errors.message && <small className="form-error">{errors.message}</small>}
        </label>

        {submitted && (
          <p className="form-success">
            Thank you. Your inquiry has been noted and Niharika will respond shortly.
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-full">
          Send Message
        </button>
      </form>
    </section>
  )
}
