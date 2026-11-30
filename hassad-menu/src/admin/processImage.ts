/**
 * Runs in the browser before upload, so there is no server code to maintain:
 *  1. honour EXIF orientation, scale the long side down to 1200px
 *  2. detect a transparent background → 'cutout', otherwise 'photo'
 *  3. trim empty margins around cut-outs so they sit well on the tile
 *  4. encode WebP (WASM encoder: iPad Safari can't reliably encode WebP natively)
 */
const MAX = 1200

export interface ProcessedImage {
  blob: Blob
  kind: 'cutout' | 'photo'
  width: number
  height: number
}

export async function processImage(file: File): Promise<ProcessedImage> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()

  let data = ctx.getImageData(0, 0, w, h)
  const kind = hasTransparency(data) ? 'cutout' : 'photo'

  if (kind === 'cutout') {
    const box = opaqueBounds(data)
    if (box) {
      const pad = Math.round(Math.max(box.w, box.h) * 0.04)
      const x = Math.max(0, box.x - pad)
      const y = Math.max(0, box.y - pad)
      const cw = Math.min(w - x, box.w + pad * 2)
      const ch = Math.min(h - y, box.h + pad * 2)
      data = ctx.getImageData(x, y, cw, ch)
    }
  }

  const blob = await encodeWebp(data)
  return { blob, kind, width: data.width, height: data.height }
}

/** More than 0.5% clearly transparent pixels, or transparent corners. */
function hasTransparency({ data, width, height }: ImageData): boolean {
  const corners = [0, width - 1, (height - 1) * width, height * width - 1]
  if (corners.some((i) => data[i * 4 + 3] < 16)) return true
  let clear = 0
  const step = 4 * 7 // sample every 7th pixel
  for (let i = 3; i < data.length; i += step) if (data[i] < 240) clear++
  return clear / (data.length / step) > 0.005
}

function opaqueBounds({ data, width, height }: ImageData) {
  let minX = width, minY = height, maxX = -1, maxY = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 24) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 }
}

async function encodeWebp(img: ImageData): Promise<Blob> {
  try {
    const { encode } = await import('@jsquash/webp')
    const buf = await encode(img, { quality: 82 })
    return new Blob([buf], { type: 'image/webp' })
  } catch {
    // Fallback: native encoder (Chrome/Edge/Firefox; newer Safari).
    const c = document.createElement('canvas')
    c.width = img.width
    c.height = img.height
    c.getContext('2d')!.putImageData(img, 0, 0)
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/webp', 0.82))
    if (!blob || blob.type !== 'image/webp') throw new Error('This browser could not convert the photo to WebP.')
    return blob
  }
}
