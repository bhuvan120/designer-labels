import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import defaultDesigns from '../data/designs.js'
import {
  DEFAULT_EDITORIAL_TILES,
  DEFAULT_HERO_SLIDES,
  DEFAULT_LOOKBOOK_ITEMS,
  DEFAULT_SITE_CONTENT,
} from '../data/siteContentDefaults.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import {
  deleteProductFromCloud,
  isAuthorizedAdminEmail,
  saveProductToCloud,
  saveSettingsToCloud,
  seedCatalogToCloud,
  signInAdminWithFirebase,
  signOutAdminFromFirebase,
  subscribeToAuth,
  subscribeToCatalog,
  subscribeToSettings,
} from '../lib/firebaseService.js'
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
  content: DEFAULT_SITE_CONTENT,
  heroSlides: DEFAULT_HERO_SLIDES,
  editorialTiles: DEFAULT_EDITORIAL_TILES,
  lookbookItems: DEFAULT_LOOKBOOK_ITEMS,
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
  if (isFirebaseConfigured) return defaultDesigns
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
  if (isFirebaseConfigured) return DEFAULT_SITE_SETTINGS
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SITE_SETTINGS
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...parsed,
      content: {
        ...DEFAULT_SITE_CONTENT,
        ...(parsed?.content || {}),
      },
      announcements:
        Array.isArray(parsed?.announcements) && parsed.announcements.length > 0
          ? parsed.announcements
          : DEFAULT_SITE_SETTINGS.announcements,
      heroSlides:
        Array.isArray(parsed?.heroSlides) && parsed.heroSlides.length > 0
          ? parsed.heroSlides
          : DEFAULT_HERO_SLIDES,
      editorialTiles:
        Array.isArray(parsed?.editorialTiles) && parsed.editorialTiles.length > 0
          ? parsed.editorialTiles
          : DEFAULT_EDITORIAL_TILES,
      lookbookItems:
        Array.isArray(parsed?.lookbookItems) && parsed.lookbookItems.length > 0
          ? parsed.lookbookItems
          : DEFAULT_LOOKBOOK_ITEMS,
    }
  } catch {
    return DEFAULT_SITE_SETTINGS
  }
}

