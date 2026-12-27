function drawCompressedCanvas(file, { maxDimension = 1000, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (JPG, PNG, or WebP).'))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read image file.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Could not decode image file.'))
      img.onload = () => {
        let { width, height } = img
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width)
            width = maxDimension
          } else {
            width = Math.round((width * maxDimension) / height)
            height = maxDimension
          }
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas compression unavailable in this browser.'))
          return
        }
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)
        resolve({ canvas, quality })
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

/**
 * Compresses an image File into a JPEG Data URL (for local fallback mode).
 */
export async function readAndCompressImage(file, options = {}) {
  const { canvas, quality } = await drawCompressedCanvas(file, {
    maxDimension: options.maxDimension ?? 1000,
    quality: options.quality ?? 0.82,
  })
  return canvas.toDataURL('image/jpeg', quality)
}

/**
 * Compresses an image File into a JPEG Blob (for Firebase Storage uploads).
 */
export async function compressImageToBlob(file, options = {}) {
  const { canvas, quality } = await drawCompressedCanvas(file, {
    maxDimension: options.maxDimension ?? 1400,
    quality: options.quality ?? 0.86,
  })
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not encode compressed image.'))
          return
        }
        resolve(blob)
      },
      'image/jpeg',
      quality,
    )
  })
}

export function estimateStorageUsageKB() {
  try {
    let totalBytes = 0
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i)
      const val = key ? window.localStorage.getItem(key) || '' : ''
      totalBytes += (key.length + val.length) * 2
    }
    return Math.round(totalBytes / 1024)
  } catch {
    return 0
  }
}
