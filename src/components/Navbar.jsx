import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import designs from '../data/designs.js'
import {
  INSTAGRAM_URL,
  getCustomOrderMessage,
  getWhatsAppUrl,
} from '../utils/whatsapp.js'

const ANNOUNCEMENTS = [
  {
    text: 'NEW LAUNCH: PARNIKA — WHISPERS OF NATURE SAREE COLLECTION',
    href: '/products?category=Sarees',
  },
  {
    text: 'LUMINOUS TIDES: GLOW-IN-THE-DARK CHANDERI SILK · LIMITED PIECES',
    href: '/products?q=Luminous%20Tides',
  },
  {
    text: 'WEARABLE STORIES, CRAFTED IN INDIA · CUSTOM SIZING AVAILABLE',
    href: '/products',
  },
]

const NAV_ITEMS = [
  { label: 'New Arrivals', href: '/products' },
  { label: 'Sarees', href: '/products?category=Sarees' },
  {
    label: 'Women',
    children: [
      { label: 'All Womenswear', href: '/products?category=Womenswear' },
      { label: 'Parnika Floral Saree', href: '/products/parnika-floral-saree' },
      { label: 'Jellyfish Radium Saree', href: '/products/luminous-jellyfish-saree' },
      { label: 'Sea Turtle Glow Coord', href: '/products/luminous-turtle-coord' },
      { label: 'Jellyfish Glow Coord', href: '/products/luminous-jellyfish-coord' },
      { label: 'Azure Wave Set', href: '/products/azure-wave-set' },
      { label: 'Mulberry Stream Dress', href: '/products/mulberry-stream-dress' },
      { label: 'Mosaic Silk Dress', href: '/products/mosaic-silk-dress' },
    ],
  },
  {
    label: 'Men',
    children: [
      { label: 'All Menswear', href: '/products?category=Menswear' },
      { label: 'Curve Line Menswear', href: '/products/curve-line-menswear' },
      { label: 'Teal Line Coord', href: '/products/teal-line-coord' },
      { label: 'Aqua Cargo Coord', href: '/products/aqua-cargo-coord' },
    ],
  },
  {
    label: 'Kidswear',
    children: [
      { label: 'All Kidswear', href: '/products?category=Kidswear' },
      { label: 'Jellyfish Tiered Frock', href: '/products/luminous-kids-frock' },
      { label: 'Jellyfish Boy’s Kurta Set', href: '/products/luminous-kids-kurta' },
    ],
  },
  {
    label: 'Shop By Collection',
    children: [
      { label: 'Parnika — Sarees', href: '/products?q=Parnika' },
      { label: 'Luminous Tides', href: '/products?q=Luminous%20Tides' },
      { label: 'Kala by Niharika', href: '/products?q=Kala' },
      { label: 'Azure Wave', href: '/products?q=Azure%20Wave' },
      { label: 'Mulberry Stream', href: '/products?q=Mulberry%20Stream' },
      { label: 'Mosaic Silk', href: '/products?q=Mosaic%20Silk' },
      { label: 'Curve Line', href: '/products?q=Curve%20Line' },
      { label: 'Teal Line', href: '/products?q=Teal%20Line' },
      { label: 'Aqua Cargo', href: '/products?q=Aqua%20Cargo' },
    ],
  },
  { label: 'Silk Scarves', href: '/products?category=Accessories' },
  { label: 'Design Details', href: '/products?category=Design%20Details' },
  { label: 'Our Story', href: '/about' },
  { label: 'Contact & Custom Orders', href: '/contact' },
]

function HamburgerIcon() {
  return (
    <svg className="header-hamburger-svg" viewBox="0 0 24 16" aria-hidden="true">
      <line x1="0" y1="1.5" x2="24" y2="1.5" />
      <line x1="0" y1="8" x2="24" y2="8" />
      <line x1="0" y1="14.5" x2="24" y2="14.5" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg className="header-icon-svg" viewBox="0 0 24 24" aria-hidden="true">
      <line x1="5" y1="5" x2="19" y2="19" />
      <line x1="19" y1="5" x2="5" y2="19" />
    </svg>
  )
}

function AccountIcon() {
  return (
    <svg className="header-icon-svg" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c0-3.8 3.4-6.5 7.5-6.5s7.5 2.7 7.5 6.5" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg className="header-icon-svg" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.8" />
      <line x1="16" y1="16" x2="20.5" y2="20.5" />
    </svg>
  )
}

