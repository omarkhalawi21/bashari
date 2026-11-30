import type { MenuItem } from '../data/types'

/**
 * Action slot in the product sheet.
 *
 * Browse-only for now, so it points customers to the barista. When ordering is
 * added, replace this with "Add to order" controls (size, milk, quantity) and
 * wrap the app in a cart provider; `item.foodicsId` is already on every item.
 */
export function ItemActions({ item: _item }: { item: MenuItem }) {
  return (
    <div className="flex min-h-[60px] items-center justify-center gap-3 rounded-full bg-brand px-6 text-white">
      <span className="text-[17px] font-semibold">Order with the barista</span>
      <span className="opacity-60">·</span>
      <bdi lang="ar" className="text-[17px] font-semibold">
        اطلب من الباريستا
      </bdi>
    </div>
  )
}
