import { createContext, useCallback, useContext, useEffect, useState } from 'react'

const StoreContext = createContext(null)
const BAG_STORAGE_KEY = 'niharika_badri_inquiry_bag_v1'

function loadInitialBag() {
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function StoreProvider({ children }) {
  const [locationState, setLocationState] = useState({
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  })
  const [bag, setBag] = useState(loadInitialBag)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [bagOpen, setBagOpen] = useState(false)

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag))
    } catch {
      // Ignore storage quota errors
    }
  }, [bag])

  useEffect(() => {
    const handlePopState = () => {
      setLocationState({
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
      })
      setMenuOpen(false)
      setSearchOpen(false)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((to) => {
    const target = to || '/'
    const url = new URL(target, window.location.origin)
    const nextPath = url.pathname
    const nextSearch = url.search

    if (
      nextPath !== window.location.pathname ||
      nextSearch !== window.location.search
    ) {
      window.history.pushState({}, '', `${nextPath}${nextSearch}`)
    }

    setLocationState({ pathname: nextPath, search: nextSearch })
    setMenuOpen(false)
    setSearchOpen(false)
    setBagOpen(false)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const addToBag = useCallback((design, { size = 'M', quantity = 1, measurements = '' } = {}) => {
    setBag((current) => {
      const normalizedNotes = measurements.trim()
      const existingIndex = current.findIndex(
        (item) =>
          item.id === design.id &&
          item.size === size &&
          (item.measurements || '') === normalizedNotes,
      )

      if (existingIndex >= 0) {
        const updated = [...current]
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        }
        return updated
      }

      return [
        ...current,
        {
          key: `${design.id}-${size}-${Date.now()}`,
          id: design.id,
          sku: design.sku,
          title: design.title,
          category: design.category,
          price: design.price,
          image: design.image,
          size,
          quantity,
          measurements: normalizedNotes,
        },
      ]
    })
    setBagOpen(true)
  }, [])

  const updateBagQuantity = useCallback((itemKey, delta) => {
    setBag((current) =>
      current
        .map((item) =>
          item.key === itemKey
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }, [])

  const removeFromBag = useCallback((itemKey) => {
    setBag((current) => current.filter((item) => item.key !== itemKey))
  }, [])

  const clearBag = useCallback(() => {
    setBag([])
  }, [])

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <StoreContext.Provider
      value={{
        pathname: locationState.pathname,
        search: locationState.search,
        navigate,
        bag,
        bagCount,
        addToBag,
        updateBagQuantity,
        removeFromBag,
        clearBag,
        menuOpen,
        setMenuOpen,
        searchOpen,
        setSearchOpen,
        bagOpen,
        setBagOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider')
  }
  return ctx
}
