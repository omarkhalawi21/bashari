import type { Category, MenuItem } from './types'

/**
 * Starter menu. Names and prices of coffee items come from the current Hassad
 * ordering app; Tea & Matcha and Sweets & Bakes are placeholders, and filter
 * origin/process/notes are best guesses to be corrected in /admin.
 * `supabase/seed.sql` is generated from this file (npm run seed:sql).
 */

const C = {
  hot: '0b1d2c3e-0000-4000-8000-000000000001',
  iced: '0b1d2c3e-0000-4000-8000-000000000002',
  filter: '0b1d2c3e-0000-4000-8000-000000000003',
  tea: '0b1d2c3e-0000-4000-8000-000000000004',
  sweets: '0b1d2c3e-0000-4000-8000-000000000005',
  beans: '0b1d2c3e-0000-4000-8000-000000000006',
}

export const seedCategories: Category[] = [
  { id: C.hot, name: { ar: 'حار', en: 'Hot' }, accent: 'red', illustration: 'cup', sort: 0, hidden: false },
  { id: C.iced, name: { ar: 'بارد', en: 'Iced' }, accent: 'navy', illustration: 'glass', sort: 1, hidden: false },
  { id: C.filter, name: { ar: 'قهوة مقطرة', en: 'Filter' }, accent: 'copper', illustration: 'dripper', sort: 2, hidden: false },
  { id: C.tea, name: { ar: 'شاي وماتشا', en: 'Tea & Matcha' }, accent: 'maroon', illustration: 'glass', sort: 3, hidden: false },
  { id: C.sweets, name: { ar: 'حلا ومخبوزات', en: 'Sweets & Bakes' }, accent: 'red', illustration: 'plate', sort: 4, hidden: false },
  { id: C.beans, name: { ar: 'بن للبيت', en: 'Retail Beans' }, accent: 'navy', illustration: 'bag', sort: 5, hidden: false },
]

const itemId = (i: number) => `1c2e3a4b-0000-4000-8000-${String(i + 1).padStart(12, '0')}`

type SeedItem = Omit<MenuItem, 'id' | 'sort' | 'photo' | 'soldOutOn' | 'foodicsId' | 'size' | 'details'> &
  Partial<Pick<MenuItem, 'size' | 'details' | 'soldOutOn'>>

