/** Every customer-facing string exists in both languages. Arabic leads. */
export interface Bilingual {
  ar: string
  en: string
}

/** Category accents come from the Hassad packaging. */
export type Accent = 'navy' | 'red' | 'maroon' | 'copper'

/** The drawn placeholder used until a drink has a photo. */
export type Illustration = 'cup' | 'glass' | 'dripper' | 'bag' | 'plate'

export interface Category {
  id: string
  name: Bilingual
  accent: Accent
  illustration: Illustration
  sort: number
  hidden: boolean
  /** Set for a sub-category (e.g. V60 › Fruity); null for a top-level category. */
  parentId: string | null
}

export interface Photo {
  url: string
  /** 'cutout' = transparent PNG source, stands out of the tile.
   *  'photo'  = ordinary photo, shown in a ringed circle. */
  kind: 'cutout' | 'photo'
  /** Framing for 'photo' kind: zoom 1–2, focal point in % of the image. */
  zoom: number
  x: number
  y: number
}

/** Origin / process / tasting notes. Shown for filter coffees and beans. */
export interface CoffeeDetails {
  origin: Bilingual
  process: Bilingual
  notes: Bilingual[]
}

export interface MenuItem {
  id: string
  categoryId: string
  name: Bilingual
  description: Bilingual
  /** Price in halalas (1 SAR = 100) so money is never a float. */
  price: number
  /** Optional size label, e.g. 250 غ / 250 g for retail beans. */
  size: Bilingual | null
  /** Tile colour as #RRGGBB. Extrusion, shadow and text colour derive from it. */
  color: string
  photo: Photo | null
  /** ISO date (Asia/Riyadh) the item was marked sold out. Expires at midnight. */
  soldOutOn: string | null
  details: CoffeeDetails | null
  sort: number
  /** Reserved for the future Foodics integration. */
  foodicsId: string | null
}

export interface MenuData {
  categories: Category[]
  items: MenuItem[]
  /** When this snapshot was fetched (ms). */
  fetchedAt: number
}
