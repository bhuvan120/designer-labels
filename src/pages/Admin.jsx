import { useMemo, useRef, useState } from 'react'
import AdminProductEditor from '../components/AdminProductEditor.jsx'
import AdminContentEditor from '../components/AdminContentEditor.jsx'
import { DEFAULT_ADMIN_PASSCODE, useStore } from '../context/StoreContext.jsx'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { estimateStorageUsageKB } from '../utils/imageUpload.js'

const CATEGORY_TABS = ['All', 'Sarees', 'Womenswear', 'Menswear', 'Kidswear', 'Accessories', 'Design Details']

function AdminLoginView({ onLogin }) {
  const [email, setEmail] = useState('')
  const [passcode, setPasscode] = useState('')
  const [remember, setRemember] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const ok = isFirebaseConfigured
        ? await onLogin({ email, password: passcode }, remember)
        : await onLogin(passcode, remember)
      if (!ok) {
        setError('Incorrect credentials. Please try again.')
      }
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="admin-login-section">
      <div className="admin-login-card">
        <img
          src="/brand/niharika-badri-logo.jpeg"
          alt="Niharika Badri logo"
          className="admin-login-logo"
        />
        <p className="section-subheading" style={{ marginBottom: '6px' }}>
          {isFirebaseConfigured ? 'Firebase Live Sync' : 'Local Preview Mode'}
        </p>
        <h1 className="section-title" style={{ fontSize: '22px', marginBottom: '10px' }}>
          Admin Dashboard
        </h1>
        <p className="admin-login-copy">
          {isFirebaseConfigured
            ? 'Sign in with your Firebase Admin account to publish live updates to every visitor.'
            : 'Sign in to update dress details, pricing, sizes, and photos. Add Firebase .env to enable live cloud sync.'}
        </p>

        <form className="admin-login-form" onSubmit={handleSubmit}>
          {isFirebaseConfigured && (
            <label className="form-field" style={{ textAlign: 'left' }}>
              <span>Admin Email</span>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
                placeholder="admin@yourdomain.com"
                required
                autoFocus
              />
            </label>
          )}

          <label className="form-field" style={{ textAlign: 'left' }}>
            <span>{isFirebaseConfigured ? 'Password' : 'Admin Passcode'}</span>
            <input
              type="password"
              className="form-input"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value)
                setError('')
              }}
              placeholder={isFirebaseConfigured ? 'Enter password' : 'Enter passcode'}
              required
              autoFocus={!isFirebaseConfigured}
            />
          </label>

          {!isFirebaseConfigured && (
            <label className="filter-checkbox-label" style={{ fontSize: '15px' }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <span>Keep me signed in on this browser</span>
            </label>
          )}

          {error && <p className="admin-error-banner">{error}</p>}

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Signing In...' : 'Sign In To Dashboard'}
          </button>
        </form>

        {/* <p className="admin-login-hint">
          {isFirebaseConfigured ? (
            <>
              Protected by <strong>Firebase Authentication</strong>. Create your admin user in
              Firebase Console → Authentication → Users.
            </>
          ) : (
            <>
              Default local passcode: <code>{DEFAULT_ADMIN_PASSCODE}</code>. To sync edits live
              for all visitors, follow <code>FIREBASE_SETUP.md</code> and add your <code>.env</code>{' '}
              keys.
            </>
          )}
        </p> */}
      </div>
    </section>
  )
}