const items: SeedItem[] = [
  {
    categoryId: C.hot,
    name: { ar: 'لاتيه حار', en: 'Hot Latte' },
    description: {
      ar: 'دبل إسبريسو من محمصتنا مع حليب مبخّر ناعم وطبقة رغوة خفيفة.',
      en: 'A double shot of our house espresso with silky steamed milk and a thin layer of foam.',
    },
    price: 1500,
    color: '#F2B233',
  },
  {
    categoryId: C.hot,
    name: { ar: 'كورتادو', en: 'Cortado' },
    description: {
      ar: 'إسبريسو مع كمية مساوية من الحليب الدافئ. قصير وقوي ومتوازن.',
      en: 'Espresso cut with an equal measure of warm milk. Short, strong and balanced.',
    },
    price: 1100,
    color: '#2D5BD7',
  },
  {
    categoryId: C.iced,
    name: { ar: 'لاتيه بارد', en: 'Iced Latte' },
    description: {
      ar: 'إسبريسو يُسكب على حليب بارد وثلج. ناعم ومنعش.',
      en: 'Espresso poured over cold milk and ice. Smooth and refreshing.',
    },
    price: 1500,
    color: '#8CC4EC',
  },
  {
    categoryId: C.iced,
    name: { ar: 'إسبريسو فريدو', en: 'Espresso Freddo' },
    description: {
      ar: 'إسبريسو مخفوق بقوة مع الثلج حتى تتكوّن رغوة كثيفة، يُقدَّم بارداً.',
      en: 'Espresso shaken hard over ice until thick and foamy, served cold.',
    },
    price: 1000,
    color: '#1F2A4D',
  },
  {
    categoryId: C.filter,
    name: { ar: 'اليمن حراز عديني', en: 'Yemen Haraz Udaini' },
    description: {
      ar: 'من مدرّجات حراز في اليمن. صنف عريق بقوام غني وحلاوة الفواكه المجففة.',
      en: 'From the terraces of Haraz, Yemen. A heritage variety with a rich body and dried-fruit sweetness.',
    },
    price: 2000,
    color: '#C27236',
    details: {
      origin: { ar: 'حراز، اليمن', en: 'Haraz, Yemen' },
      process: { ar: 'مجففة طبيعياً', en: 'Natural' },
      notes: [
        { ar: 'تين مجفف', en: 'Dried fig' },
        { ar: 'كاكاو', en: 'Cocoa' },
        { ar: 'زبيب', en: 'Raisin' },
      ],
    },
  },
  {
    categoryId: C.filter,
    name: { ar: 'إثيوبيا قديب', en: 'Ethiopia Gedeb' },
    description: {
      ar: 'قهوة زهرية خفيفة بحموضة مشرقة، تتألق بالتقطير.',
      en: 'Light and floral with a bright acidity. Shines as a pour-over.',
    },
    price: 1800,
    color: '#E8D44D',
    details: {
      origin: { ar: 'قديب، إثيوبيا', en: 'Gedeb, Ethiopia' },
      process: { ar: 'مغسولة', en: 'Washed' },
      notes: [
        { ar: 'ياسمين', en: 'Jasmine' },
        { ar: 'ليمون', en: 'Lemon' },
        { ar: 'شاي أسود', en: 'Black tea' },
      ],
    },
  },
  {
    categoryId: C.filter,
    name: { ar: 'بنما', en: 'Panama' },
    description: {
      ar: 'محصول من مرتفعات بوكيتي، حلو ونظيف بقوام عسلي.',
      en: 'A Boquete highland lot. Sweet and clean with a honeyed body.',
    },
    price: 2000,
    color: '#187C78',
    details: {
      origin: { ar: 'بوكيتي، بنما', en: 'Boquete, Panama' },
      process: { ar: 'معالجة عسلية', en: 'Honey' },
      notes: [
        { ar: 'خوخ', en: 'Peach' },
        { ar: 'عسل', en: 'Honey' },
        { ar: 'برتقال', en: 'Orange' },
      ],
    },
  },
  {
    categoryId: C.tea,
    name: { ar: 'ماتشا لاتيه', en: 'Matcha Latte' },
    description: {
      ar: 'ماتشا ياباني فاخر مخفوق يدوياً على حليب بارد.',
      en: 'Ceremonial-grade Japanese matcha, whisked by hand over cold milk.',
    },
    price: 2100,
    color: '#6E9A3C',
  },
  {
    categoryId: C.tea,
    name: { ar: 'شاي كرك', en: 'Karak Tea' },
    description: {
      ar: 'شاي أسود مطبوخ على مهل مع الهيل والحليب.',
      en: 'Black tea slow-cooked with cardamom and milk.',
    },
    price: 900,
    color: '#F08A4B',
  },
  {
    categoryId: C.sweets,
    name: { ar: 'كيكة التمر', en: 'Date Cake' },
    description: {
      ar: 'كيكة طرية بتمر الخلاص مع صوص التوفي.',
      en: 'Soft cake made with Khalas dates and a toffee sauce.',
    },
    price: 1600,
    color: '#2A2522',
  },
  {
    categoryId: C.sweets,
    name: { ar: 'كوكيز الفستق', en: 'Pistachio Cookie' },
    description: {
      ar: 'كوكيز بالزبدة محشو بكريمة الفستق الحلبي.',
      en: 'Butter cookie filled with Aleppo pistachio cream.',
    },
    price: 1200,
    color: '#B5CF6B',
  },
  {
    categoryId: C.beans,
    name: { ar: 'إثيوبيا أوروميا', en: 'Ethiopia Oromia' },
    description: {
      ar: 'بن مختص محمّص للتقطير، لتحضيره في البيت.',
      en: 'Specialty beans roasted for filter, to brew at home.',
    },
    price: 4900,
    size: { ar: '٢٥٠ غ', en: '250 g' },
    color: '#94D6BA',
    details: {
      origin: { ar: 'أوروميا، إثيوبيا', en: 'Oromia, Ethiopia' },
      process: { ar: 'مجففة طبيعياً', en: 'Natural' },
      notes: [
        { ar: 'توت أزرق', en: 'Blueberry' },
        { ar: 'شوكولاتة', en: 'Chocolate' },
        { ar: 'برغموت', en: 'Bergamot' },
      ],
    },
  },
]

/** Items that ship marked sold out, so the state can be judged. */
const SOLD_OUT_DEMO = new Set(['Cortado'])

export function buildSeedItems(today: string): MenuItem[] {
  const perCategory = new Map<string, number>()
  return items.map((it, i) => {
    const sort = perCategory.get(it.categoryId) ?? 0
    perCategory.set(it.categoryId, sort + 1)
    return {
      ...it,
      id: itemId(i),
      sort,
      photo: null,
      foodicsId: null,
      size: it.size ?? null,
      details: it.details ?? null,
      soldOutOn: SOLD_OUT_DEMO.has(it.name.en) ? today : null,
    }
  })
}
