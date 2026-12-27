import { useEffect, useMemo, useRef, useState } from 'react'
import DesignCard from '../components/DesignCard.jsx'
import { filterColors, sizeOptions } from '../data/designs.js'
import { useStore } from '../context/StoreContext.jsx'

const SORT_OPTIONS = [
  { key: 'featured', label: 'Featured' },
  { key: 'title-asc', label: 'Alphabetically, A-Z' },
  { key: 'title-desc', label: 'Alphabetically, Z-A' },
  { key: 'womens-first', label: 'Womenswear First' },
  { key: 'mens-first', label: 'Menswear First' },
]

const CATEGORIES = ['Sarees', 'Womenswear', 'Menswear', 'Kidswear', 'Accessories', 'Design Details']
const AVAILABILITIES = [
  'Made to order',
  'Dispatches in 7 days',
  'Custom order',
  'Runway piece',
  'Design reference',
]

function normalizeSearch(value) {
  return value
    .toLowerCase()
    .replace(/\bwomens?\s+wear\b/g, 'womenswear')
    .replace(/\bmens?\s+wear\b/g, 'menswear')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function Grid2Icon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="0" y="0" width="6.5" height="6.5" />
      <rect x="9.5" y="0" width="6.5" height="6.5" />
      <rect x="0" y="9.5" width="6.5" height="6.5" />
      <rect x="9.5" y="9.5" width="6.5" height="6.5" />
    </svg>
  )
}

function Grid4Icon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="0" y="0" width="2.8" height="2.8" />
      <rect x="4.4" y="0" width="2.8" height="2.8" />
      <rect x="8.8" y="0" width="2.8" height="2.8" />
      <rect x="13.2" y="0" width="2.8" height="2.8" />
      <rect x="0" y="4.4" width="2.8" height="2.8" />
      <rect x="4.4" y="4.4" width="2.8" height="2.8" />
      <rect x="8.8" y="4.4" width="2.8" height="2.8" />
      <rect x="13.2" y="4.4" width="2.8" height="2.8" />
      <rect x="0" y="8.8" width="2.8" height="2.8" />
      <rect x="4.4" y="8.8" width="2.8" height="2.8" />
      <rect x="8.8" y="8.8" width="2.8" height="2.8" />
      <rect x="13.2" y="8.8" width="2.8" height="2.8" />
      <rect x="0" y="13.2" width="2.8" height="2.8" />
      <rect x="4.4" y="13.2" width="2.8" height="2.8" />
      <rect x="8.8" y="13.2" width="2.8" height="2.8" />
      <rect x="13.2" y="13.2" width="2.8" height="2.8" />
    </svg>
  )
}