function StoreSettingsTab() {
  const {
    catalog,
    siteSettings,
    cloudHasData,
    updateSettings,
    seedDefaultsToCloud,
    importCatalogData,
    resetCatalog,
  } = useStore()

  const [announcements, setAnnouncements] = useState(siteSettings.announcements)
  const [whatsappNumber, setWhatsappNumber] = useState(siteSettings.whatsappNumber)
  const [whatsappDisplay, setWhatsappDisplay] = useState(siteSettings.whatsappDisplay)
  const [instagramHandle, setInstagramHandle] = useState(siteSettings.instagramHandle)
  const [instagramUrl, setInstagramUrl] = useState(siteSettings.instagramUrl)
  const [newPasscode, setNewPasscode] = useState('')
  const [busy, setBusy] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const importRef = useRef(null)

  const showSuccess = (text) => {
    setSavedMsg(text)
    setErrorMsg('')
    window.setTimeout(() => setSavedMsg(''), 3500)
  }

  const handleSaveSettings = async (event) => {
    event.preventDefault()
    const cleanAnnouncements = announcements.filter((a) => a.text.trim())
    const updates = {
      announcements: cleanAnnouncements.length > 0 ? cleanAnnouncements : siteSettings.announcements,
      whatsappNumber: whatsappNumber.replace(/\D/g, '') || siteSettings.whatsappNumber,
      whatsappDisplay: whatsappDisplay.trim() || siteSettings.whatsappDisplay,
      instagramHandle: instagramHandle.trim() || siteSettings.instagramHandle,
      instagramUrl: instagramUrl.trim() || siteSettings.instagramUrl,
    }
    if (!isFirebaseConfigured && newPasscode.trim().length >= 4) {
      updates.adminPasscode = newPasscode.trim()
    }
    setBusy(true)
    try {
      await updateSettings(updates)
      setNewPasscode('')
      showSuccess(
        isFirebaseConfigured
          ? 'Storefront settings saved live to Firebase.'
          : 'Storefront settings saved locally.',
      )
    } catch (err) {
      setErrorMsg(err.message || 'Could not save settings.')
    } finally {
      setBusy(false)
    }
  }

  const handleSeedCloud = async () => {
    setBusy(true)
    setErrorMsg('')
    try {
      await seedDefaultsToCloud()
      showSuccess('All current products & settings synced to Firestore!')
    } catch (err) {
      setErrorMsg(err.message || 'Could not seed Firestore.')
    } finally {
      setBusy(false)
    }
  }

  const handleExport = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        catalog,
        siteSettings,
      },
      null,
      2,
    )
    const blob = new Blob([payload], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `niharika-badri-catalog-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setBusy(true)
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      await importCatalogData(parsed)
      showSuccess(
        isFirebaseConfigured
          ? 'Catalog backup imported live to Firebase.'
          : 'Catalog backup imported locally.',
      )
    } catch (err) {
      setErrorMsg(err.message || 'Invalid JSON backup file.')
    } finally {
      setBusy(false)
      if (importRef.current) importRef.current.value = ''
    }
  }

  const handleReset = async () => {
    const confirmed = window.confirm(
      'Reset all products, uploaded photos, and settings back to the original defaults?',
    )
    if (!confirmed) return
    setBusy(true)
    try {
      await resetCatalog()
      showSuccess('Catalog reset to original defaults.')
    } catch (err) {
      setErrorMsg(err.message || 'Reset failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-editor-form">
      {savedMsg && <p className="form-success">{savedMsg}</p>}
      {errorMsg && <p className="admin-error-banner">{errorMsg}</p>}

      {isFirebaseConfigured && (
        <div className="admin-card" style={{ background: 'var(--light-background)' }}>
          <div className="admin-card-head">
            <h3 className="admin-card-title">Firebase Live Sync</h3>
            <span className="admin-pill is-burgundy">
              {cloudHasData ? 'Synced Live' : 'Ready To Seed'}
            </span>
          </div>
          <p style={{ color: 'var(--text-color)', fontSize: '16px' }}>
            {cloudHasData
              ? 'Your Firestore database is live and syncing changes automatically to every visitor on every device.'
              : 'Your Firebase project is connected! Click below once to upload all 22 existing pieces and storefront settings into Firestore.'}
          </p>
          <div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={handleSeedCloud}
            >
              {busy ? 'Syncing...' : 'Seed Default Catalog To Cloud'}
            </button>
          </div>
        </div>
      )}

      <form className="admin-card" onSubmit={handleSaveSettings}>
        <div className="admin-card-head">
          <h3 className="admin-card-title">Announcement Bar Messages</h3>
          <button
            type="button"
            className="admin-chip-btn"
            onClick={() =>
              setAnnouncements((current) => [...current, { text: '', href: '/products' }])
            }
          >
            + Add Banner Line
          </button>
        </div>

        <div style={{ display: 'grid', gap: '12px' }}>
          {announcements.map((item, idx) => (
            <div key={`ann-${idx}`} className="admin-announcement-row">
              <input
                type="text"
                className="form-input"
                placeholder="Announcement text..."
                value={item.text}
                onChange={(e) =>
                  setAnnouncements((current) =>
                    current.map((row, i) =>
                      i === idx ? { ...row, text: e.target.value } : row,
                    ),
                  )
                }
              />
              <input
                type="text"
                className="form-input"
                placeholder="/products"
                value={item.href}
                onChange={(e) =>
                  setAnnouncements((current) =>
                    current.map((row, i) =>
                      i === idx ? { ...row, href: e.target.value } : row,
                    ),
                  )
                }
              />
              <button
                type="button"
                className="admin-mini-btn is-danger"
                onClick={() =>
                  setAnnouncements((current) => current.filter((_, i) => i !== idx))
                }
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="admin-card-head" style={{ marginTop: '30px' }}>
          <h3 className="admin-card-title">Contact &amp; Social Links</h3>
        </div>

        <div className="form-row-2">
          <label className="form-field">
            <span>WhatsApp Number (digits only, w/ country code)</span>
            <input
              className="form-input"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
            />
          </label>
          <label className="form-field">
            <span>WhatsApp Display Number</span>
            <input
              className="form-input"
              value={whatsappDisplay}
              onChange={(e) => setWhatsappDisplay(e.target.value)}
            />
          </label>
        </div>

        <div className="form-row-2">
          <label className="form-field">
            <span>Instagram Handle</span>
            <input
              className="form-input"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
            />
          </label>
          <label className="form-field">
            <span>Instagram Profile URL</span>
            <input
              className="form-input"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
            />
          </label>
        </div>

        {!isFirebaseConfigured && (
          <>
            <div className="admin-card-head" style={{ marginTop: '30px' }}>
              <h3 className="admin-card-title">Local Admin Passcode</h3>
            </div>

            <label className="form-field" style={{ maxWidth: '340px' }}>
              <span>New Passcode (optional, min 4 characters)</span>
              <input
                type="password"
                className="form-input"
                value={newPasscode}
                onChange={(e) => setNewPasscode(e.target.value)}
                placeholder="Leave blank to keep current"
              />
            </label>
          </>
        )}

        <div style={{ marginTop: '24px' }}>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving...' : 'Save Storefront Settings'}
          </button>
        </div>
      </form>

      <div className="admin-card">
        <div className="admin-card-head">
          <h3 className="admin-card-title">Backup, Export &amp; Reset</h3>
        </div>
        <p style={{ color: 'var(--text-color-light)', fontSize: '16px', marginBottom: '20px' }}>
          {isFirebaseConfigured
            ? 'Export a JSON snapshot of your live Firestore catalog anytime for safekeeping, or restore from an earlier backup.'
            : 'Currently running in local preview mode. Follow FIREBASE_SETUP.md to connect Firebase for real-time global updates across all visitors.'}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <button type="button" className="btn btn-outline-dark" onClick={handleExport}>
            Export Catalog JSON
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={busy}
            onClick={() => importRef.current?.click()}
          >
            Import Backup JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleImport}
          />
          <button
            type="button"
            className="btn btn-secondary"
            disabled={busy}
            style={{ color: 'var(--error-text)', borderColor: '#e4c4c4' }}
            onClick={handleReset}
          >
            Reset To Defaults
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Admin() {
  const {
    catalog,
    adminAuthed,
    adminUser,
    authLoading,
    cloudHasData,
    cloudError,
    storageWarning,
    loginAdmin,
    logoutAdmin,
    addProduct,
    updateProduct,
    deleteProduct,
    duplicateProduct,
    seedDefaultsToCloud,
    navigate,
  } = useStore()

  const [activeTab, setActiveTab] = useState('products')
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [editorMode, setEditorMode] = useState(null) // null | 'new' | product object
  const [toast, setToast] = useState('')
  const [errorBanner, setErrorBanner] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const flashToast = (message) => {
    setToast(message)
    setErrorBanner('')
    window.setTimeout(() => setToast(''), 3200)
  }

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return catalog.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false
      }
      if (!q) return true
      return [item.title, item.sku, item.collection, item.category, item.price, item.color]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [catalog, categoryFilter, searchQuery])

  const stats = useMemo(() => {
    const priced = catalog.filter(
      (item) => item.price && item.price.includes('₹'),
    ).length
    const featured = catalog.filter((item) => item.featured).length
    const newCount = catalog.filter((item) => item.isNew).length
    const totalPhotos = catalog.reduce(
      (sum, item) => sum + (item.gallery?.length || (item.image ? 1 : 0)),
      0,
    )
    return {
      total: catalog.length,
      priced,
      featured,
      newCount,
      totalPhotos,
      storageKB: estimateStorageUsageKB(),
    }
  }, [catalog])

  if (authLoading) {
    return (
      <section className="admin-login-section">
        <p className="section-subheading">Checking Admin Session...</p>
      </section>
    )
  }

  if (!adminAuthed) {
    return <AdminLoginView onLogin={loginAdmin} />
  }

  const handleSaveEditor = async (savedProduct) => {
    if (editorMode === 'new') {
      await addProduct(savedProduct)
      flashToast(
        isFirebaseConfigured
          ? `Published "${savedProduct.title}" live to Firebase.`
          : `Added "${savedProduct.title}" locally.`,
      )
    } else {
      await updateProduct(savedProduct.id, savedProduct)
      flashToast(
        isFirebaseConfigured
          ? `Updated "${savedProduct.title}" live for all visitors.`
          : `Updated "${savedProduct.title}" locally.`,
      )
    }
    setEditorMode(null)
  }

  const runAction = async (fn, successText) => {
    try {
      await fn()
      flashToast(successText)
    } catch (err) {
      setErrorBanner(err.message || 'Action failed. Check Firebase rules/connection.')
    }
  }

  return (
    <section className="admin-wrapper">
      {/* Top Bar */}
      <div className="admin-header-bar">
        <div>
          <p className="section-subheading" style={{ marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span>Niharika Badri Atelier</span>
            <span className={`admin-sync-badge ${isFirebaseConfigured ? 'is-live' : 'is-local'}`}>
              {isFirebaseConfigured ? 'Live · Firebase' : 'Local Only · Setup Firebase'}
            </span>
          </p>
          <h1 className="section-title" style={{ fontSize: '24px' }}>
            Admin Dashboard
          </h1>
          {adminUser?.email && (
            <p className="admin-row-sub">Signed in as {adminUser.email}</p>
          )}
        </div>

        <div className="admin-header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/products')}
          >
            View Live Store
          </button>
          <button
            type="button"
            className="btn btn-outline-dark"
            onClick={logoutAdmin}
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs-bar">
        <button
          type="button"
          className={`section-tab-btn ${activeTab === 'products' ? 'is-active' : ''}`}
          onClick={() => {
            setActiveTab('products')
            setEditorMode(null)
          }}
        >
          Products &amp; Photos
        </button>
        <button
          type="button"
          className={`section-tab-btn ${activeTab === 'content' ? 'is-active' : ''}`}
          onClick={() => {
            setActiveTab('content')
            setEditorMode(null)
          }}
        >
          Content, Banners &amp; Footer
        </button>
        <button
          type="button"
          className={`section-tab-btn ${activeTab === 'settings' ? 'is-active' : ''}`}
          onClick={() => {
            setActiveTab('settings')
            setEditorMode(null)
          }}
        >
          Storefront &amp; Settings
        </button>
      </div>

      {!isFirebaseConfigured && (
        <div className="admin-notice-banner">
          <span>
            <strong>Local preview mode:</strong> Changes currently save only in this browser. Add
            your Firebase keys in <code>.env</code> (see <code>FIREBASE_SETUP.md</code>) so every
            update syncs live to all visitors.
          </span>
        </div>
      )}

      {isFirebaseConfigured && !cloudHasData && !cloudError && (
        <div className="admin-notice-banner">
          <span>
            Your Firestore database is empty. Click to upload your current 22 pieces &amp; settings
            so you can edit them live.
          </span>
          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: '9px 18px', fontSize: '12px' }}
            onClick={() =>
              runAction(seedDefaultsToCloud, 'Seeded all 22 pieces into Firestore!')
            }
          >
            Seed Catalog To Cloud
          </button>
        </div>
      )}

      {(cloudError || storageWarning || errorBanner) && (
        <p className="admin-error-banner">{errorBanner || cloudError || storageWarning}</p>
      )}
      {toast && <p className="form-success" style={{ marginBottom: '20px' }}>{toast}</p>}

      {activeTab === 'settings' ? (
        <StoreSettingsTab />
      ) : activeTab === 'content' ? (
        <AdminContentEditor />
      ) : editorMode ? (
        <AdminProductEditor
          product={editorMode === 'new' ? null : editorMode}
          onSave={handleSaveEditor}
          onCancel={() => setEditorMode(null)}
        />
      ) : (
        <>
          {/* Overview Stats */}
          <div className="admin-stats-grid">
            <div className="admin-stat-box">
              <span className="admin-stat-label">Total Pieces</span>
              <strong className="admin-stat-value">{stats.total}</strong>
            </div>
            <div className="admin-stat-box">
              <span className="admin-stat-label">Priced Pieces</span>
              <strong className="admin-stat-value">{stats.priced}</strong>
            </div>
            <div className="admin-stat-box">
              <span className="admin-stat-label">Featured / New</span>
              <strong className="admin-stat-value">
                {stats.featured} / {stats.newCount}
              </strong>
            </div>
            <div className="admin-stat-box">
              <span className="admin-stat-label">Gallery Photos</span>
              <strong className="admin-stat-value">{stats.totalPhotos}</strong>
            </div>
            <div className="admin-stat-box">
              <span className="admin-stat-label">
                {isFirebaseConfigured ? 'Sync Mode' : 'Local Storage'}
              </span>
              <strong className="admin-stat-value" style={{ fontSize: isFirebaseConfigured ? '18px' : '26px' }}>
                {isFirebaseConfigured ? 'Cloud Live' : `${stats.storageKB} KB`}
              </strong>
            </div>
          </div>

          {/* Search & Add Toolbar */}
          <div className="admin-list-toolbar">
            <input
              type="search"
              className="form-input admin-search-input"
              placeholder="Search title, SKU, collection, or price..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <select
              className="form-input admin-category-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              {CATEGORY_TABS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setEditorMode('new')}
            >
              + Add New Dress
            </button>
          </div>

          {/* Products Table */}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Piece</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Sizes</th>
                  <th>Visibility</th>
                  <th>Photos</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCatalog.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="admin-product-cell">
                        <img src={item.image} alt={item.title} className="admin-row-thumb" />
                        <div>
                          <p className="admin-row-title">{item.title}</p>
                          <p className="admin-row-sub">
                            {item.sku || 'No SKU'} · {item.collection || 'Archive'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span>{item.category}</span>
                      <p className="admin-row-sub">{item.shipNote}</p>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--heading-color)' }}>{item.price}</strong>
                    </td>
                    <td>
                      <div className="admin-sizes-mini">
                        {(item.sizes || []).join(', ')}
                      </div>
                    </td>
                    <td>
                      <div className="admin-toggle-stack">
                        <button
                          type="button"
                          className={`admin-pill-btn ${item.featured ? 'is-on' : ''}`}
                          onClick={() =>
                            runAction(
                              () => updateProduct(item.id, { featured: !item.featured }),
                              `Updated "${item.title}" visibility.`,
                            )
                          }
                        >
                          {item.featured ? '✓ Featured' : 'Featured'}
                        </button>
                        <button
                          type="button"
                          className={`admin-pill-btn ${item.isNew ? 'is-on' : ''}`}
                          onClick={() =>
                            runAction(
                              () => updateProduct(item.id, { isNew: !item.isNew }),
                              `Updated "${item.title}" visibility.`,
                            )
                          }
                        >
                          {item.isNew ? '✓ New' : 'New'}
                        </button>
                      </div>
                    </td>
                    <td>
                      <span className="admin-row-sub">
                        {item.gallery?.length || (item.image ? 1 : 0)} photo
                        {(item.gallery?.length || 1) === 1 ? '' : 's'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-mini-btn is-active"
                          onClick={() => setEditorMode(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-mini-btn"
                          onClick={() => navigate(`/products/${item.id}`)}
                        >
                          View
                        </button>
                        <button
                          type="button"
                          className="admin-mini-btn"
                          onClick={() =>
                            runAction(
                              () => duplicateProduct(item.id),
                              `Duplicated "${item.title}".`,
                            )
                          }
                        >
                          Copy
                        </button>
                        {confirmDeleteId === item.id ? (
                          <>
                            <button
                              type="button"
                              className="admin-mini-btn is-danger-solid"
                              onClick={() =>
                                runAction(async () => {
                                  await deleteProduct(item.id)
                                  setConfirmDeleteId(null)
                                }, `Deleted "${item.title}".`)
                              }
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              className="admin-mini-btn"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              No
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="admin-mini-btn is-danger"
                            onClick={() => setConfirmDeleteId(item.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredCatalog.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-color-light)' }}>
                      No pieces match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
