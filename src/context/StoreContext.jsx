import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import defaultDesigns from '../data/designs.js'
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  WHATSAPP_DISPLAY,
} from '../utils/whatsapp.js'

const StoreContext = createContext(null)
const BAG_STORAGE_KEY = 'niharika_badri_inquiry_bag_v1'
const CATALOG_STORAGE_KEY = 'niharika_badri_catalog_v1'
const SETTINGS_STORAGE_KEY = 'niharika_badri_settings_v1'
const ADMIN_SESSION_KEY = 'niharika_badri_admin_session_v1'

export const DEFAULT_ADMIN_PASSCODE = 'niharika2026'

// eslint-disable-next-line react-refresh/only-export-components
export const DEFAULT_SITE_SETTINGS = {
  announcements: [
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
  ],
  whatsappNumber: '919247585357',
  whatsappDisplay: WHATSAPP_DISPLAY,
  instagramHandle: INSTAGRAM_HANDLE,
  instagramUrl: INSTAGRAM_URL,
  adminPasscode: DEFAULT_ADMIN_PASSCODE,
}

function loadInitialBag() {
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function loadInitialCatalog() {
  try {
    const raw = window.localStorage.getItem(CATALOG_STORAGE_KEY)
    if (!raw) return defaultDesigns
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultDesigns
  } catch {
    return defaultDesigns
  }
}

function loadInitialSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SITE_SETTINGS
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...parsed,
      announcements:
        Array.isArray(parsed?.announcements) && parsed.announcements.length > 0
          ? parsed.announcements
          : DEFAULT_SITE_SETTINGS.announcements,
    }
  } catch {
    return DEFAULT_SITE_SETTINGS
  }
}

function loadInitialAdminSession() {
  try {
    return (
      window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true' ||
      window.localStorage.getItem(ADMIN_SESSION_KEY) === 'true'
    )
  } catch {
    return false
  }
}

export function StoreProvider({ children }) {
  const [locationState, setLocationState] = useState({
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  })
  const [catalog, setCatalog] = useState(loadInitialCatalog)
  const [siteSettings, setSiteSettings] = useState(loadInitialSettings)
  const [adminAuthed, setAdminAuthed] = useState(loadInitialAdminSession)
  const [storageWarning, setStorageWarning] = useState('')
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

  const persistCatalog = useCallback((nextCatalog) => {
    try {
      window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(nextCatalog))
      setStorageWarning('')
    } catch {
      setStorageWarning(
        'Browser storage is full. Please delete large uploaded photos or export your catalog JSON.',
      )
    }
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(siteSettings))
    } catch {
      // Ignore storage quota errors
    }
  }, [siteSettings])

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

  /* ─── Catalog CRUD (Admin Dashboard) ─── */
  const addProduct = useCallback(
    (product) => {
      setCatalog((current) => {
        const next = [product, ...current]
        persistCatalog(next)
        return next
      })
    },
    [persistCatalog],
  )

  const updateProduct = useCallback(
    (id, updatedFields) => {
      setCatalog((current) => {
        const next = current.map((item) =>
          item.id === id ? { ...item, ...updatedFields } : item,
        )
        persistCatalog(next)
        return next
      })
    },
    [persistCatalog],
  )

  const deleteProduct = useCallback(
    (id) => {
      setCatalog((current) => {
        const next = current.filter((item) => item.id !== id)
        persistCatalog(next)
        return next
      })
    },
    [persistCatalog],
  )

  const duplicateProduct = useCallback(
    (id) => {
      setCatalog((current) => {
        const target = current.find((item) => item.id === id)
        if (!target) return current
        const suffix = Date.now().toString().slice(-4)
        const copy = {
          ...target,
          id: `${target.id}-copy-${suffix}`,
          sku: target.sku ? `${target.sku}-C` : `NB-${suffix}`,
          title: `${target.title} (Copy)`,
        }
        const idx = current.findIndex((item) => item.id === id)
        const next = [...current]
        next.splice(idx + 1, 0, copy)
        persistCatalog(next)
        return next
      })
    },
    [persistCatalog],
  )

  const resetCatalog = useCallback(() => {
    setCatalog(defaultDesigns)
    setSiteSettings(DEFAULT_SITE_SETTINGS)
    setStorageWarning('')
    try {
      window.localStorage.removeItem(CATALOG_STORAGE_KEY)
      window.localStorage.removeItem(SETTINGS_STORAGE_KEY)
    } catch {
      // ignore
    }
  }, [])

  const importCatalogData = useCallback(
    (data) => {
      if (Array.isArray(data?.catalog) && data.catalog.length > 0) {
        setCatalog(data.catalog)
        persistCatalog(data.catalog)
      } else if (Array.isArray(data) && data.length > 0) {
        setCatalog(data)
        persistCatalog(data)
      }
      if (data?.siteSettings && typeof data.siteSettings === 'object') {
        setSiteSettings((current) => ({ ...current, ...data.siteSettings }))
      }
    },
    [persistCatalog],
  )

  const updateSettings = useCallback((partial) => {
    setSiteSettings((current) => ({ ...current, ...partial }))
  }, [])

  /* ─── Admin Auth Convenience Gate ─── */
  const loginAdmin = useCallback(
    (passcode, remember = false) => {
      if (passcode === (siteSettings.adminPasscode || DEFAULT_ADMIN_PASSCODE)) {
        setAdminAuthed(true)
        try {
          if (remember) {
            window.localStorage.setItem(ADMIN_SESSION_KEY, 'true')
          } else {
            window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true')
          }
        } catch {
          // ignore
        }
        return true
      }
      return false
    },
    [siteSettings.adminPasscode],
  )

  const logoutAdmin = useCallback(() => {
    setAdminAuthed(false)
    try {
      window.localStorage.removeItem(ADMIN_SESSION_KEY)
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY)
    } catch {
      // ignore
    }
  }, [])

  /* ─── Inquiry Bag ─── */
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
        catalog,
        siteSettings,
        storageWarning,
        adminAuthed,
        addProduct,
        updateProduct,
        deleteProduct,
        duplicateProduct,
        resetCatalog,
        importCatalogData,
        updateSettings,
        loginAdmin,
        logoutAdmin,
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
