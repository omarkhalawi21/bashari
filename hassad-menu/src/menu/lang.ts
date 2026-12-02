import type { Bilingual, MenuItem } from '../data/types'

export type Lang = 'ar' | 'en'

/** Text in the chosen language, falling back to the other if it's empty. */
export const pick = (b: Bilingual | null | undefined, lang: Lang) => (b ? (lang === 'ar' ? b.ar || b.en : b.en || b.ar) : '')

export const UI = {
  ar: {
    order: 'اطلب من الباريستا',
    soldOut: 'نفد اليوم',
    close: 'إغلاق',
    offline: 'بدون اتصال',
    unavailable: 'المنيو غير متاح حالياً',
    retry: 'إعادة المحاولة',
    origin: 'المنشأ',
    process: 'المعالجة',
    notes: 'النكهات',
    swipe: 'اسحب لمشاهدة المزيد',
  },
  en: {
    order: 'Order with the barista',
    soldOut: 'Sold out today',
    close: 'Close',
    offline: 'Offline',
    unavailable: 'Menu unavailable',
    retry: 'Retry',
    origin: 'Origin',
    process: 'Process',
    notes: 'Notes',
    swipe: 'Swipe for more',
  },
} as const

/**
 * Origin flag for single-origin coffees, worked out from the item's name or
 * origin, so nothing extra has to be entered in admin.
 */
const ORIGINS: [RegExp, string][] = [
  [/brazil|البرازيل|برازيل/i, '🇧🇷'],
  [/panama|بنما/i, '🇵🇦'],
  [/ethiopia|oromi|gadeb|gedeb|shakiso|اثيوبيا|إثيوبيا|اوروميو|إثيوبي/i, '🇪🇹'],
  [/colombia|كولومبيا|كولومبي/i, '🇨🇴'],
  [/yemen|haraz|udaini|اليمن|حراز/i, '🇾🇪'],
  [/guatemala|غواتيمالا/i, '🇬🇹'],
  [/kenya|كينيا/i, '🇰🇪'],
  [/rwanda|رواندا/i, '🇷🇼'],
  [/costa rica|كوستاريكا/i, '🇨🇷'],
  [/honduras|هندوراس/i, '🇭🇳'],
  [/el salvador|سلفادور/i, '🇸🇻'],
  [/peru|بيرو/i, '🇵🇪'],
  [/indonesia|اندونيسيا|إندونيسيا/i, '🇮🇩'],
]

export function flagFor(item: MenuItem): string | null {
  const text = [item.name.en, item.name.ar, item.details?.origin.en, item.details?.origin.ar].join(' ')
  return ORIGINS.find(([re]) => re.test(text))?.[1] ?? null
}
