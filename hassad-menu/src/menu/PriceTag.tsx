import { priceAr, priceEn } from '../lib/format'

/** "١٨ ريال | 18 SAR" — Arabic first (right), Western numerals second. */
export function PriceTag({
  halalas,
  arClass,
  enClass,
  barColor,
}: {
  halalas: number
  arClass: string
  enClass: string
  barColor: string
}) {
  return (
    <span className="inline-flex items-baseline gap-[0.45em] whitespace-nowrap">
      <span className={`ar font-[800] tabular ${arClass}`}>{priceAr(halalas)}</span>
      <span aria-hidden className="inline-block w-[2px] self-stretch opacity-60" style={{ background: barColor }} />
      <span dir="ltr" className={`en-text font-[800] tabular ${enClass}`}>
        {priceEn(halalas)}
      </span>
    </span>
  )
}
