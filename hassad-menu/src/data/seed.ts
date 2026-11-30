import type { Bilingual, Category, MenuItem } from './types'

/**
 * Hassad's full menu as listed in the current ordering app (read from a screen
 * recording on 2026-11-30): names and prices are from the app; descriptions of
 * the espresso drinks are drafts; single-origin coffees have no description
 * yet. Correct anything in /admin.
 *
 * `supabase/seed.sql` and `supabase/load-full-menu.sql` are generated from this
 * file (npm run seed:sql).
 */

const C = {
  hot: '0b1d2c3e-0000-4000-8000-000000000001',
  iced: '0b1d2c3e-0000-4000-8000-000000000002',
  v60: '0b1d2c3e-0000-4000-8000-000000000003',
  manual: '0b1d2c3e-0000-4000-8000-000000000007',
  topShelf: '0b1d2c3e-0000-4000-8000-000000000008',
  beans: '0b1d2c3e-0000-4000-8000-000000000006',
  equipment: '0b1d2c3e-0000-4000-8000-000000000009',
}

export const seedCategories: Category[] = [
  { id: C.hot, name: { ar: 'حار', en: 'Hot' }, accent: 'red', illustration: 'cup', sort: 0, hidden: false },
  { id: C.iced, name: { ar: 'بارد', en: 'Iced' }, accent: 'navy', illustration: 'glass', sort: 1, hidden: false },
  { id: C.v60, name: { ar: 'قهوة مقطرة', en: 'V60' }, accent: 'copper', illustration: 'dripper', sort: 2, hidden: false },
  { id: C.manual, name: { ar: 'اسبريسو يدوي', en: 'Manual Espresso' }, accent: 'maroon', illustration: 'cup', sort: 3, hidden: false },
  { id: C.topShelf, name: { ar: 'المحاصيل الفاخرة', en: 'Top Shelf' }, accent: 'maroon', illustration: 'bag', sort: 4, hidden: false },
  { id: C.beans, name: { ar: 'بن', en: 'Beans' }, accent: 'navy', illustration: 'bag', sort: 5, hidden: false },
  { id: C.equipment, name: { ar: 'معدات', en: 'Equipment' }, accent: 'copper', illustration: 'dripper', sort: 6, hidden: false },
]

/** Category ids of the earlier 12-item starter menu, removed by load-full-menu.sql. */
export const retiredCategoryIds = ['0b1d2c3e-0000-4000-8000-000000000004', '0b1d2c3e-0000-4000-8000-000000000005']

const itemId = (i: number) => `1c2e3a4b-0000-4000-8000-${String(i + 1).padStart(12, '0')}`

// Neighbouring tiles get contrasting colours; reds/pinks stay out (red photo backdrops).
const CYCLE = ['#F2B233', '#2D5BD7', '#94D6BA', '#F08A4B', '#1F2A4D', '#B5CF6B', '#8CC4EC', '#C27236', '#187C78', '#E8D44D', '#2A2522', '#E9DCC0', '#7A8F5B']

const NONE: Bilingual = { ar: '', en: '' }
const g125: Bilingual = { ar: '١٢٥ غ', en: '125 g' }
const g250: Bilingual = { ar: '٢٥٠ غ', en: '250 g' }

type Row = [category: string, ar: string, en: string, sar: number, extra?: { description?: Bilingual; size?: Bilingual; color?: string }]