function ChevronDown() {
  return (
    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <polyline points="1 1 5 5 9 1" />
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

export default function Collections() {
  const { search, navigate, catalog: designs } = useStore()
  const params = useMemo(() => new URLSearchParams(search), [search])
  const urlCategory = params.get('category') || ''
  const urlAvailability = params.get('availability') || ''
  const urlQuery = (params.get('q') || '').trim()

  const [selectedCategories, setSelectedCategories] = useState(
    urlCategory ? [urlCategory] : [],
  )
  const [selectedColors, setSelectedColors] = useState([])
  const [selectedSizes, setSelectedSizes] = useState([])
  const [selectedAvailability, setSelectedAvailability] = useState(
    urlAvailability ? [urlAvailability] : [],
  )
  const [gridCols, setGridCols] = useState(4)
  const [sortBy, setSortBy] = useState('featured')
  const [sortOpen, setSortOpen] = useState(false)
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)
  const sortRef = useRef(null)

  useEffect(() => {
    const handleOutside = (event) => {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setSortOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const toggleItem = (list, setter, value) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value])
  }

  const clearAllFilters = () => {
    setSelectedCategories([])
    setSelectedColors([])
    setSelectedSizes([])
    setSelectedAvailability([])
    if (urlCategory || urlAvailability || urlQuery) {
      navigate('/products')
    }
  }

  const categoryCounts = useMemo(() => {
    const counts = {}
    CATEGORIES.forEach((cat) => {
      counts[cat] = designs.filter((item) => item.category === cat).length
    })
    return counts
  }, [designs])

  const sizeCounts = useMemo(() => {
    const counts = {}
    sizeOptions.forEach((sz) => {
      counts[sz] = designs.filter((item) => item.sizes?.includes(sz)).length
    })
    return counts
  }, [designs])

  const availabilityCounts = useMemo(() => {
    const counts = {}
    AVAILABILITIES.forEach((av) => {
      counts[av] = designs.filter((item) => item.shipNote === av).length
    })
    return counts
  }, [designs])

  const filteredAndSorted = useMemo(() => {
    const normalizedQuery = normalizeSearch(urlQuery)

    const filtered = designs.filter((item) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(item.category)) {
        return false
      }
      if (selectedColors.length > 0 && !selectedColors.includes(item.color)) {
        return false
      }
      if (
        selectedSizes.length > 0 &&
        !selectedSizes.some((sz) => item.sizes?.includes(sz))
      ) {
        return false
      }
      if (
        selectedAvailability.length > 0 &&
        !selectedAvailability.includes(item.shipNote)
      ) {
        return false
      }
      if (normalizedQuery) {
        const haystack = normalizeSearch(
          [
            item.title,
            item.category,
            item.collection,
            item.material,
            item.color,
            item.shortDescription,
            item.fullDescription,
          ].join(' '),
        )
        if (!haystack.includes(normalizedQuery)) {
          return false
        }
      }
      return true
    })

    const sorted = [...filtered]
    switch (sortBy) {
      case 'title-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title))
        break
      case 'title-desc':
        sorted.sort((a, b) => b.title.localeCompare(a.title))
        break
      case 'womens-first':
        sorted.sort((a, b) => {
          if (a.category === b.category) return 0
          return a.category === 'Womenswear' ? -1 : 1
        })
        break
      case 'mens-first':
        sorted.sort((a, b) => {
          if (a.category === b.category) return 0
          return a.category === 'Menswear' ? -1 : 1
        })
        break
      case 'featured':
      default:
        break
    }

    return sorted
  }, [designs, selectedCategories, selectedColors, selectedSizes, selectedAvailability, urlQuery, sortBy])

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedColors.length > 0 ||
    selectedSizes.length > 0 ||
    selectedAvailability.length > 0 ||
    Boolean(urlQuery)

  const renderFilterGroups = () => (
    <>
      <div className="filter-group">
        <h3 className="filter-group-title">Category</h3>
        <div className="filter-checkbox-list">
          {CATEGORIES.map((category) => (
            <label key={category} className="filter-checkbox-label">
              <input
                type="checkbox"
                checked={selectedCategories.includes(category)}
                onChange={() =>
                  toggleItem(selectedCategories, setSelectedCategories, category)
                }
              />
              <span>
                {category} <span className="filter-count">({categoryCounts[category]})</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h3 className="filter-group-title">Color</h3>
        <div className="filter-color-grid">
          {filterColors.map((color) => {
            const active = selectedColors.includes(color.name)
            return (
              <button
                key={color.name}
                type="button"
                className={`filter-color-swatch ${active ? 'is-active' : ''}`}
                style={{ backgroundColor: color.hex }}
                title={color.name}
                aria-label={`Filter by ${color.name}`}
                aria-pressed={active}
                onClick={() => toggleItem(selectedColors, setSelectedColors, color.name)}
              />
            )
          })}
        </div>
      </div>

      <div className="filter-group">
        <h3 className="filter-group-title">Size</h3>
        <div className="filter-checkbox-list">
          {sizeOptions.map((size) => (
            <label key={size} className="filter-checkbox-label">
              <input
                type="checkbox"
                checked={selectedSizes.includes(size)}
                onChange={() => toggleItem(selectedSizes, setSelectedSizes, size)}
              />
              <span>
                {size} <span className="filter-count">({sizeCounts[size]})</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h3 className="filter-group-title">Availability</h3>
        <div className="filter-checkbox-list">
          {AVAILABILITIES.map((av) => (
            <label key={av} className="filter-checkbox-label">
              <input
                type="checkbox"
                checked={selectedAvailability.includes(av)}
                onChange={() =>
                  toggleItem(selectedAvailability, setSelectedAvailability, av)
                }
              />
              <span>
                {av} <span className="filter-count">({availabilityCounts[av]})</span>
              </span>
            </label>
          ))}
        </div>
      </div>
    </>
  )

  return (
    <>
      {/* Sticky Collection Toolbar */}
      <div className="collection-toolbar">
        <div className="toolbar-left">
          <button
            type="button"
            className={`toolbar-layout-btn ${gridCols === 2 ? 'is-active' : ''}`}
            onClick={() => setGridCols(2)}
            aria-label="Show 2 columns"
          >
            <Grid2Icon />
          </button>
          <button
            type="button"
            className={`toolbar-layout-btn ${gridCols === 4 ? 'is-active' : ''}`}
            onClick={() => setGridCols(4)}
            aria-label="Show 4 columns"
          >
            <Grid4Icon />
          </button>
          <span className="toolbar-count">
            {filteredAndSorted.length} {filteredAndSorted.length === 1 ? 'Piece' : 'Pieces'}
          </span>
        </div>

        <div className="toolbar-right" ref={sortRef}>
          <button
            type="button"
            className="toolbar-action-btn toolbar-filter-btn-mobile"
            onClick={() => setFilterDrawerOpen(true)}
          >
            Filter
          </button>
          <button
            type="button"
            className="toolbar-action-btn"
            onClick={() => setSortOpen((open) => !open)}
            aria-expanded={sortOpen}
          >
            <span>Sort</span>
            <ChevronDown />
          </button>

          {sortOpen && (
            <div className="sort-popover" role="menu">
              {SORT_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  role="menuitem"
                  className={`sort-option-btn ${sortBy === option.key ? 'is-active' : ''}`}
                  onClick={() => {
                    setSortBy(option.key)
                    setSortOpen(false)
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Collection Inner: Sticky Left Sidebar + Grid */}
      <div className="collection-inner">
        <aside className="collection-sidebar" aria-label="Filters">
          {renderFilterGroups()}
        </aside>

        <div>
          {hasActiveFilters && (
            <div className="active-filters-bar">
              {urlQuery && (
                <button
                  type="button"
                  className="active-filter-chip"
                  onClick={() => navigate('/products')}
                >
                  Search: {urlQuery} ×
                </button>
              )}
              {selectedCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className="active-filter-chip"
                  onClick={() => toggleItem(selectedCategories, setSelectedCategories, cat)}
                >
                  {cat} ×
                </button>
              ))}
              {selectedColors.map((col) => (
                <button
                  key={col}
                  type="button"
                  className="active-filter-chip"
                  onClick={() => toggleItem(selectedColors, setSelectedColors, col)}
                >
                  {col} ×
                </button>
              ))}
              {selectedSizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className="active-filter-chip"
                  onClick={() => toggleItem(selectedSizes, setSelectedSizes, sz)}
                >
                  Size: {sz} ×
                </button>
              ))}
              {selectedAvailability.map((av) => (
                <button
                  key={av}
                  type="button"
                  className="active-filter-chip"
                  onClick={() =>
                    toggleItem(selectedAvailability, setSelectedAvailability, av)
                  }
                >
                  {av} ×
                </button>
              ))}
              <button type="button" className="text-link-underline" onClick={clearAllFilters}>
                Clear All
              </button>
            </div>
          )}

          {filteredAndSorted.length > 0 ? (
            <div className={gridCols === 2 ? 'product-grid-2' : 'product-grid-4'}>
              {filteredAndSorted.map((design) => (
                <DesignCard key={design.id} design={design} />
              ))}
            </div>
          ) : (
            <div className="collection-empty">
              <h3>No Matching Pieces</h3>
              <p>Try removing a filter or browsing the complete collection.</p>
              <button type="button" className="btn btn-primary" onClick={clearAllFilters}>
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <div
        className={`drawer-overlay ${filterDrawerOpen ? 'is-open' : ''}`}
        onClick={() => setFilterDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`filter-drawer ${filterDrawerOpen ? 'is-open' : ''}`}
        aria-label="Filter collection"
        aria-hidden={!filterDrawerOpen}
      >
        <div className="bag-drawer-header">
          <h2 className="bag-drawer-title">Filters</h2>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => setFilterDrawerOpen(false)}
            aria-label="Close filters"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="filter-drawer-body">{renderFilterGroups()}</div>
        <div className="bag-drawer-footer">
          <button
            type="button"
            className="btn btn-primary btn-full"
            onClick={() => setFilterDrawerOpen(false)}
          >
            Apply ({filteredAndSorted.length})
          </button>
        </div>
      </aside>
    </>
  )
}
