import { useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import {
  getCustomOrderMessage,
  getWhatsAppUrl,
} from '../utils/whatsapp.js'

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M4.5 19.5 5.7 15.4a7.2 7.2 0 1 1 2.9 2.9l-4.1 1.2Z" />
      <path d="M9.4 9.1c.2-.4.4-.4.7-.4h.4c.2 0 .4.1.5.4l.5 1.2c.1.2.1.4-.1.5l-.4.4c-.1.1-.2.3 0 .5.4.7 1 1.3 1.8 1.8.2.1.4.1.5-.1l.5-.6c.2-.2.4-.2.6-.1l1.2.6c.2.1.4.3.4.5 0 .4-.2.9-.5 1.2-.4.3-1.1.4-1.9.2-1.6-.4-3.4-1.9-4.3-3.4-.4-.8-.7-1.5-.6-2.1 0-.2.1-.4.3-.6Z" />
    </svg>
  )
}

export default function Footer() {
  const { navigate, siteSettings } = useStore()
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleLink = (event, href) => {
    event.preventDefault()
    navigate(href)
  }

  const handleSubscribe = (event) => {
    event.preventDefault()
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return
    }
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <a
            href="/"
            className="footer-brand-lockup"
            onClick={(e) => handleLink(e, '/')}
            aria-label="Niharika Badri home"
          >
            <span className="logo-crop logo-crop--footer">
              <img
                src="/brand/niharika-badri-logo.jpeg"
                alt="Niharika Badri logo"
                className="footer-logo-mark"
              />
            </span>
            <span className="footer-brand-wordmark">Niharika Badri</span>
          </a>
          <h3 className="footer-heading">About The Brand</h3>
          <p className="footer-about-text">
            Wearable stories, crafted in India. Label by Niharika Badri creates limited-edition
            contemporary designer wear — from Parnika floral sarees and Luminous Tides glow-in-the-dark
            Chanderi silk to tailored menswear, kidswear, and Kala by Niharika silk scarves.
          </p>
          <div className="footer-socials">
            <a
              href={siteSettings.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="footer-social-link"
              aria-label="Instagram"
            >
              <InstagramIcon />
            </a>
            <a
              href={getWhatsAppUrl(getCustomOrderMessage(), siteSettings.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
              className="footer-social-link"
              aria-label="WhatsApp"
            >
              <WhatsAppIcon />
            </a>
          </div>
        </div>

        <div>
          <h3 className="footer-heading">Footer Menu</h3>
          <nav className="footer-menu-list" aria-label="Footer navigation">
            <a href="/products" className="footer-menu-link" onClick={(e) => handleLink(e, '/products')}>
              All Collections
            </a>
            <a
              href="/products?category=Sarees"
              className="footer-menu-link"
              onClick={(e) => handleLink(e, '/products?category=Sarees')}
            >
              Sarees (Parnika)
            </a>
            <a
              href="/products?q=Luminous%20Tides"
              className="footer-menu-link"
              onClick={(e) => handleLink(e, '/products?q=Luminous%20Tides')}
            >
              Luminous Tides
            </a>
            <a
              href="/products?category=Womenswear"
              className="footer-menu-link"
              onClick={(e) => handleLink(e, '/products?category=Womenswear')}
            >
              Womenswear
            </a>
            <a
              href="/products?category=Menswear"
              className="footer-menu-link"
              onClick={(e) => handleLink(e, '/products?category=Menswear')}
            >
              Menswear
            </a>
            <a
              href="/products?category=Kidswear"
              className="footer-menu-link"
              onClick={(e) => handleLink(e, '/products?category=Kidswear')}
            >
              Kidswear
            </a>
            <a
              href="/products?category=Accessories"
              className="footer-menu-link"
              onClick={(e) => handleLink(e, '/products?category=Accessories')}
            >
              Silk Scarves
            </a>
            <a href="/about" className="footer-menu-link" onClick={(e) => handleLink(e, '/about')}>
              Our Story
            </a>
            <a href="/contact" className="footer-menu-link" onClick={(e) => handleLink(e, '/contact')}>
              Contact
            </a>
          </nav>
        </div>

        <div>
          <h3 className="footer-heading">Newsletter</h3>
          <p className="footer-newsletter-copy">
            Subscribe to receive updates, private trunk show invites, and access to new edits.
          </p>
          <form className="footer-newsletter-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              className="footer-newsletter-input"
              placeholder="Enter your email address"
              aria-label="Email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setSubscribed(false)
              }}
              required
            />
            <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
              Subscribe
            </button>
            {subscribed && (
              <p style={{ fontSize: '15px', color: 'var(--heading-color)' }}>
                Thank you for subscribing to Niharika Badri.
              </p>
            )}
          </form>
        </div>
      </div>

      <div className="footer-aside">
        <a
          href="/"
          className="footer-copyright"
          onClick={(e) => handleLink(e, '/')}
        >
          © Niharika Badri
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
          <a
            href="/admin"
            className="footer-copyright"
            onClick={(e) => handleLink(e, '/admin')}
            style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '2px' }}
          >
            Admin
          </a>
          <span className="footer-copyright">Handcrafted &amp; Made To Order</span>
        </div>
      </div>
    </footer>
  )
}
