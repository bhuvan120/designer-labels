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
  { key: 'Womenswear', label: 'Womenswear' },
  { key: 'Menswear', label: 'Menswear' },
  { key: 'Design Details', label: 'Design Details' },
]

export default function Home() {
  const { navigate } = useStore()
  const [activeTab, setActiveTab] = useState('Womenswear')

  const signatureGrid = useMemo(
    () => designs.filter((item) => item.featured).slice(0, 8),
    [],
  )

  const newArrivalsCarousel = useMemo(
    () => designs.filter((item) => item.isNew),
    [],
  )

  const tabbedProducts = useMemo(
    () => designs.filter((item) => item.category === activeTab).slice(0, 4),
    [activeTab],
  )

  return (
    <>
      {/* 1. Full-Bleed Hero Slideshow */}
      <Hero />

      {/* 2. Signature Pieces 4-Column Grid */}
      <section className="page-section page-section--bordered">
        <div className="section-inner">
          <div className="section-header-center">
            <h2 className="section-title">Made To Order</h2>
          </div>

          <div className="product-grid-4">
            {signatureGrid.map((design) => (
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

      {/* 3. New Arrivals Horizontal 4-Column Carousel */}
      <ProductCarousel
        designs={newArrivalsCarousel}
        subheading="New Arrivals"
        title="The Runway Edit"
        ctaLabel="View All Products"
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
              href={`/products?category=${encodeURIComponent(activeTab)}`}
              className="btn btn-primary"
              onClick={(e) => {
                e.preventDefault()
                navigate(`/products?category=${encodeURIComponent(activeTab)}`)
              }}
            >
              View All Products
            </a>
          </div>
        </div>
      </section>

      {/* 6. Collections Heritage 50/50 Split Timeline */}
      <HeritageTimeline />

      {/* 7. Runway & Studio Looks Carousel */}
      <LookbookCarousel />
    </>
  )
}
