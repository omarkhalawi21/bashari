import { memo } from 'react'
import type { MenuItem } from '../data/types'
import { BiName, ItemPhoto, PricePill } from './parts'
import { Price } from './Riyal'

/** One product, laid out like the Hassad app: grey card, square photo, name, price pill. */
export const ItemCard = memo(function ItemCard({
  item,
  soldOut,
  onOpen,
}: {
  item: MenuItem
  soldOut: boolean
  onOpen: (item: MenuItem) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className={`flex w-full items-stretch gap-4 rounded-[22px] bg-card p-2.5 text-start transition-transform duration-150 active:scale-[0.985] ${
        soldOut ? 'opacity-45' : ''
      }`}
      dir="ltr"
      aria-label={`${item.name.en} ${item.name.ar}${soldOut ? ' – sold out' : ''}`}
    >
      <ItemPhoto item={item} className="size-[128px] shrink-0 rounded-[18px]" />
      <span className="flex min-w-0 flex-1 flex-col justify-between py-1.5 pe-1">
        <BiName name={item.name} className="line-clamp-3 text-[17px] leading-[1.45] text-ink" />
        <span className="mt-2 flex items-center gap-2">
          <PricePill className="bg-white text-[16px]">
            <Price halalas={item.price} />
          </PricePill>
          {soldOut && (
            <span className="rounded-full bg-ink/80 px-3 py-1 text-[12.5px] font-medium text-white">
              Sold out · <bdi lang="ar">نفد</bdi>
            </span>
          )}
        </span>
      </span>
    </button>
  )
})
