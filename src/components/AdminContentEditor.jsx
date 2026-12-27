import { useRef, useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import {
  DEFAULT_EDITORIAL_TILES,
  DEFAULT_HERO_SLIDES,
  DEFAULT_LOOKBOOK_ITEMS,
  DEFAULT_SITE_CONTENT,
} from '../data/siteContentDefaults.js'
import { isFirebaseConfigured, isFirebaseStorageEnabled } from '../lib/firebase.js'
import { uploadProductImageToStorage } from '../lib/firebaseService.js'
import { readAndCompressImage } from '../utils/imageUpload.js'

const SUB_TABS = [
  { key: 'banners', label: 'Hero Banners & Tags' },
  { key: 'lookbook', label: 'Editorial & Runway Looks' },
  { key: 'headings', label: 'Headings & Footer' },
  { key: 'pages', label: 'About & Contact Copy' },
]

export default function AdminContentEditor() {
  const { catalog, siteSettings, updateSettings } = useStore()
  const [subTab, setSubTab] = useState('banners')
  const [content, setContent] = useState(() => ({
    ...DEFAULT_SITE_CONTENT,
    ...(siteSettings?.content || {}),
  }))
  const [heroSlides, setHeroSlides] = useState(() =>
    Array.isArray(siteSettings?.heroSlides) && siteSettings.heroSlides.length > 0
      ? siteSettings.heroSlides
      : DEFAULT_HERO_SLIDES,
  )
  const [editorialTiles, setEditorialTiles] = useState(() =>
    Array.isArray(siteSettings?.editorialTiles) && siteSettings.editorialTiles.length > 0
      ? siteSettings.editorialTiles
      : DEFAULT_EDITORIAL_TILES,
  )
  const [lookbookItems, setLookbookItems] = useState(() =>
    Array.isArray(siteSettings?.lookbookItems) && siteSettings.lookbookItems.length > 0
      ? siteSettings.lookbookItems
      : DEFAULT_LOOKBOOK_ITEMS,
  )

  const [uploadingKey, setUploadingKey] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const uploadInputRef = useRef(null)
  const uploadCallbackRef = useRef(null)

  const setContentField = (key, value) => {
    setContent((prev) => ({ ...prev, [key]: value }))
  }

  const triggerUpload = (key, callback) => {
    setUploadingKey(key)
    uploadCallbackRef.current = callback
    uploadInputRef.current?.click()
  }

  const handleFilePicked = async (event) => {
    const file = event.target.files?.[0]
    const cb = uploadCallbackRef.current
    if (!file || !cb) {
      setUploadingKey('')
      return
    }
    try {
      const url = isFirebaseStorageEnabled
        ? await uploadProductImageToStorage(file, 'banners')
        : await readAndCompressImage(file, { maxDimension: 960, quality: 0.78 })
      cb(url)
      setErrorMsg('')
    } catch (err) {
      setErrorMsg(err.message || 'Image upload failed.')
    } finally {
      setUploadingKey('')
      uploadCallbackRef.current = null
      if (uploadInputRef.current) uploadInputRef.current.value = ''
    }
  }

  const handleSaveAll = async (event) => {
    event.preventDefault()
    setSaving(true)
    setErrorMsg('')
    try {
      await updateSettings({
        content,
        heroSlides: heroSlides.filter((s) => s.title || s.eyebrow || s.images?.length),
        editorialTiles: editorialTiles.filter((t) => t.title || t.image),
        lookbookItems: lookbookItems.filter((l) => l.title || l.image),
      })
      setSavedMsg(
        isFirebaseConfigured
          ? 'Site headings, content, banners & footer saved live to Firebase!'
          : 'Site content saved locally.',
      )
      window.setTimeout(() => setSavedMsg(''), 3500)
    } catch (err) {
      setErrorMsg(err.message || 'Could not save site content.')
    } finally {
      setSaving(false)
    }
  }

  const moveItem = (list, setter, idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= list.length) return
    const next = [...list]
    const [moved] = next.splice(idx, 1)
    next.splice(target, 0, moved)
    setter(next)
  }

  return (
    <form className="admin-editor-form" onSubmit={handleSaveAll}>
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFilePicked}
      />

      <div className="admin-subtabs-row">
        {SUB_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`admin-chip-btn ${subTab === tab.key ? 'is-selected' : ''}`}
            onClick={() => setSubTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {savedMsg && <p className="form-success">{savedMsg}</p>}
      {errorMsg && <p className="admin-error-banner">{errorMsg}</p>}

      {/* ─── SUB-TAB 1: HERO BANNERS & TAGS ─── */}
      {subTab === 'banners' && (
        <div className="admin-card">
          <div className="admin-card-head">
            <h3 className="admin-card-title">Hero Banners &amp; Overlay Tags</h3>
            <button
              type="button"
              className="btn btn-outline-dark"
              style={{ padding: '8px 16px', fontSize: '11px' }}
              onClick={() =>
                setHeroSlides((prev) => [
                  ...prev,
                  {
                    id: `slide-${Date.now()}`,
                    tag: 'NEW DROP',
                    eyebrow: 'FEATURED EDIT',
                    title: 'NEW COLLECTION TITLE',
                    ctaLabel: 'EXPLORE THE COLLECTION',
                    ctaHref: '/products',
                    images: [{ src: catalog[0]?.image || '', position: 'center 8%' }],
                  },
                ])
              }
            >
              + Add Hero Banner
            </button>
          </div>

          {heroSlides.map((slide, sIdx) => (
            <div key={slide.id || `hs-${sIdx}`} className="admin-nested-card">
              <div className="admin-card-head">
                <strong className="admin-row-title">
                  Banner #{sIdx + 1}: {slide.title || 'Untitled Banner'}
                </strong>
                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="admin-mini-btn"
                    disabled={sIdx === 0}
                    onClick={() => moveItem(heroSlides, setHeroSlides, sIdx, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="admin-mini-btn"
                    disabled={sIdx === heroSlides.length - 1}
                    onClick={() => moveItem(heroSlides, setHeroSlides, sIdx, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="admin-mini-btn is-danger"
                    onClick={() =>
                      setHeroSlides((prev) => prev.filter((_, i) => i !== sIdx))
                    }
                  >
                    Delete Banner
                  </button>
                </div>
              </div>

              <div className="form-row-2">
                <label className="form-field">
                  <span>Banner Tag Pill (optional overlay badge)</span>
                  <input
                    className="form-input"
                    value={slide.tag || ''}
                    placeholder="e.g. LIMITED EDITION, FESTIVE SPECIAL, FLAT 10% OFF"
                    onChange={(e) =>
                      setHeroSlides((prev) =>
                        prev.map((row, i) => (i === sIdx ? { ...row, tag: e.target.value } : row)),
                      )
                    }
                  />
                </label>
                <label className="form-field">
                  <span>Eyebrow / Sub-Heading</span>
                  <input
                    className="form-input"
                    value={slide.eyebrow || ''}
                    placeholder="e.g. NEW LAUNCH · DEC 2026"
                    onChange={(e) =>
                      setHeroSlides((prev) =>
                        prev.map((row, i) =>
                          i === sIdx ? { ...row, eyebrow: e.target.value } : row,
                        ),
                      )
                    }
                  />
                </label>
              </div>

              <div className="form-row-2">
                <label className="form-field">
                  <span>Banner Heading</span>
                  <input
                    className="form-input"
                    value={slide.title || ''}
                    placeholder="e.g. PARNIKA & LUMINOUS TIDES"
                    onChange={(e) =>
                      setHeroSlides((prev) =>
                        prev.map((row, i) =>
                          i === sIdx ? { ...row, title: e.target.value } : row,
                        ),
                      )
                    }
                  />
                </label>
                <div className="form-row-2" style={{ gap: '10px' }}>
                  <label className="form-field">
                    <span>Button Label</span>
                    <input
                      className="form-input"
                      value={slide.ctaLabel || ''}
                      onChange={(e) =>
                        setHeroSlides((prev) =>
                          prev.map((row, i) =>
                            i === sIdx ? { ...row, ctaLabel: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </label>
                  <label className="form-field">
                    <span>Button Link</span>
                    <input
                      className="form-input"
                      value={slide.ctaHref || ''}
                      placeholder="/products"
                      onChange={(e) =>
                        setHeroSlides((prev) =>
                          prev.map((row, i) =>
                            i === sIdx ? { ...row, ctaHref: e.target.value } : row,
                          ),
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              {/* Banner Layout Selector + Panel Photos */}
              <div style={{ display: 'grid', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <span className="admin-card-meta">Banner Layout</span>
                  <div className="admin-subtabs-row">
                    {[
                      { count: 1, label: 'Single Banner (1 Image)' },
                      { count: 2, label: 'Split (2 Images)' },
                      { count: 3, label: 'Triptych (3 Images)' },
                    ].map((opt) => {
                      const currentCount = slide.images?.length || 0
                      const isActive = currentCount === opt.count
                      return (
                        <button
                          key={opt.count}
                          type="button"
                          className={`admin-chip-btn ${isActive ? 'is-selected' : ''}`}
                          onClick={() =>
                            setHeroSlides((prev) =>
                              prev.map((row, i) => {
                                if (i !== sIdx) return row
                                const existing = Array.isArray(row.images) ? [...row.images] : []
                                while (existing.length < opt.count) {
                                  existing.push({ src: '', position: 'center 8%' })
                                }
                                return { ...row, images: existing.slice(0, opt.count) }
                              }),
                            )
                          }
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {(slide.images || []).map((panel, pIdx) => {
                  const key = `hs-${sIdx}-${pIdx}`
                  const isSingle = (slide.images?.length || 0) === 1
                  return (
                    <div key={key} className="admin-media-edit-row">
                      {panel.src ? (
                        <img src={panel.src} alt="" className="admin-row-thumb" />
                      ) : (
                        <div className="admin-row-thumb" />
                      )}
                      <input
                        className="form-input"
                        placeholder={
                          isSingle
                            ? 'Single banner image URL or click Upload ->'
                            : `Panel ${pIdx + 1} image URL or /designs/...`
                        }
                        value={panel.src || ''}
                        onChange={(e) =>
                          setHeroSlides((prev) =>
                            prev.map((row, i) =>
                              i === sIdx
                                ? {
                                    ...row,
                                    images: row.images.map((p, j) =>
                                      j === pIdx ? { ...p, src: e.target.value } : p,
                                    ),
                                  }
                                : row,
                            ),
                          )
                        }
                      />
                      <button
                        type="button"
                        className="admin-mini-btn is-active"
                        onClick={() =>
                          triggerUpload(key, (url) =>
                            setHeroSlides((prev) =>
                              prev.map((row, i) =>
                                i === sIdx
                                  ? {
                                      ...row,
                                      images: row.images.map((p, j) =>
                                        j === pIdx ? { ...p, src: url } : p,
                                      ),
                                    }
                                  : row,
                              ),
                            ),
                          )
                        }
                      >
                        {uploadingKey === key
                          ? '...'
                          : isSingle
                            ? 'Upload Banner'
                            : 'Upload'}
                      </button>
                      <button
                        type="button"
                        className="admin-mini-btn is-danger"
                        disabled={isSingle}
                        onClick={() =>
                          setHeroSlides((prev) =>
                            prev.map((row, i) =>
                              i === sIdx
                                ? {
                                    ...row,
                                    images: row.images.filter((_, j) => j !== pIdx),
                                  }
                                : row,
                            ),
                          )
                        }
                      >
                        Remove
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── SUB-TAB 2: EDITORIAL TILES & RUNWAY LOOKBOOK ─── */}
      {subTab === 'lookbook' && (
        <>
          <div className="admin-card">
            <div className="admin-card-head">
              <h3 className="admin-card-title">3-Column Editorial Collection Banners</h3>
              <button
                type="button"
                className="admin-chip-btn"
                onClick={() =>
                  setEditorialTiles((prev) => [
                    ...prev,
                    {
                      key: `tile-${Date.now()}`,
                      title: 'NEW EDIT',
                      tag: '',
                      ctaLabel: 'View Products',
                      href: '/products',
                      image: catalog[0]?.image || '',
                    },
                  ])
                }
              >
                + Add Tile
              </button>
            </div>

            {editorialTiles.map((tile, idx) => {
              const key = `tile-${idx}`
              return (
                <div key={tile.key || key} className="admin-nested-card">
                  <div className="admin-media-edit-row">
                    {tile.image ? (
                      <img src={tile.image} alt="" className="admin-row-thumb" />
                    ) : (
                      <div className="admin-row-thumb" />
                    )}
                    <input
                      className="form-input"
                      placeholder="Image URL or /designs/..."
                      value={tile.image || ''}
                      onChange={(e) =>
                        setEditorialTiles((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, image: e.target.value } : row,
                          ),
                        )
                      }
                    />
                    <button
                      type="button"
                      className="admin-mini-btn is-active"
                      onClick={() =>
                        triggerUpload(key, (url) =>
                          setEditorialTiles((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, image: url } : row)),
                          ),
                        )
                      }
                    >
                      {uploadingKey === key ? '...' : 'Upload'}
                    </button>
                    <button
                      type="button"
                      className="admin-mini-btn is-danger"
                      onClick={() =>
                        setEditorialTiles((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      Remove
                    </button>
                  </div>

                  <div className="form-row-2">
                    <label className="form-field">
                      <span>Tile Title</span>
                      <input
                        className="form-input"
                        value={tile.title || ''}
                        onChange={(e) =>
                          setEditorialTiles((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, title: e.target.value } : row,
                            ),
                          )
                        }
                      />
                    </label>
                    <label className="form-field">
                      <span>Corner Tag Pill (optional)</span>
                      <input
                        className="form-input"
                        value={tile.tag || ''}
                        placeholder="e.g. TRENDING, NEW"
                        onChange={(e) =>
                          setEditorialTiles((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, tag: e.target.value } : row,
                            ),
                          )
                        }
                      />
                    </label>
                  </div>

                  <div className="form-row-2">
                    <label className="form-field">
                      <span>Button Label</span>
                      <input
                        className="form-input"
                        value={tile.ctaLabel || 'View Products'}
                        onChange={(e) =>
                          setEditorialTiles((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, ctaLabel: e.target.value } : row,
                            ),
                          )
                        }
                      />
                    </label>
                    <label className="form-field">
                      <span>Link URL</span>
                      <input
                        className="form-input"
                        value={tile.href || ''}
                        placeholder="/products?category=Sarees"
                        onChange={(e) =>
                          setEditorialTiles((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, href: e.target.value } : row,
                            ),
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="admin-card">
            <div className="admin-card-head">
              <h3 className="admin-card-title">Runway &amp; Studio Looks Carousel</h3>
              <button
                type="button"
                className="admin-chip-btn"
                onClick={() =>
                  setLookbookItems((prev) => [
                    ...prev,
                    {
                      id: `look-${Date.now()}`,
                      title: catalog[0]?.title || 'New Look',
                      subtitle: catalog[0]?.collection || '',
                      tag: '',
                      href: catalog[0] ? `/products/${catalog[0].id}` : '/products',
                      image: catalog[0]?.image || '',
                    },
                  ])
                }
              >
                + Add Look Card
              </button>
            </div>

            {lookbookItems.map((look, idx) => {
              const key = `look-${idx}`
              return (
                <div key={look.id || key} className="admin-nested-card">
                  <div className="admin-media-edit-row">
                    {look.image ? (
                      <img src={look.image} alt="" className="admin-row-thumb" />
                    ) : (
                      <div className="admin-row-thumb" />
                    )}
                    <input
                      className="form-input"
                      placeholder="Image URL or /designs/..."
                      value={look.image || ''}
                      onChange={(e) =>
                        setLookbookItems((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, image: e.target.value } : row,
                          ),
                        )
                      }
                    />
                    <button
                      type="button"
                      className="admin-mini-btn is-active"
                      onClick={() =>
                        triggerUpload(key, (url) =>
                          setLookbookItems((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, image: url } : row)),
                          ),
                        )
                      }
                    >
                      {uploadingKey === key ? '...' : 'Upload'}
                    </button>
                    <button
                      type="button"
                      className="admin-mini-btn is-danger"
                      onClick={() =>
                        setLookbookItems((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      Remove
                    </button>
                  </div>

                  <div className="form-row-2">
                    <label className="form-field">
                      <span>Look Title</span>
                      <input
                        className="form-input"
                        value={look.title || ''}
                        onChange={(e) =>
                          setLookbookItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, title: e.target.value } : row,
                            ),
                          )
                        }
                      />
                    </label>
                    <label className="form-field">
                      <span>Subtitle &amp; Optional Tag</span>
                      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '8px' }}>
                        <input
                          className="form-input"
                          placeholder="Subtitle"
                          value={look.subtitle || ''}
                          onChange={(e) =>
                            setLookbookItems((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, subtitle: e.target.value } : row,
                              ),
                            )
                          }
                        />
                        <input
                          className="form-input"
                          placeholder="Tag (optional)"
                          value={look.tag || ''}
                          onChange={(e) =>
                            setLookbookItems((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, tag: e.target.value } : row,
                              ),
                            )
                          }
                        />
                      </div>
                    </label>
                  </div>

                  <label className="form-field">
                    <span>Link To Live Product</span>
                    <select
                      className="form-input"
                      value={look.href || ''}
                      onChange={(e) =>
                        setLookbookItems((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, href: e.target.value } : row,
                          ),
                        )
                      }
                    >
                      <option value={look.href || '/products'}>
                        Current: {look.href || '/products'}
                      </option>
                      {catalog.map((p) => (
                        <option key={p.id} value={`/products/${p.id}`}>
                          {p.title} ({p.id})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* ─── SUB-TAB 3: HOMEPAGE HEADINGS & FOOTER ─── */}
      {subTab === 'headings' && (
        <>
          <div className="admin-card">
            <div className="admin-card-head">
              <h3 className="admin-card-title">Homepage Section Headers</h3>
            </div>

            <div className="form-row-2">
              <label className="form-field">
                <span>Latest Releases — Subheading</span>
                <input
                  className="form-input"
                  value={content.latestSubheading}
                  onChange={(e) => setContentField('latestSubheading', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Latest Releases — Heading</span>
                <input
                  className="form-input"
                  value={content.latestTitle}
                  onChange={(e) => setContentField('latestTitle', e.target.value)}
                />
              </label>
            </div>

            <div className="form-row-2">
              <label className="form-field">
                <span>Carousel — Subheading</span>
                <input
                  className="form-input"
                  value={content.carouselSubheading}
                  onChange={(e) => setContentField('carouselSubheading', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Carousel — Heading</span>
                <input
                  className="form-input"
                  value={content.carouselTitle}
                  onChange={(e) => setContentField('carouselTitle', e.target.value)}
                />
              </label>
            </div>

            <div className="form-row-2">
              <label className="form-field">
                <span>Featured Collection — Subheading</span>
                <input
                  className="form-input"
                  value={content.featuredSubheading}
                  onChange={(e) => setContentField('featuredSubheading', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Collections Timeline — Heading</span>
                <input
                  className="form-input"
                  value={content.collectionsTitle}
                  onChange={(e) => setContentField('collectionsTitle', e.target.value)}
                />
              </label>
            </div>

            <div className="form-row-2">
              <label className="form-field">
                <span>Runway &amp; Studio Looks — Heading</span>
                <input
                  className="form-input"
                  value={content.lookbookTitle}
                  onChange={(e) => setContentField('lookbookTitle', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Latest Releases — Button Label</span>
                <input
                  className="form-input"
                  value={content.latestCta}
                  onChange={(e) => setContentField('latestCta', e.target.value)}
                />
              </label>
            </div>

            <div className="form-row-2">
              <label className="form-field">
                <span>Carousel — Button Label</span>
                <input
                  className="form-input"
                  value={content.carouselCta}
                  onChange={(e) => setContentField('carouselCta', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Featured Collection — Button Label</span>
                <input
                  className="form-input"
                  value={content.featuredCta}
                  onChange={(e) => setContentField('featuredCta', e.target.value)}
                />
              </label>
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-card-head">
              <h3 className="admin-card-title">Footer Heading, Paragraph &amp; Legal Text</h3>
            </div>

            <div className="form-row-2">
              <label className="form-field">
                <span>About Column Heading</span>
                <input
                  className="form-input"
                  value={content.footerAboutHeading}
                  onChange={(e) => setContentField('footerAboutHeading', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Newsletter Heading</span>
                <input
                  className="form-input"
                  value={content.footerNewsletterHeading}
                  onChange={(e) => setContentField('footerNewsletterHeading', e.target.value)}
                />
              </label>
            </div>

            <label className="form-field">
              <span>Footer Paragraph (About The Brand)</span>
              <textarea
                className="form-textarea"
                value={content.footerAboutText}
                onChange={(e) => setContentField('footerAboutText', e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Newsletter Description</span>
              <input
                className="form-input"
                value={content.footerNewsletterText}
                onChange={(e) => setContentField('footerNewsletterText', e.target.value)}
              />
            </label>

            <div className="form-row-2">
              <label className="form-field">
                <span>Copyright Text</span>
                <input
                  className="form-input"
                  value={content.footerCopyright}
                  onChange={(e) => setContentField('footerCopyright', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Bottom-Right Tagline</span>
                <input
                  className="form-input"
                  value={content.footerTagline}
                  onChange={(e) => setContentField('footerTagline', e.target.value)}
                />
              </label>
            </div>
          </div>
        </>
      )}

      {/* ─── SUB-TAB 4: ABOUT & CONTACT COPY ─── */}
      {subTab === 'pages' && (
        <>
          <div className="admin-card">
            <div className="admin-card-head">
              <h3 className="admin-card-title">About / Our Story Page Copy</h3>
            </div>

            <div className="form-row-2">
              <label className="form-field">
                <span>Hero Subheading</span>
                <input
                  className="form-input"
                  value={content.aboutHeroSubheading}
                  onChange={(e) => setContentField('aboutHeroSubheading', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Hero Heading</span>
                <input
                  className="form-input"
                  value={content.aboutHeroTitle}
                  onChange={(e) => setContentField('aboutHeroTitle', e.target.value)}
                />
              </label>
            </div>

            <label className="form-field">
              <span>Hero Subtitle</span>
              <input
                className="form-input"
                value={content.aboutHeroSubtitle}
                onChange={(e) => setContentField('aboutHeroSubtitle', e.target.value)}
              />
            </label>

            <div className="form-row-2">
              <label className="form-field">
                <span>Story Section Subheading</span>
                <input
                  className="form-input"
                  value={content.aboutBrandSubheading}
                  onChange={(e) => setContentField('aboutBrandSubheading', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Story Section Heading</span>
                <input
                  className="form-input"
                  value={content.aboutBrandTitle}
                  onChange={(e) => setContentField('aboutBrandTitle', e.target.value)}
                />
              </label>
            </div>

            <label className="form-field">
              <span>Story Paragraph 1</span>
              <textarea
                className="form-textarea"
                value={content.aboutParagraph1}
                onChange={(e) => setContentField('aboutParagraph1', e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Story Paragraph 2</span>
              <textarea
                className="form-textarea"
                value={content.aboutParagraph2}
                onChange={(e) => setContentField('aboutParagraph2', e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Story Paragraph 3</span>
              <textarea
                className="form-textarea"
                value={content.aboutParagraph3}
                onChange={(e) => setContentField('aboutParagraph3', e.target.value)}
              />
            </label>

            <div className="form-row-2">
              <label className="form-field">
                <span>Pillar 1 Title</span>
                <input
                  className="form-input"
                  value={content.aboutPillar1Title}
                  onChange={(e) => setContentField('aboutPillar1Title', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Pillar 1 Text</span>
                <input
                  className="form-input"
                  value={content.aboutPillar1Text}
                  onChange={(e) => setContentField('aboutPillar1Text', e.target.value)}
                />
              </label>
            </div>

            <div className="form-row-2">
              <label className="form-field">
                <span>Pillar 2 Title</span>
                <input
                  className="form-input"
                  value={content.aboutPillar2Title}
                  onChange={(e) => setContentField('aboutPillar2Title', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Pillar 2 Text</span>
                <input
                  className="form-input"
                  value={content.aboutPillar2Text}
                  onChange={(e) => setContentField('aboutPillar2Text', e.target.value)}
                />
              </label>
            </div>

            <div className="form-row-2">
              <label className="form-field">
                <span>Pillar 3 Title</span>
                <input
                  className="form-input"
                  value={content.aboutPillar3Title}
                  onChange={(e) => setContentField('aboutPillar3Title', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Pillar 3 Text</span>
                <input
                  className="form-input"
                  value={content.aboutPillar3Text}
                  onChange={(e) => setContentField('aboutPillar3Text', e.target.value)}
                />
              </label>
            </div>

            <div className="form-row-2">
              <label className="form-field">
                <span>Atelier Section Subheading</span>
                <input
                  className="form-input"
                  value={content.aboutAtelierSubheading}
                  onChange={(e) => setContentField('aboutAtelierSubheading', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Atelier Section Heading</span>
                <input
                  className="form-input"
                  value={content.aboutAtelierTitle}
                  onChange={(e) => setContentField('aboutAtelierTitle', e.target.value)}
                />
              </label>
            </div>

            <label className="form-field">
              <span>Atelier Section Paragraph</span>
              <textarea
                className="form-textarea"
                value={content.aboutAtelierText}
                onChange={(e) => setContentField('aboutAtelierText', e.target.value)}
              />
            </label>
          </div>

          <div className="admin-card">
            <div className="admin-card-head">
              <h3 className="admin-card-title">Contact Page Copy</h3>
            </div>

            <div className="form-row-2">
              <label className="form-field">
                <span>Contact Hero Subheading</span>
                <input
                  className="form-input"
                  value={content.contactHeroSubheading}
                  onChange={(e) => setContentField('contactHeroSubheading', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Contact Hero Heading</span>
                <input
                  className="form-input"
                  value={content.contactHeroTitle}
                  onChange={(e) => setContentField('contactHeroTitle', e.target.value)}
                />
              </label>
            </div>

            <label className="form-field">
              <span>Contact Hero Subtitle</span>
              <input
                className="form-input"
                value={content.contactHeroSubtitle}
                onChange={(e) => setContentField('contactHeroSubtitle', e.target.value)}
              />
            </label>

            <div className="form-row-2">
              <label className="form-field">
                <span>Inquiries Subheading</span>
                <input
                  className="form-input"
                  value={content.contactInfoSubheading}
                  onChange={(e) => setContentField('contactInfoSubheading', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Inquiries Heading</span>
                <input
                  className="form-input"
                  value={content.contactInfoTitle}
                  onChange={(e) => setContentField('contactInfoTitle', e.target.value)}
                />
              </label>
            </div>

            <label className="form-field">
              <span>Inquiries Text</span>
              <input
                className="form-input"
                value={content.contactInfoText}
                onChange={(e) => setContentField('contactInfoText', e.target.value)}
              />
            </label>

            <div className="form-row-2">
              <label className="form-field">
                <span>Bespoke Commissions Subheading</span>
                <input
                  className="form-input"
                  value={content.contactCustomSubheading}
                  onChange={(e) => setContentField('contactCustomSubheading', e.target.value)}
                />
              </label>
              <label className="form-field">
                <span>Bespoke Commissions Heading</span>
                <input
                  className="form-input"
                  value={content.contactCustomTitle}
                  onChange={(e) => setContentField('contactCustomTitle', e.target.value)}
                />
              </label>
            </div>

            <label className="form-field">
              <span>Bespoke Commissions Text</span>
              <input
                className="form-input"
                value={content.contactCustomText}
                onChange={(e) => setContentField('contactCustomText', e.target.value)}
              />
            </label>
          </div>
        </>
      )}

      <div className="admin-save-bar">
        <button type="submit" className="btn btn-primary" disabled={saving || Boolean(uploadingKey)}>
          {saving ? 'Saving Live...' : 'Save Site Content & Banners'}
        </button>
      </div>
    </form>
  )
}
