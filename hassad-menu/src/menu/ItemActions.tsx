/**
 * Action slot in the product popup.
 *
 * Browse-only for now, so it points customers to the barista. When ordering is
 * added, replace this with "Add to order" controls (size, milk, quantity) and
 * wrap the app in a cart provider; `item.foodicsId` is already on every item.
 */
export function ItemActions({ label }: { label: string }) {
  return (
    <div className="flex min-h-[60px] items-center justify-center rounded-full bg-brand px-6 text-[18px] font-semibold text-white">
      {label}
    </div>
  )
}