function loadInitialAdminSession() {
  if (isFirebaseConfigured) return false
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
  const [cloudReady, setCloudReady] = useState(!isFirebaseConfigured)
  const [cloudHasData, setCloudHasData] = useState(false)
  const [cloudError, setCloudError] = useState('')
  const [adminUser, setAdminUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured)
  const [adminAuthed, setAdminAuthed] = useState(loadInitialAdminSession)
  const [storageWarning, setStorageWarning] = useState('')
  const [bag, setBag] = useState(loadInitialBag)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [bagOpen, setBagOpen] = useState(false)

  /* ─── Real-Time Firebase Sync ─── */
  useEffect(() => {
    if (!isFirebaseConfigured) return undefined

    const unsubCatalog = subscribeToCatalog(
      (cloudItems) => {
        if (cloudItems.length > 0) {
          setCatalog(cloudItems)
          setCloudHasData(true)
        } else {
          setCatalog(defaultDesigns)
          setCloudHasData(false)
        }
        setCloudReady(true)
        setCloudError('')
      },
      (err) => {
        setCloudError(err?.message || 'Could not sync catalog from Firestore.')
        setCloudReady(true)
      },
    )

    const unsubSettings = subscribeToSettings(
      (cloudSettings) => {
        if (cloudSettings) {
          setSiteSettings((current) => ({
            ...current,
            ...cloudSettings,
            content: {
              ...DEFAULT_SITE_CONTENT,
              ...(current.content || {}),
              ...(cloudSettings.content || {}),
            },
            announcements:
              Array.isArray(cloudSettings.announcements) &&
              cloudSettings.announcements.length > 0
                ? cloudSettings.announcements
                : current.announcements,
            heroSlides:
              Array.isArray(cloudSettings.heroSlides) &&
              cloudSettings.heroSlides.length > 0
                ? cloudSettings.heroSlides
                : current.heroSlides,
            editorialTiles:
              Array.isArray(cloudSettings.editorialTiles) &&
              cloudSettings.editorialTiles.length > 0
                ? cloudSettings.editorialTiles
                : current.editorialTiles,
            lookbookItems:
              Array.isArray(cloudSettings.lookbookItems) &&
              cloudSettings.lookbookItems.length > 0
                ? cloudSettings.lookbookItems
                : current.lookbookItems,
          }))
        }
      },
      () => {},
    )

    const unsubAuth = subscribeToAuth((user) => {
      if (user && isAuthorizedAdminEmail(user.email)) {
        setAdminUser(user)
        setAdminAuthed(true)
      } else {
        setAdminUser(null)
        setAdminAuthed(false)
      }
      setAuthLoading(false)
    })

    return () => {
      unsubCatalog()
      unsubSettings()
      unsubAuth()
    }
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag))
    } catch {
      // Ignore storage quota errors
    }
  }, [bag])

  const persistLocalCatalog = useCallback((nextCatalog) => {
    if (isFirebaseConfigured) return
    try {
      window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(nextCatalog))
      setStorageWarning('')
    } catch {
      setStorageWarning(
        'Browser storage is full. Connect Firebase Storage or export your catalog JSON.',
      )
    }
  }, [])

  useEffect(() => {
    if (isFirebaseConfigured) return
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

  /* ─── Catalog CRUD (Firebase Live OR Local Fallback) ─── */
  const addProduct = useCallback(
    async (product) => {
      const enriched = {
        ...product,
        orderIndex:
          typeof product.orderIndex === 'number' ? product.orderIndex : -Date.now(),
      }
      if (isFirebaseConfigured) {
        await saveProductToCloud(enriched)
        return
      }
      setCatalog((current) => {
        const next = [enriched, ...current]
        persistLocalCatalog(next)
        return next
      })
    },
    [persistLocalCatalog],
  )

  const updateProduct = useCallback(
    async (id, updatedFields) => {
      if (isFirebaseConfigured) {
        const existing = catalog.find((item) => item.id === id) || { id }
        await saveProductToCloud({ ...existing, ...updatedFields, id })
        return
      }
      setCatalog((current) => {
        const next = current.map((item) =>
          item.id === id ? { ...item, ...updatedFields } : item,
        )
        persistLocalCatalog(next)
        return next
      })
    },
    [catalog, persistLocalCatalog],
  )

  const deleteProduct = useCallback(
    async (id) => {
      if (isFirebaseConfigured) {
        await deleteProductFromCloud(id)
        return
      }
      setCatalog((current) => {
        const next = current.filter((item) => item.id !== id)
        persistLocalCatalog(next)
        return next
      })
    },
    [persistLocalCatalog],
  )

  const duplicateProduct = useCallback(
    async (id) => {
      const target = catalog.find((item) => item.id === id)
      if (!target) return
      const suffix = Date.now().toString().slice(-4)
      const copy = {
        ...target,
        id: `${target.id}-copy-${suffix}`,
        sku: target.sku ? `${target.sku}-C` : `NB-${suffix}`,
        title: `${target.title} (Copy)`,
        orderIndex:
          typeof target.orderIndex === 'number' ? target.orderIndex + 0.5 : -Date.now(),
      }
      if (isFirebaseConfigured) {
        await saveProductToCloud(copy)
        return
      }
      setCatalog((current) => {
        const idx = current.findIndex((item) => item.id === id)
        const next = [...current]
        next.splice(idx + 1, 0, copy)
        persistLocalCatalog(next)
        return next
      })
    },
    [catalog, persistLocalCatalog],
  )

  const seedDefaultsToCloud = useCallback(async () => {
    await seedCatalogToCloud(catalog.length ? catalog : defaultDesigns, siteSettings)
  }, [catalog, siteSettings])

  const resetCatalog = useCallback(async () => {
    if (isFirebaseConfigured) {
      await seedCatalogToCloud(defaultDesigns, DEFAULT_SITE_SETTINGS)
      return
    }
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
    async (data) => {
      const nextCatalog = Array.isArray(data?.catalog) && data.catalog.length > 0
        ? data.catalog
        : Array.isArray(data) && data.length > 0
          ? data
          : null
      const nextSettings =
        data?.siteSettings && typeof data.siteSettings === 'object'
          ? { ...siteSettings, ...data.siteSettings }
          : null

      if (isFirebaseConfigured) {
        await seedCatalogToCloud(nextCatalog || catalog, nextSettings || siteSettings)
        return
      }
      if (nextCatalog) {
        setCatalog(nextCatalog)
        persistLocalCatalog(nextCatalog)
      }
      if (nextSettings) {
        setSiteSettings(nextSettings)
      }
    },
    [catalog, siteSettings, persistLocalCatalog],
  )

  const updateSettings = useCallback(
    async (partial) => {
      const merged = { ...siteSettings, ...partial }
      if (isFirebaseConfigured) {
        await saveSettingsToCloud(merged)
        return
      }
      setSiteSettings(merged)
    },
    [siteSettings],
  )

  /* ─── Admin Auth (Firebase Auth OR Local Convenience Passcode) ─── */
  const loginAdmin = useCallback(
    async (credentials, remember = false) => {
      if (isFirebaseConfigured) {
        const user = await signInAdminWithFirebase(credentials.email, credentials.password)
        setAdminUser(user)
        setAdminAuthed(true)
        return true
      }

      const passcode =
        typeof credentials === 'string' ? credentials : credentials?.passcode || ''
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

  const logoutAdmin = useCallback(async () => {
    if (isFirebaseConfigured) {
      await signOutAdminFromFirebase()
    }
    setAdminUser(null)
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
        isFirebaseConfigured,
        cloudReady,
        cloudHasData,
        cloudError,
        adminUser,
        authLoading,
        storageWarning,
        adminAuthed,
        addProduct,
        updateProduct,
        deleteProduct,
        duplicateProduct,
        seedDefaultsToCloud,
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
