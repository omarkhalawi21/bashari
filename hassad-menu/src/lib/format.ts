const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

export const toArabicDigits = (s: string) => s.replace(/[0-9]/g, (d) => ARABIC_DIGITS[+d]).replace(/\./g, '٫')

/** 1500 → "15", 1250 → "12.50" */
export function formatAmount(halalas: number): string {
  const whole = Math.floor(halalas / 100)
  const frac = halalas % 100
  return frac ? `${whole}.${String(frac).padStart(2, '0')}` : String(whole)
}

export const priceAr = (halalas: number) => `${toArabicDigits(formatAmount(halalas))} ريال`
export const priceEn = (halalas: number) => `${formatAmount(halalas)} SAR`

/** Today's date in Riyadh as YYYY-MM-DD. Sold-out flags compare against this. */
export function riyadhToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Riyadh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export const isSoldOut = (soldOutOn: string | null, today: string) => soldOutOn === today