function BagIcon() {
  return (
    <svg className="header-icon-svg" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 7h14l1 13H4L5 7Z" />
      <path d="M8.5 7a3.5 3.5 0 0 1 7 0" />
    </svg>
  )
}

export default function Navbar() {
  const {
    navigate,
    bagCount,
    menuOpen,
    setMenuOpen,
    searchOpen,
    setSearchOpen,
    setBagOpen,
  } = useStore()

  const [announcementIdx, setAnnouncementIdx] = useState(0)
  const [expandedGroup, setExpandedGroup] = useState('Women')
  const [query, setQuery] = useState('')
  const searchInputRef = useRef(null)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnnouncementIdx((idx) => (idx + 1) % ANNOUNCEMENTS.length)
    }, 5200)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => {
        searchInputRef.current?.focus()
      }, 60)
    }
  }, [searchOpen])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setSearchOpen(false)
        setBagOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setMenuOpen, setSearchOpen, setBagOpen])

  const searchMatches = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) {
      return designs.filter((item) => item.featured).slice(0, 4)
    }
    return designs
      .filter((item) => {
        const haystack = [
          item.title,
          item.category,
          item.collection,
          item.material,
          item.color,
          item.shortDescription,
        ]
          .join(' ')
          .toLowerCase()
        return haystack.includes(trimmed)
      })
      .slice(0, 4)
  }, [query])

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products')
  }

  const handleNavClick = (event, href) => {
    event.preventDefault()
    navigate(href)
  }

  const activeAnnouncement = ANNOUNCEMENTS[announcementIdx]

  return (
    <>
      {/* Announcement Bar */}
      <div className="announcement-bar" role="region" aria-label="Announcements">
        <a
          href={activeAnnouncement.href}
          className="announcement-bar-link"
          onClick={(e) => handleNavClick(e, activeAnnouncement.href)}
        >
          {activeAnnouncement.text}
        </a>
      </div>

      {/* Sticky Header */}
      <header className="site-header-wrapper">
        <div className="site-header">
          <div className="header-flex-left">
            <button
              type="button"
              className="header-icon-btn"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
            >
              <HamburgerIcon />
            </button>
          </div>

          <a
            href="/"
            className="header-logo-link"
            onClick={(e) => handleNavClick(e, '/')}
            aria-label="Niharika Badri home"
          >
            <span className="logo-crop logo-crop--header">
              <img
                src="/brand/niharika-badri-logo.jpeg"
                alt=""
                aria-hidden="true"
                className="header-logo-mark"
              />
            </span>
            <span className="header-wordmark">Niharika Badri</span>
          </a>

          <div className="header-flex-right">
            <a
              href="/contact"
              className="header-icon-btn"
              onClick={(e) => handleNavClick(e, '/contact')}
              aria-label="Contact and custom orders"
              title="Custom Orders & Contact"
            >
              <AccountIcon />
            </a>
            <button
              type="button"
              className="header-icon-btn"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label="Toggle search"
              aria-expanded={searchOpen}
            >
              <SearchIcon />
            </button>
            <button
              type="button"
              className="header-icon-btn"
              onClick={() => setBagOpen(true)}
              aria-label={`Open inquiry bag (${bagCount} items)`}
            >
              <BagIcon />
              {bagCount > 0 && <span className="header-bag-dot">{bagCount}</span>}
            </button>
          </div>
        </div>

        {/* Full-Width Predictive Search Overlay */}
        <div
          className={`search-overlay-panel ${searchOpen ? 'is-open' : ''}`}
          role="dialog"
          aria-label="Search collection"
          aria-hidden={!searchOpen}
        >
          <div className="search-overlay-inner">
            <form className="search-overlay-form" onSubmit={handleSearchSubmit}>
              <SearchIcon />
              <input
                ref={searchInputRef}
                type="search"
                className="search-overlay-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pieces, silks, edits..."
                aria-label="Search pieces"
              />
              <button
                type="button"
                className="search-overlay-close"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <CloseIcon />
              </button>
            </form>

            <div className="search-results-grid-wrap">
              <div>
                <p className="search-suggestions-title">Quick Links</p>
                <div className="search-suggestions-list">
                  <button type="button" onClick={() => navigate('/products?q=Parnika')}>
                    Parnika Sarees
                  </button>
                  <button type="button" onClick={() => navigate('/products?q=Luminous%20Tides')}>
                    Luminous Tides (Glow Edit)
                  </button>
                  <button type="button" onClick={() => navigate('/products?category=Kidswear')}>
                    Kidswear Edit
                  </button>
                  <button type="button" onClick={() => navigate('/products?category=Womenswear')}>
                    Womenswear Edit
                  </button>
                  <button type="button" onClick={() => navigate('/products?category=Menswear')}>
                    Menswear Edit
                  </button>
                  <button type="button" onClick={() => navigate('/products?category=Accessories')}>
                    Kala by Niharika Scarves
                  </button>
                </div>
              </div>

              <div>
                <p className="search-suggestions-title">
                  {query.trim() ? `Matches for "${query.trim()}"` : 'Popular Pieces'}
                </p>
                {searchMatches.length > 0 ? (
                  <div className="search-preview-products">
                    {searchMatches.map((item) => (
                      <a
                        key={item.id}
                        href={`/products/${item.id}`}
                        className="search-preview-card"
                        onClick={(e) => handleNavClick(e, `/products/${item.id}`)}
                      >
                        <div className="search-preview-thumb">
                          <img src={item.image} alt={item.title} />
                        </div>
                        <p className="search-preview-name">{item.title}</p>
                        <p className="search-preview-meta">{item.category}</p>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-color-light)' }}>
                    No pieces matched your search. Try searching for Silk, Dress, or Menswear.
                  </p>
                )}

                <div className="search-view-all-row">
                  <a
                    href={query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products'}
                    className="text-link-underline"
                    onClick={(e) =>
                      handleNavClick(
                        e,
                        query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products',
                      )
                    }
                  >
                    View All Results
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Search Backdrop */}
      <div
        className={`search-overlay-backdrop ${searchOpen ? 'is-open' : ''}`}
        onClick={() => setSearchOpen(false)}
        aria-hidden="true"
      />

      {/* Left Burgundy Navigation Drawer Backdrop */}
      <div
        className={`drawer-overlay ${menuOpen ? 'is-open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Left Burgundy Navigation Drawer */}
      <aside
        className={`nav-drawer ${menuOpen ? 'is-open' : ''}`}
        aria-label="Main navigation"
        aria-hidden={!menuOpen}
      >
        <div className="nav-drawer-header">
          <div className="nav-drawer-brand-wrap">
            <span className="logo-crop logo-crop--drawer">
              <img
                src="/brand/niharika-badri-logo.jpeg"
                alt="Niharika Badri logo"
                className="nav-drawer-logo-mark"
              />
            </span>
            <span className="nav-drawer-brand">Niharika Badri</span>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="nav-drawer-body">
          {NAV_ITEMS.map((item) => {
            if (item.children) {
              const isExpanded = expandedGroup === item.label
              return (
                <div key={item.label} className="nav-drawer-item">
                  <button
                    type="button"
                    className="nav-drawer-trigger"
                    onClick={() => setExpandedGroup(isExpanded ? '' : item.label)}
                    aria-expanded={isExpanded}
                  >
                    <span>{item.label}</span>
                    <span>{isExpanded ? '−' : '+'}</span>
                  </button>
                  {isExpanded && (
                    <div className="nav-drawer-sublist">
                      {item.children.map((sub) => (
                        <a
                          key={sub.href}
                          href={sub.href}
                          className="nav-drawer-sublink"
                          onClick={(e) => handleNavClick(e, sub.href)}
                        >
                          {sub.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )
            }

            return (
              <div key={item.label} className="nav-drawer-item">
                <a
                  href={item.href}
                  className="nav-drawer-link"
                  onClick={(e) => handleNavClick(e, item.href)}
                >
                  {item.label}
                </a>
              </div>
            )
          })}
        </nav>

        <div className="nav-drawer-footer">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            className="nav-drawer-social"
          >
            Instagram
          </a>
          <a
            href={getWhatsAppUrl(getCustomOrderMessage())}
            target="_blank"
            rel="noreferrer"
            className="nav-drawer-social"
          >
            WhatsApp
          </a>
        </div>
      </aside>
    </>
  )
}
