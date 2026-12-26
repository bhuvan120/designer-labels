import { useMemo, useState } from 'react'
import Hero from '../components/Hero.jsx'
import DesignCard from '../components/DesignCard.jsx'
import ProductCarousel from '../components/ProductCarousel.jsx'
import EditorialGrid from '../components/EditorialGrid.jsx'
import HeritageTimeline from '../components/HeritageTimeline.jsx'
import LookbookCarousel from '../components/LookbookCarousel.jsx'
import designs from '../data/designs.js'
import { useStore } from '../context/StoreContext.jsx'

const FEATURED_TABS = [
  { key: 'Luminous Tides', label: 'Luminous Tides', isCollection: true },
  { key: 'Sarees', label: 'Sarees', isCollection: false },
  { key: 'Womenswear', label: 'Womenswear', isCollection: false },
  { key: 'Menswear', label: 'Menswear', isCollection: false },
  { key: 'Kidswear', label: 'Kidswear', isCollection: false },
]

export default function Home() {
  const { navigate } = useStore()
  const [activeTab, setActiveTab] = useState('Luminous Tides')

  const latestLaunchGrid = useMemo(
    () => designs.filter((item) => item.featured).slice(0, 8),
    [],
  )

  const newArrivalsCarousel = useMemo(
    () => designs.filter((item) => item.isNew),
    [],
  )

  const activeTabConfig =
    FEATURED_TABS.find((tab) => tab.key === activeTab) || FEATURED_TABS[0]

  const tabbedProducts = useMemo(() => {
    const matches = activeTabConfig.isCollection
      ? designs.filter((item) => item.collection === activeTabConfig.key)
      : designs.filter((item) => item.category === activeTabConfig.key)
    return matches.slice(0, 4)
  }, [activeTabConfig])

  const tabbedCtaHref = activeTabConfig.isCollection
    ? `/products?q=${encodeURIComponent(activeTabConfig.key)}`
    : `/products?category=${encodeURIComponent(activeTabConfig.key)}`

  return (
    <>
      {/* 1. Full-Bleed Hero Slideshow */}
      <Hero />

      {/* 2. Latest Releases & Signature Pieces 4-Column Grid */}
      <section className="page-section page-section--bordered">
        <div className="section-inner">
          <div className="section-header-center">
            <p className="section-subheading">Wearable Stories, Crafted In India</p>
            <h2 className="section-title">Latest Releases</h2>
          </div>

          <div className="product-grid-4">
            {latestLaunchGrid.map((design) => (
              <DesignCard key={design.id} design={design} />
            ))}
          </div>

          <div className="section-action-center">
            <a
              href="/products"
              className="btn btn-primary"
              onClick={(e) => {
                e.preventDefault()
                navigate('/products')
              }}
            >
              View All Products
            </a>
          </div>
        </div>
      </section>

      {/* 3. New From Instagram Horizontal 4-Column Carousel */}
      <ProductCarousel
        designs={newArrivalsCarousel}
        subheading="Fresh From Instagram"
        title="Parnika & Luminous Tides"
        ctaLabel="View All New Arrivals"
        ctaHref="/products"
      />

      {/* 4. Edge-to-Edge 3-Column Editorial Collection List */}
      <EditorialGrid />

      {/* 5. Tabbed Featured Collection Grid */}
      <section className="page-section page-section--bordered">
        <div className="section-inner">
          <div className="section-header-center">
            <p className="section-subheading">Featured Collection</p>
            <div className="section-tabs" role="tablist" aria-label="Collection edits">
              {FEATURED_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  className={`section-tab-btn ${activeTab === tab.key ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="product-grid-4">
            {tabbedProducts.map((design) => (
              <DesignCard key={design.id} design={design} />
            ))}
          </div>

          <div className="section-action-center">
            <a
              href={tabbedCtaHref}
              className="btn btn-primary"
              onClick={(e) => {
                e.preventDefault()
                navigate(tabbedCtaHref)
              }}
            >
              View All Products
            </a>
          </div>
        </div>
      </section>

      {/* 6. Collections Heritage 50/50 Split Timeline */}
      <HeritageTimeline />

      {/* 7. Lookbook Carousel */}
      <LookbookCarousel />
    </>
  )
}
