import { useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import { DEFAULT_SITE_CONTENT } from '../data/siteContentDefaults.js'
import { getCustomOrderMessage, getWhatsAppUrl } from '../utils/whatsapp.js'

const initialInputs = { name: '', email: '', project: '', sample: null }

function validate(inputs) {
  const errors = {}
  if (!inputs.name.trim()) errors.name = 'Your name is required.'
  if (!inputs.project.trim()) errors.project = 'Please describe your request.'
  if (!inputs.email.trim()) {
    errors.email = 'Your email is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputs.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (!inputs.sample) errors.sample = 'Please attach a reference image.'
  return errors
}

export default function JoinSection() {
  const { siteSettings } = useStore()
  const content = { ...DEFAULT_SITE_CONTENT, ...(siteSettings?.content || {}) }
  const [inputs, setInputs] = useState(initialInputs)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (field) => (event) => {
    const value = field === 'sample' ? event.target.files?.[0] : event.target.value
    setInputs((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validation = validate(inputs)
    if (Object.keys(validation).length) {
      setErrors(validation)
      setSubmitted(false)
      return
    }
    setSubmitted(true)
    setInputs(initialInputs)
  }

  return (
    <section
      id="join"
      className="page-section--bordered"
      style={{ background: 'var(--light-background)' }}
    >
      <div className="contact-grid">
        <div className="contact-info-block">
          <p className="section-subheading" style={{ marginBottom: '-10px' }}>
            {content.contactCustomSubheading}
          </p>
          <h2 className="section-title">{content.contactCustomTitle}</h2>
          <p style={{ color: 'var(--text-color-light)' }}>{content.contactCustomText}</p>
          <div className="contact-detail-list">
            <div className="contact-detail-item">• Product purchase inquiries</div>
            <div className="contact-detail-item">• Custom outfit commissions</div>
            <div className="contact-detail-item">• Runway &amp; styling collaborations</div>
          </div>
          <div>
            <a
              className="btn btn-primary"
              href={getWhatsAppUrl(getCustomOrderMessage(), siteSettings.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
            >
              Order On WhatsApp
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="prestige-form" noValidate>
          <div className="form-row-2">
            <label className="form-field">
              <span>Name</span>
              <input
                className="form-input"
                value={inputs.name}
                onChange={handleChange('name')}
                placeholder="Your name"
              />
              {errors.name && <small className="form-error">{errors.name}</small>}
            </label>
            <label className="form-field">
              <span>Email</span>
              <input
                className="form-input"
                value={inputs.email}
                onChange={handleChange('email')}
                placeholder="you@email.com"
                type="email"
              />
              {errors.email && <small className="form-error">{errors.email}</small>}
            </label>
          </div>

          <label className="form-field">
            <span>What Do You Need?</span>
            <input
              className="form-input"
              value={inputs.project}
              onChange={handleChange('project')}
              placeholder="Custom silhouette, size tailoring, or design work"
            />
            {errors.project && <small className="form-error">{errors.project}</small>}
          </label>

          <label className="form-file-box">
            <span
              style={{
                fontFamily: 'var(--heading-font)',
                fontSize: '12px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
              }}
            >
              Upload Reference Image
            </span>
            <input type="file" accept="image/*" onChange={handleChange('sample')} />
            {inputs.sample && (
              <em style={{ fontSize: '14px', color: 'var(--text-color-light)' }}>
                Selected: {inputs.sample.name}
              </em>
            )}
            {errors.sample && <small className="form-error">{errors.sample}</small>}
          </label>

          {submitted && (
            <p className="form-success">
              Request received. Niharika will review your reference and be in touch soon.
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-full">
            Send Request
          </button>
        </form>
      </div>
    </section>
  )
}
