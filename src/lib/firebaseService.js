import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  writeBatch,
} from 'firebase/firestore'
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage'
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'
import { ADMIN_EMAIL_ALLOWLIST, auth, db, isFirebaseConfigured, storage } from './firebase.js'
import { compressImageToBlob } from '../utils/imageUpload.js'

const PRODUCTS_COLLECTION = 'products'
const SETTINGS_DOC_PATH = ['settings', 'storefront']

function sortProducts(list) {
  return [...list].sort((a, b) => {
    const aOrder = typeof a.orderIndex === 'number' ? a.orderIndex : Number.MAX_SAFE_INTEGER
    const bOrder = typeof b.orderIndex === 'number' ? b.orderIndex : Number.MAX_SAFE_INTEGER
    if (aOrder !== bOrder) return aOrder - bOrder
    return (b.updatedAt || 0) - (a.updatedAt || 0)
  })
}

export function isAuthorizedAdminEmail(email) {
  if (!email) return false
  if (ADMIN_EMAIL_ALLOWLIST.length === 0) return true
  return ADMIN_EMAIL_ALLOWLIST.includes(email.trim().toLowerCase())
}

export function subscribeToCatalog(onData, onError) {
  if (!isFirebaseConfigured || !db) return () => {}
  const colRef = collection(db, PRODUCTS_COLLECTION)
  return onSnapshot(
    colRef,
    (snapshot) => {
      const items = snapshot.docs.map((snap) => ({
        ...snap.data(),
        id: snap.id,
      }))
      onData(sortProducts(items))
    },
    (error) => {
      if (onError) onError(error)
    },
  )
}

export function subscribeToSettings(onData, onError) {
  if (!isFirebaseConfigured || !db) return () => {}
  const docRef = doc(db, SETTINGS_DOC_PATH[0], SETTINGS_DOC_PATH[1])
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(snapshot.data())
      } else {
        onData(null)
      }
    },
    (error) => {
      if (onError) onError(error)
    },
  )
}

export async function saveProductToCloud(product) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured yet.')
  }
  const cleanPayload = { ...product }
  Object.keys(cleanPayload).forEach((key) => {
    if (cleanPayload[key] === undefined) delete cleanPayload[key]
  })
  const docRef = doc(db, PRODUCTS_COLLECTION, cleanPayload.id)
  await setDoc(
    docRef,
    {
      ...cleanPayload,
      updatedAt: Date.now(),
    },
    { merge: true },
  )
}

export async function deleteProductFromCloud(productId) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured yet.')
  }
  await deleteDoc(doc(db, PRODUCTS_COLLECTION, productId))
}

export async function saveSettingsToCloud(settings) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured yet.')
  }
  const safeSettings = { ...settings }
  delete safeSettings.adminPasscode
  const docRef = doc(db, SETTINGS_DOC_PATH[0], SETTINGS_DOC_PATH[1])
  await setDoc(
    docRef,
    {
      ...safeSettings,
      updatedAt: Date.now(),
    },
    { merge: true },
  )
}

export async function seedCatalogToCloud(items, settings) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured yet.')
  }
  const batch = writeBatch(db)
  const now = Date.now()
  items.forEach((item, index) => {
    const cleanItem = { ...item }
    Object.keys(cleanItem).forEach((key) => {
      if (cleanItem[key] === undefined) delete cleanItem[key]
    })
    const refDoc = doc(db, PRODUCTS_COLLECTION, cleanItem.id)
    batch.set(refDoc, {
      ...cleanItem,
      orderIndex: typeof cleanItem.orderIndex === 'number' ? cleanItem.orderIndex : index,
      updatedAt: now,
    })
  })

  if (settings) {
    const safeSettings = { ...settings }
    delete safeSettings.adminPasscode
    const settingsRef = doc(db, SETTINGS_DOC_PATH[0], SETTINGS_DOC_PATH[1])
    batch.set(settingsRef, { ...safeSettings, updatedAt: now }, { merge: true })
  }

  await batch.commit()
}

export async function uploadProductImageToStorage(file, productId = 'uploads') {
  if (!isFirebaseConfigured || !storage) {
    throw new Error('Firebase Storage is not configured yet.')
  }
  const blob = await compressImageToBlob(file, { maxDimension: 1400, quality: 0.86 })
  const safeBaseName = (file.name || 'dress-photo')
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  const storagePath = `products/${productId}/${Date.now()}-${safeBaseName || 'photo'}.jpg`
  const fileRef = ref(storage, storagePath)
  await uploadBytes(fileRef, blob, { contentType: 'image/jpeg' })
  return getDownloadURL(fileRef)
}

export async function deleteImageFromStorageByUrl(url) {
  if (!isFirebaseConfigured || !storage || !url) return
  if (!url.includes('firebasestorage.googleapis.com')) return
  try {
    const fileRef = ref(storage, url)
    await deleteObject(fileRef)
  } catch {
    // Ignore missing object or permission errors on cleanup
  }
}

export function subscribeToAuth(onChange) {
  if (!isFirebaseConfigured || !auth) return () => {}
  return onAuthStateChanged(auth, (user) => {
    onChange(user)
  })
}

export async function signInAdminWithFirebase(email, password) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase Auth is not configured yet.')
  }
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
  if (!isAuthorizedAdminEmail(credential.user?.email)) {
    await signOut(auth)
    throw new Error('This account is not authorized to access the admin dashboard.')
  }
  return credential.user
}

export async function signOutAdminFromFirebase() {
  if (!isFirebaseConfigured || !auth) return
  await signOut(auth)
}
