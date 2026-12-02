import { memo } from 'react'
import type { MenuItem } from '../data/types'
import { flagFor, pick, UI, type Lang } from './lang'
import { ItemPhoto } from './parts'
import { Price } from './Riyal'

/** Tall photo card: flag top corner, name and price over the bottom of the photo. */
export const ProductCard = memo(function ProductCard({
  item,
  lang,
  soldOut,
  onOpen,
  className,
}: {
  item: MenuItem
  lang: Lang
  soldOut: boolean
  onOpen: (item: MenuItem) => void
  className?: string
}) {
  const flag = flagFor(item)
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className={`relative block shrink-0 snap-start overflow-hidden rounded-[22px] bg-card text-start shadow-[0_8px_24px_rgba(0,0,0,0.10)] transition-transform duration-150 active:scale-[0.98] ${className ?? ''}`}
      aria-label={`${pick(item.name, lang)}${soldOut ? ` – ${UI[lang].soldOut}` : ''}`}
    >
      <ItemPhoto item={item} className={`absolute inset-0 ${soldOut ? 'grayscale-[0.7]' : ''}`} />

      {/* Legibility gradient under the text */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

      {flag && (
        <span className="absolute start-4 top-4 grid h-9 w-12 place-items-center rounded-[8px] bg-white/90 text-[24px] leading-none shadow-sm">
          {flag}
        </span>
      )}

      {soldOut && (
        <span className="absolute end-4 top-4 rounded-full bg-ink/85 px-3.5 py-1.5 text-[14px] font-semibold text-white">
          {UI[lang].soldOut}
        </span>
      )}

      <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
        <span className="line-clamp-2 text-[22px] font-semibold leading-snug text-white drop-shadow">{pick(item.name, lang)}</span>
        <span className="shrink-0 rounded-[10px] bg-white px-3 py-1.5 text-[17px] font-semibold text-brand">
          <Price halalas={item.price} />
        </span>
      </span>
    </button>
  )
})
