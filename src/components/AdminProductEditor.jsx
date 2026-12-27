import { useRef, useState } from 'react'
import { filterColors, sizeOptions } from '../data/designs.js'
import { isFirebaseConfigured, isFirebaseStorageEnabled } from '../lib/firebase.js'
import {
  deleteImageFromStorageByUrl,
  uploadProductImageToStorage,
} from '../lib/firebaseService.js'
import { readAndCompressImage } from '../utils/imageUpload.js'

const CATEGORY_OPTIONS = [
  'Sarees',
  'Womenswear',
  'Menswear',
  'Kidswear',
  'Accessories',
  'Design Details',
]

const AVAILABILITY_OPTIONS = [
  'Made to order',
  'Dispatches in 7 days',
  'Custom order',
  'Runway piece',
  'Design reference',
]

const BADGE_PRESETS = [
  '',
  'NEW LAUNCH',
  'SPECIAL EDITION',
  'GLOW EDITION',
  'LIMITED EDITION',
  'MADE TO ORDER',
  'CUSTOM ORDER',
  'KIDSWEAR',
  'RUNWAY PIECE',
  'TECHNICAL SHEET',
]

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function buildInitialDraft(product) {
  if (product) {
    const gallery = Array.isArray(product.gallery) && product.gallery.length > 0
      ? product.gallery
      : product.image
        ? [product.image]
        : []
    return {
      ...product,
      sizes: Array.isArray(product.sizes) ? [...product.sizes] : ['S', 'M', 'L', 'XL', 'Custom'],
      gallery,
      image: product.image || gallery[0] || '',
      altImage: product.altImage || gallery[1] || product.image || gallery[0] || '',
      featured: Boolean(product.featured),
      isNew: Boolean(product.isNew),
      cardContain: Boolean(product.cardContain),
    }
  }

  return {
    id: '',
    sku: `NB-${Date.now().toString().slice(-4)}`,
    title: '',
    designer: 'Niharika Badri',
    category: 'Womenswear',
    collection: '',
    color: 'Teal',
    colorHex: '#1f7f7d',
    material: 'Pure Chanderi Silk',
    components: '1 Piece',
    care: 'Dry Clean Only',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom'],
    image: '',
    altImage: '',
    gallery: [],
    price: 'Price on request',
    shipNote: 'Made to order',
    badge: 'NEW LAUNCH',
    featured: true,
    isNew: true,
    cardContain: false,
    shortDescription: '',
    fullDescription: '',
  }
}

