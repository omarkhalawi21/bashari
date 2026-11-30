import type { MenuItem } from '../data/types'

/**
 * The action slot in the drink view.
 *
 * Today the menu is browse-only, so this just points people to the barista.
 * When ordering arrives, replace the body with "add to order" controls (size,
 * milk, quantity) and wrap the app in a CartProvider — nothing else in the
 * drink view needs to change. `item.foodicsId` is already on every item for
 * pushing orders to Foodics.
 */
export function ItemActions({ item: _item, ink }: { item: MenuItem; ink: string }) {
  return (
    <p className="flex flex-col items-center text-center leading-tight" style={{ color: ink }}>
      <span className="ar text-[20px] font-[800]">اطلب من الباريستا</span>
      <span className="en-text text-[13px] font-semibold uppercase tracking-[0.08em] opacity-75">Order with the barista</span>
    </p>
  )
}
