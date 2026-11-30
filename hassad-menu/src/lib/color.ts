/**
 * One stored colour per drink; everything else is derived here in OKLCH so the
 * extrusion and shadow keep the hue instead of going muddy-grey.
 */

type RGB = [number, number, number]

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

export function hexToRgb(hex: string): RGB {
  let h = hex.replace('#', '').trim()
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h.slice(0, 6), 16)
  if (Number.isNaN(n)) return [0.5, 0.5, 0.5]
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export function rgbToHex([r, g, b]: RGB): string {
  const to = (v: number) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase()
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

function rgbToOklch([r, g, b]: RGB): [number, number, number] {
  const lr = toLinear(r), lg = toLinear(g), lb = toLinear(b)
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [L, Math.hypot(A, B), Math.atan2(B, A)]
}

function oklchToRgb([L, C, h]: [number, number, number]): RGB {
  const A = C * Math.cos(h), B = C * Math.sin(h)
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return [
    toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ]
}

function shift(hex: string, dL: number, cScale = 1): string {
  const [L, C, h] = rgbToOklch(hexToRgb(hex))
  return rgbToHex(oklchToRgb([clamp(L + dL), C * cScale, h]))
}

function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map(toLinear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const PAPER = '#FAFBED'
export const INK = '#1C1517'

export interface TilePalette {
  face: string
  /** Extruded bottom edge. */
  edge: string
  /** Darker tint used for the shadow and ring outline. */
  deep: string
  /** Text colour with the best contrast against the face. */
  ink: string
  /** Muted text (English sub-lines). */
  inkSoft: string
  isDark: boolean
}

const cache = new Map<string, TilePalette>()

export function tilePalette(color: string): TilePalette {
  const hit = cache.get(color)
  if (hit) return hit
  const lum = luminance(color)
  // Pick whichever ink has the higher WCAG contrast.
  const contrastPaper = (luminance(PAPER) + 0.05) / (lum + 0.05)
  const contrastInk = (lum + 0.05) / (luminance(INK) + 0.05)
  const isDark = contrastPaper >= contrastInk
  const L = rgbToOklch(hexToRgb(color))[0]
  const p: TilePalette = {
    face: color,
    edge: shift(color, L < 0.35 ? -0.08 : -0.16, 1.05),
    deep: shift(color, L < 0.35 ? -0.14 : -0.3, 0.9),
    ink: isDark ? PAPER : INK,
    inkSoft: isDark ? 'rgba(250,251,237,0.78)' : 'rgba(28,21,23,0.72)',
    isDark,
  }
  cache.set(color, p)
  return p
}

export const ACCENTS = {
  navy: '#1F2A4D',
  red: '#D23B2F',
  maroon: '#9D2A33',
  copper: '#B8693A',
} as const

/**
 * Curated drink colours. Reds, maroons and pinks are left out on purpose:
 * the house photography sits on a red backdrop and those tiles would swallow it.
 */
export const DRINK_SWATCHES: { hex: string; name: string }[] = [
  { hex: '#F2B233', name: 'Saffron' },
  { hex: '#E8D44D', name: 'Lemon' },
  { hex: '#F08A4B', name: 'Apricot' },
  { hex: '#C27236', name: 'Copper' },
  { hex: '#B5CF6B', name: 'Pistachio' },
  { hex: '#6E9A3C', name: 'Matcha' },
  { hex: '#94D6BA', name: 'Mint' },
  { hex: '#187C78', name: 'Teal' },
  { hex: '#8CC4EC', name: 'Sky' },
  { hex: '#2D5BD7', name: 'Cobalt' },
  { hex: '#1F2A4D', name: 'Navy' },
  { hex: '#2A2522', name: 'Espresso' },
  { hex: '#E9DCC0', name: 'Oat' },
  { hex: '#7A8F5B', name: 'Cardamom' },
]