export default function AdminProductEditor({ product, onSave, onCancel }) {
  const isEditing = Boolean(product)
  const [draft, setDraft] = useState(() => buildInitialDraft(product))
  const [photoUrlInput, setPhotoUrlInput] = useState('')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)
  const replaceInputRef = useRef(null)
  const replaceTargetIdxRef = useRef(-1)

  const setField = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const toggleSize = (size) => {
    setDraft((current) => {
      const exists = current.sizes.includes(size)
      const nextSizes = exists
        ? current.sizes.filter((s) => s !== size)
        : sizeOptions.filter((s) => s === size || current.sizes.includes(s))
      return { ...current, sizes: nextSizes }
    })
  }

  const addImagesToGallery = (newUrls) => {
    if (!newUrls.length) return
    setDraft((current) => {
      const gallery = [...current.gallery, ...newUrls]
      const image = current.image || gallery[0]
      const altImage =
        current.altImage && current.altImage !== image
          ? current.altImage
          : gallery.find((url) => url !== image) || image
      return { ...current, gallery, image, altImage }
    })
  }

  const handleFilesSelected = async (fileList) => {
    const files = Array.from(fileList || []).filter((file) =>
      file.type.startsWith('image/'),
    )
    if (!files.length) {
      setError('Please choose image files (JPG, PNG, or WebP).')
      return
    }
    setUploading(true)
    setError('')
    try {
      const targetKey = draft.id || slugify(draft.title) || 'uploads'
      const uploadedUrls = await Promise.all(
        files.map((file) =>
          isFirebaseStorageEnabled
            ? uploadProductImageToStorage(file, targetKey)
            : readAndCompressImage(file, { maxDimension: 860, quality: 0.78 }),
        ),
      )
      addImagesToGallery(uploadedUrls)
    } catch (err) {
      setError(err.message || 'Failed to upload selected image(s).')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleReplacePhoto = async (event) => {
    const file = event.target.files?.[0]
    const targetIdx = replaceTargetIdxRef.current
    if (!file || targetIdx < 0) return

    setUploading(true)
    setError('')
    try {
      const targetKey = draft.id || slugify(draft.title) || 'uploads'
      const newUrl = isFirebaseStorageEnabled
        ? await uploadProductImageToStorage(file, targetKey)
        : await readAndCompressImage(file, { maxDimension: 860, quality: 0.78 })
      const oldUrl = draft.gallery[targetIdx]
      if (isFirebaseStorageEnabled && oldUrl && oldUrl !== newUrl) {
        deleteImageFromStorageByUrl(oldUrl)
      }
      setDraft((current) => {
        const gallery = current.gallery.map((url, idx) =>
          idx === targetIdx ? newUrl : url,
        )
        return {
          ...current,
          gallery,
          image: current.image === oldUrl ? newUrl : current.image,
          altImage: current.altImage === oldUrl ? newUrl : current.altImage,
        }
      })
    } catch (err) {
      setError(err.message || 'Failed to replace photo.')
    } finally {
      setUploading(false)
      replaceTargetIdxRef.current = -1
      if (replaceInputRef.current) replaceInputRef.current.value = ''
    }
  }

  const handleAddPhotoUrl = () => {
    const trimmed = photoUrlInput.trim()
    if (!trimmed) return
    addImagesToGallery([trimmed])
    setPhotoUrlInput('')
  }

  const handleRemovePhoto = (index) => {
    const removed = draft.gallery[index]
    if (isFirebaseStorageEnabled && removed) {
      deleteImageFromStorageByUrl(removed)
    }
    setDraft((current) => {
      const gallery = current.gallery.filter((_, idx) => idx !== index)
      const image = current.image === removed ? gallery[0] || '' : current.image
      const altImage =
        current.altImage === removed
          ? gallery.find((url) => url !== image) || image
          : current.altImage
      return { ...current, gallery, image, altImage }
    })
  }

  const handleMovePhoto = (index, direction) => {
    setDraft((current) => {
      const target = index + direction
      if (target < 0 || target >= current.gallery.length) return current
      const gallery = [...current.gallery]
      const [moved] = gallery.splice(index, 1)
      gallery.splice(target, 0, moved)
      return { ...current, gallery }
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const title = draft.title.trim()
    if (!title) {
      setError('Please enter a dress / piece title.')
      return
    }
    if (draft.gallery.length === 0) {
      setError('Please upload or add at least one photo for this piece.')
      return
    }
    if (draft.sizes.length === 0) {
      setError('Please select at least one available size.')
      return
    }

    const finalId = isEditing
      ? product.id
      : `${slugify(title) || 'piece'}-${Date.now().toString().slice(-4)}`
    const primaryImage = draft.image || draft.gallery[0]
    const hoverImage =
      draft.altImage && draft.gallery.includes(draft.altImage)
        ? draft.altImage
        : draft.gallery.find((url) => url !== primaryImage) || primaryImage

    setSaving(true)
    setError('')
    try {
      await onSave({
        ...draft,
        id: finalId,
        title,
        price: draft.price.trim() || 'Price on request',
        sku: draft.sku.trim(),
        collection: draft.collection.trim(),
        material: draft.material.trim(),
        components: draft.components.trim(),
        care: draft.care.trim(),
        shortDescription: draft.shortDescription.trim(),
        fullDescription: draft.fullDescription.trim() || draft.shortDescription.trim(),
        image: primaryImage,
        altImage: hoverImage,
      })
    } catch (err) {
      setError(err.message || 'Failed to save changes.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-editor-shell">
      <div className="admin-editor-topbar">
        <div>
          <p className="section-subheading" style={{ marginBottom: '4px' }}>
            {isEditing ? `Editing ${product.sku || product.id}` : 'New Catalog Entry'}
          </p>
          <h2 className="section-title" style={{ fontSize: '20px' }}>
            {isEditing ? product.title : 'Add New Dress / Piece'}
          </h2>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Back To List
        </button>
      </div>

      <form className="admin-editor-form" onSubmit={handleSubmit}>
        {error && <p className="admin-error-banner">{error}</p>}

        {/* Section 1: Dress Photos Upload & Gallery Manager */}
        <div className="admin-card">
          <div className="admin-card-head">
            <h3 className="admin-card-title">Dress Photos &amp; Gallery</h3>
            <span className="admin-card-meta">
              {draft.gallery.length} {draft.gallery.length === 1 ? 'Photo' : 'Photos'}
            </span>
          </div>

          <div
            className={`admin-dropzone ${dragActive ? 'is-drag' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragActive(false)
              handleFilesSelected(e.dataTransfer.files)
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                fileInputRef.current?.click()
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => handleFilesSelected(e.target.files)}
            />
            <p className="admin-dropzone-title">
              {uploading
                ? isFirebaseStorageEnabled
                  ? 'Uploading photos to Firebase Storage...'
                  : 'Compressing & preparing photos...'
                : 'Click Or Drag & Drop Dress Photos Here'}
            </p>
            <p className="admin-dropzone-hint">
              {isFirebaseStorageEnabled
                ? 'JPG, PNG, or WebP · Uploaded live to Firebase Storage with permanent public URLs'
                : isFirebaseConfigured
                  ? 'JPG, PNG, or WebP · Optimized & synced live in Firestore (100% free Spark plan)'
                  : 'JPG, PNG, or WebP · Local mode (add Firebase .env to sync straight to cloud)'}
            </p>
          </div>

          {/* Hidden replace file input */}
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleReplacePhoto}
          />

          <div className="admin-url-row">
            <input
              type="text"
              className="form-input"
              placeholder="Or paste an image URL / path (e.g. /designs/instagram/parnika-saree-1.jpg)"
              value={photoUrlInput}
              onChange={(e) => setPhotoUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddPhotoUrl()
                }
              }}
            />
            <button type="button" className="btn btn-outline-dark" onClick={handleAddPhotoUrl}>
              Add URL
            </button>
          </div>

          {draft.gallery.length > 0 && (
            <div className="admin-gallery-grid">
              {draft.gallery.map((url, idx) => {
                const isPrimary = draft.image === url
                const isHover = draft.altImage === url && draft.altImage !== draft.image
                return (
                  <div key={`${url.slice(0, 48)}-${idx}`} className="admin-photo-card">
                    <div className="admin-photo-frame">
                      <img src={url} alt={`Gallery item ${idx + 1}`} />
                      <div className="admin-photo-badges">
                        {isPrimary && <span className="admin-pill is-burgundy">Cover</span>}
                        {isHover && <span className="admin-pill">Hover</span>}
                      </div>
                    </div>

                    <div className="admin-photo-actions">
                      <button
                        type="button"
                        className={`admin-mini-btn ${isPrimary ? 'is-active' : ''}`}
                        onClick={() => setField('image', url)}
                      >
                        Cover
                      </button>
                      <button
                        type="button"
                        className={`admin-mini-btn ${isHover ? 'is-active' : ''}`}
                        onClick={() => setField('altImage', url)}
                      >
                        Hover
                      </button>
                      <button
                        type="button"
                        className="admin-mini-btn"
                        onClick={() => {
                          replaceTargetIdxRef.current = idx
                          replaceInputRef.current?.click()
                        }}
                      >
                        Replace
                      </button>
                    </div>

                    <div className="admin-photo-actions">
                      <button
                        type="button"
                        className="admin-mini-btn"
                        disabled={idx === 0}
                        onClick={() => handleMovePhoto(idx, -1)}
                        aria-label="Move photo left"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        className="admin-mini-btn"
                        disabled={idx === draft.gallery.length - 1}
                        onClick={() => handleMovePhoto(idx, 1)}
                        aria-label="Move photo right"
                      >
                        →
                      </button>
                      <button
                        type="button"
                        className="admin-mini-btn is-danger"
                        onClick={() => handleRemovePhoto(idx)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Section 2: Basic Details & Pricing */}
        <div className="admin-card">
          <div className="admin-card-head">
            <h3 className="admin-card-title">Details, Pricing &amp; Availability</h3>
          </div>

          <div className="form-row-2">
            <label className="form-field">
              <span>Dress / Piece Title *</span>
              <input
                className="form-input"
                value={draft.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="e.g. Parnika Floral Saree"
                required
              />
            </label>
            <label className="form-field">
              <span>SKU / Product Code</span>
              <input
                className="form-input"
                value={draft.sku}
                onChange={(e) => setField('sku', e.target.value)}
                placeholder="e.g. LMSS01"
              />
            </label>
          </div>

          <div className="form-row-2">
            <label className="form-field">
              <span>Category</span>
              <select
                className="form-input"
                value={draft.category}
                onChange={(e) => setField('category', e.target.value)}
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Collection Name</span>
              <input
                className="form-input"
                value={draft.collection}
                onChange={(e) => setField('collection', e.target.value)}
                placeholder="e.g. Parnika, Luminous Tides"
              />
            </label>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <span>Price</span>
              <input
                className="form-input"
                value={draft.price}
                onChange={(e) => setField('price', e.target.value)}
                placeholder="e.g. ₹2,299 or Price on request"
              />
              <div className="admin-quick-chips">
                <button
                  type="button"
                  className="admin-chip-btn"
                  onClick={() => setField('price', 'Price on request')}
                >
                  Price on request
                </button>
                <button
                  type="button"
                  className="admin-chip-btn"
                  onClick={() => setField('price', 'Custom quote')}
                >
                  Custom quote
                </button>
                <button
                  type="button"
                  className="admin-chip-btn"
                  onClick={() => setField('price', '₹')}
                >
                  ₹ Amount
                </button>
              </div>
            </div>

            <label className="form-field">
              <span>Order / Dispatch Note</span>
              <select
                className="form-input"
                value={draft.shipNote}
                onChange={(e) => setField('shipNote', e.target.value)}
              >
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-row-2">
            <label className="form-field">
              <span>Corner Badge Label</span>
              <select
                className="form-input"
                value={BADGE_PRESETS.includes(draft.badge) ? draft.badge : ''}
                onChange={(e) => setField('badge', e.target.value)}
              >
                {BADGE_PRESETS.map((badge) => (
                  <option key={badge || 'none'} value={badge}>
                    {badge || 'No Badge'}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Designer / Label</span>
              <input
                className="form-input"
                value={draft.designer}
                onChange={(e) => setField('designer', e.target.value)}
              />
            </label>
          </div>
        </div>

        {/* Section 3: Sizes & Colors */}
        <div className="admin-card">
          <div className="admin-card-head">
            <h3 className="admin-card-title">Sizes Available &amp; Color</h3>
            <div className="admin-quick-chips">
              <button
                type="button"
                className="admin-chip-btn"
                onClick={() => setField('sizes', ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom'])}
              >
                All Sizes
              </button>
              <button
                type="button"
                className="admin-chip-btn"
                onClick={() => setField('sizes', ['S', 'M', 'L', 'XL', 'XXL'])}
              >
                S–XXL
              </button>
              <button
                type="button"
                className="admin-chip-btn"
                onClick={() => setField('sizes', ['Custom'])}
              >
                Custom Only
              </button>
            </div>
          </div>

          <div className="size-swatch-list" style={{ marginBottom: '22px' }}>
            {sizeOptions.map((size) => {
              const active = draft.sizes.includes(size)
              return (
                <button
                  key={size}
                  type="button"
                  className={`size-swatch-btn ${active ? 'is-active' : ''}`}
                  onClick={() => toggleSize(size)}
                >
                  {size}
                </button>
              )
            })}
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <span>Color Filter Group</span>
              <div className="admin-color-row">
                {filterColors.map((col) => (
                  <button
                    key={col.name}
                    type="button"
                    className={`filter-color-swatch ${draft.color === col.name ? 'is-active' : ''}`}
                    style={{ backgroundColor: col.hex }}
                    title={col.name}
                    onClick={() => {
                      setField('color', col.name)
                      setField('colorHex', col.hex)
                    }}
                  />
                ))}
              </div>
            </div>
            <label className="form-field">
              <span>Color Name</span>
              <input
                className="form-input"
                value={draft.color}
                onChange={(e) => setField('color', e.target.value)}
                placeholder="e.g. Emerald, Navy, Teal"
              />
            </label>
          </div>
        </div>

        {/* Section 4: Fabrics, Specs & Descriptions */}
        <div className="admin-card">
          <div className="admin-card-head">
            <h3 className="admin-card-title">Specifications &amp; Descriptions</h3>
          </div>

          <div className="form-row-2">
            <label className="form-field">
              <span>Product Material</span>
              <input
                className="form-input"
                value={draft.material}
                onChange={(e) => setField('material', e.target.value)}
                placeholder="e.g. Pure Chanderi Silk"
              />
            </label>
            <label className="form-field">
              <span>No. of Components</span>
              <input
                className="form-input"
                value={draft.components}
                onChange={(e) => setField('components', e.target.value)}
                placeholder="e.g. 2 Pieces (Saree & Blouse)"
              />
            </label>
          </div>

          <label className="form-field">
            <span>Care Instructions</span>
            <input
              className="form-input"
              value={draft.care}
              onChange={(e) => setField('care', e.target.value)}
              placeholder="Dry Clean Only"
            />
          </label>

          <label className="form-field">
            <span>Short Description (Search &amp; Summary)</span>
            <input
              className="form-input"
              value={draft.shortDescription}
              onChange={(e) => setField('shortDescription', e.target.value)}
              placeholder="Concise one-line overview..."
            />
          </label>

          <label className="form-field">
            <span>Full Description (Product Detail Page)</span>
            <textarea
              className="form-textarea"
              value={draft.fullDescription}
              onChange={(e) => setField('fullDescription', e.target.value)}
              placeholder="Share the story, silhouette, embroidery details, and styling notes..."
            />
          </label>

          <div className="admin-checkbox-row">
            <label className="filter-checkbox-label">
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(e) => setField('featured', e.target.checked)}
              />
              <span>Show in Homepage &ldquo;Latest Releases&rdquo;</span>
            </label>
            <label className="filter-checkbox-label">
              <input
                type="checkbox"
                checked={draft.isNew}
                onChange={(e) => setField('isNew', e.target.checked)}
              />
              <span>Show in &ldquo;New Arrivals&rdquo; Carousel</span>
            </label>
            <label className="filter-checkbox-label">
              <input
                type="checkbox"
                checked={draft.cardContain}
                onChange={(e) => setField('cardContain', e.target.checked)}
              />
              <span>Use Full-Frame (Contain) Card Crop</span>
            </label>
          </div>
        </div>

        <div className="admin-save-bar">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={uploading || saving}>
            {saving
              ? isFirebaseConfigured
                ? 'Saving Live...'
                : 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Publish Piece To Store'}
          </button>
        </div>
      </form>
    </div>
  )
}