const rows: Row[] = [
  // Hot
  [C.hot, 'لاتيه حار', 'Hot Latte', 15, { description: { ar: 'دبل إسبريسو مع حليب مبخّر ناعم وطبقة رغوة خفيفة.', en: 'Double espresso with silky steamed milk and a thin layer of foam.' } }],
  [C.hot, 'فلات وايت', 'Flat White', 14, { description: { ar: 'إسبريسو مركّز مع حليب مبخّر قليل وقوام مخملي.', en: 'Concentrated espresso with a little velvety steamed milk.' } }],
  [C.hot, 'كابتشينو', 'Cappuccino', 15, { description: { ar: 'إسبريسو مع حليب مبخّر ورغوة كثيفة.', en: 'Espresso with steamed milk and a thick layer of foam.' } }],
  [C.hot, 'كورتادو', 'Cortado', 11, { description: { ar: 'إسبريسو مع كمية مساوية من الحليب الدافئ.', en: 'Espresso cut with an equal measure of warm milk.' } }],
  [C.hot, 'امريكانو', 'Americano', 10, { description: { ar: 'إسبريسو مع ماء حار.', en: 'Espresso topped up with hot water.' } }],
  // Iced
  [C.iced, 'لاتيه بارد', 'Iced Latte', 15, { description: { ar: 'إسبريسو على حليب بارد وثلج.', en: 'Espresso over cold milk and ice.' } }],
  [C.iced, 'امريكانو بارد', 'Iced Americano', 10, { description: { ar: 'إسبريسو مع ماء بارد وثلج.', en: 'Espresso with cold water and ice.' } }],
  [C.iced, 'اسبريسو بارد', 'Iced Espresso', 9, { description: { ar: 'شوت إسبريسو على الثلج.', en: 'A shot of espresso over ice.' } }],
  [C.iced, 'ماتشا لاتيه', 'Matcha Latte', 21, { description: { ar: 'ماتشا مخفوقة على حليب بارد وثلج.', en: 'Whisked matcha over cold milk and ice.' }, color: '#6E9A3C' }],
  [C.iced, 'إسبريسو فريدو', 'Espresso Freddo', 10, { description: { ar: 'إسبريسو مخفوق مع الثلج حتى تتكوّن رغوة كثيفة.', en: 'Espresso shaken over ice until thick and foamy.' } }],
  [C.iced, 'لاتيه فريدو', 'Latte Freddo', 11, { description: { ar: 'إسبريسو فريدو مع حليب بارد.', en: 'Espresso freddo with cold milk.' } }],
  // V60
  [C.v60, 'بوكس القهوة ١٫٥ لتر', 'Coffee Box 1.5L', 49, { description: { ar: 'قهوة مقطرة للمشاركة، تكفي المجموعة.', en: 'Filter coffee to share, enough for a group.' } }],
  [C.v60, 'البرازيل', 'Brazil', 14],
  [C.v60, 'بنما', 'Panama', 20],
  [C.v60, 'عنب', 'Grape', 22],
  [C.v60, 'اثيوبيا قيدب', 'Ethiopia Gadeb', 18],
  [C.v60, 'كولومبيا اليغرو', 'Colombia Alegro', 14],
  [C.v60, 'اثيوبيا شاكيسو', 'Ethiopia Shakiso', 14],
  [C.v60, 'حراز عُديني', 'Yemen Haraz Udaini', 20],
  // Manual espresso
  [C.manual, 'عنب', 'Grape ESP', 20],
  [C.manual, 'البرازيل فازيندا', 'Brazil Fazenda ESP', 12],
  [C.manual, 'اوروميو', 'Ethiopia Oromio ESP', 12],
  [C.manual, 'بنما', 'Panama ESP', 18],
  [C.manual, 'اثيوبيا قيدب', 'Ethiopia Gadeb ESP', 16],
  [C.manual, 'كولومبيا اليغرو', 'Colombia Alegro ESP', 14],
  [C.manual, 'اثيوبيا شاكيسو', 'Ethiopia Shakiso ESP', 14],
  [C.manual, 'حراز عُديني', 'Yemen Haraz Udaini ESP', 18],
  [C.manual, 'غواتيمالا', 'Guatemala ESP', 12],
  // Top shelf (125 g bags)
  [C.topShelf, 'بنما', 'Panama', 46, { size: g125 }],
  [C.topShelf, 'عنب', 'Grape', 62, { size: g125 }],
  [C.topShelf, 'اثيوبيا قيدب', 'Ethiopia Gadeb', 39, { size: g125 }],
  [C.topShelf, 'حراز عُديني', 'Yemen Haraz Udaini', 89, { size: g125 }],
  // Beans (250 g bags and drip bags)
  [C.beans, 'البرازيل', 'Brazil', 39, { size: g250 }],
  [C.beans, 'اوروميو', 'Ethiopia Oromio', 49, { size: g250 }],
  [C.beans, 'كولومبيا اليغرو', 'Colombia Alegro', 59, { size: g250 }],
  [C.beans, 'غواتيمالا', 'Guatemala', 49, { size: g250 }],
  [C.beans, 'أظرف قهوة برازيلي', 'Brazil Drip Bags', 36],
  [C.beans, 'أظرف قهوة كولومبي', 'Colombia Drip Bags', 38],
  [C.beans, 'أظرف قهوة إثيوبي', 'Ethiopia Drip Bags', 38],
  // Equipment
  [C.equipment, 'فلاتر كافيك ٠٢ ورقية بيضاء ١٠٠ حبة', 'CAFEC V60 02 Paper Filters ×100', 23],
]

export function buildSeedItems(_today: string): MenuItem[] {
  const perCategory = new Map<string, number>()
  return rows.map(([categoryId, ar, en, sar, extra], i) => {
    const sort = perCategory.get(categoryId) ?? 0
    perCategory.set(categoryId, sort + 1)
    return {
      id: itemId(i),
      categoryId,
      name: { ar, en },
      description: extra?.description ?? NONE,
      price: sar * 100,
      size: extra?.size ?? null,
      color: extra?.color ?? CYCLE[i % CYCLE.length],
      photo: null,
      soldOutOn: null,
      details: null,
      sort,
      foodicsId: null,
    }
  })
}
