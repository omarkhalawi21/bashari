import type { Bilingual, Category, MenuItem } from './types'

/**
 * Hassad's full menu exactly as listed in the current ordering app (read from a
 * screen recording on 2026-11-30): names, order and prices are from the app
 * (two typos fixed: Guatemala, Fazenda); descriptions of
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
  // Sub-categories
  v60Classic: '0b1d2c3e-0000-4000-8000-000000000011',
  v60Fruity: '0b1d2c3e-0000-4000-8000-000000000012',
  v60Premium: '0b1d2c3e-0000-4000-8000-000000000013',
  espClassic: '0b1d2c3e-0000-4000-8000-000000000014',
  espFruity: '0b1d2c3e-0000-4000-8000-000000000015',
  espPremium: '0b1d2c3e-0000-4000-8000-000000000016',
}

// Same names and order as the Hassad ordering app.
export const seedCategories: Category[] = [
  { id: C.hot, name: { ar: 'حار', en: 'HOT' }, accent: 'red', illustration: 'cup', sort: 1, hidden: false, parentId: null },
  { id: C.iced, name: { ar: 'بارد', en: 'ICED' }, accent: 'navy', illustration: 'glass', sort: 2, hidden: false, parentId: null },
  { id: C.v60, name: { ar: 'قهوة مقطرة', en: 'V60' }, accent: 'copper', illustration: 'dripper', sort: 0, hidden: false, parentId: null },
  { id: C.beans, name: { ar: 'بن', en: 'BEANS 250g' }, accent: 'navy', illustration: 'bag', sort: 3, hidden: false, parentId: null },
  { id: C.equipment, name: { ar: 'معدات', en: 'Equipment' }, accent: 'copper', illustration: 'dripper', sort: 4, hidden: false, parentId: null },
  { id: C.topShelf, name: { ar: 'المحاصيل الفاخرة', en: 'Top Shelf' }, accent: 'maroon', illustration: 'bag', sort: 5, hidden: false, parentId: null },
  { id: C.manual, name: { ar: 'اسبريسو يدوي', en: 'MANUAL ESPRESSO' }, accent: 'maroon', illustration: 'cup', sort: 6, hidden: false, parentId: null },
  // Classic / Fruity / Premium under V60 and Manual Espresso
  ...sub(C.v60Classic, C.v60Fruity, C.v60Premium, C.v60),
  ...sub(C.espClassic, C.espFruity, C.espPremium, C.manual),
]

function sub(classic: string, fruity: string, premium: string, parentId: string): Category[] {
  const base = { accent: 'maroon' as const, illustration: 'cup' as const, hidden: false, parentId }
  return [
    { ...base, id: classic, name: { ar: 'كلاسيك', en: 'Classic' }, sort: 0 },
    { ...base, id: fruity, name: { ar: 'فروتي', en: 'Fruity' }, sort: 1 },
    { ...base, id: premium, name: { ar: 'بريميوم', en: 'Premium' }, sort: 2 },
  ]
}

/** Category ids of the earlier 12-item starter menu, removed by load-full-menu.sql. */
export const retiredCategoryIds = ['0b1d2c3e-0000-4000-8000-000000000004', '0b1d2c3e-0000-4000-8000-000000000005']

const itemId = (i: number) => `1c2e3a4b-0000-4000-8000-${String(i + 1).padStart(12, '0')}`

// Neighbouring tiles get contrasting colours; reds/pinks stay out (red photo backdrops).
const CYCLE = ['#F2B233', '#2D5BD7', '#94D6BA', '#F08A4B', '#1F2A4D', '#B5CF6B', '#8CC4EC', '#C27236', '#187C78', '#E8D44D', '#2A2522', '#E9DCC0', '#7A8F5B']

const NONE: Bilingual = { ar: '', en: '' }

type Row = [category: string, ar: string, en: string, sar: number, extra?: { description?: Bilingual; size?: Bilingual; color?: string }]

const rows: Row[] = [
  // HOT
  [C.hot, 'لاتيه حار', 'Hot Latte', 15, { description: { ar: 'دبل إسبريسو مع حليب مبخّر ناعم وطبقة رغوة خفيفة.', en: 'Double espresso with silky steamed milk and a thin layer of foam.' } }],
  [C.hot, 'فلات وايت', 'Flat White', 14, { description: { ar: 'إسبريسو مركّز مع حليب مبخّر قليل وقوام مخملي.', en: 'Concentrated espresso with a little velvety steamed milk.' } }],
  [C.hot, 'كابتشينو', 'Cappuccino', 15, { description: { ar: 'إسبريسو مع حليب مبخّر ورغوة كثيفة.', en: 'Espresso with steamed milk and a thick layer of foam.' } }],
  [C.hot, 'كورتادو', 'Cortado', 11, { description: { ar: 'إسبريسو مع كمية مساوية من الحليب الدافئ.', en: 'Espresso cut with an equal measure of warm milk.' } }],
  [C.hot, 'امريكانو', 'Americano', 10, { description: { ar: 'إسبريسو مع ماء حار.', en: 'Espresso topped up with hot water.' } }],
  // ICED
  [C.iced, 'لاتيه بارد', 'Iced Latte', 15, { description: { ar: 'إسبريسو على حليب بارد وثلج.', en: 'Espresso over cold milk and ice.' } }],
  [C.iced, 'امريكانو بارد', 'Iced Americano', 10, { description: { ar: 'إسبريسو مع ماء بارد وثلج.', en: 'Espresso with cold water and ice.' } }],
  [C.iced, 'اسبريسو بارد', 'Iced Espresso', 9, { description: { ar: 'شوت إسبريسو على الثلج.', en: 'A shot of espresso over ice.' } }],
  [C.iced, 'ماتشا لاتيه', 'Matcha Latte', 21, { description: { ar: 'ماتشا مخفوقة على حليب بارد وثلج.', en: 'Whisked matcha over cold milk and ice.' } }],
  [C.iced, 'إسبريسو فريدو', 'Espresso Freddo', 10, { description: { ar: 'إسبريسو مخفوق مع الثلج حتى تتكوّن رغوة كثيفة.', en: 'Espresso shaken over ice until thick and foamy.' } }],
  [C.iced, 'لاتيه فريدو', 'Latte Freddo', 11, { description: { ar: 'إسبريسو فريدو مع حليب بارد.', en: 'Espresso freddo with cold milk.' } }],
  // V60
  [C.v60Classic, 'بوكس القهوة', 'Coffee Box 1.5L', 49, { description: { ar: 'قهوة مقطرة للمشاركة.', en: 'Filter coffee to share.' } }],
  [C.v60Classic, 'البرازيل', 'BRAZIL', 14],
  [C.v60Premium, 'بنما', 'Panama', 20],
  [C.v60Premium, 'عنب', 'GRAPE', 22],
  [C.v60Fruity, 'اثيوبيا قيدب', 'ETHIOPIA GADEB', 18],
  [C.v60Classic, 'كولومبيا اليغرو', 'COLOMBIA ALEGRO', 14],
  [C.v60Fruity, 'اثيوبيا شاكيسو', 'Ethiopia Shakiso', 14],
  [C.v60Premium, 'حراز عُديني', 'YEMEN HARAZ UDAINI', 20],
  // BEANS 250g
  [C.beans, 'البرازيل', 'Brazil 250g', 39],
  [C.beans, 'اوروميو', 'ETHIOPIA OROMIO 250G', 49],
  [C.beans, 'أظرف قهوة برازيلي', 'Brazil Drip Bags', 36],
  [C.beans, 'أظرف قهوة كولومبي', 'Colombia Drip Bags', 38],
  [C.beans, 'أظرف قهوة إثيوبي', 'Ethiopia Drip Bags', 38],
  [C.beans, 'كولومبيا اليغرو', 'COLOMBIA ALEGRO 250G', 59],
  [C.beans, 'غواتيمالا', 'GUATEMALA 250g', 49],
  // Equipment
  [C.equipment, 'كافيك فلاتر 02 ورقية بيضاء 100 حبة', 'CAFEC V60 02 Paper Filters 100', 23],
  // Top Shelf
  [C.topShelf, 'بنما', 'Panama 125g', 46],
  [C.topShelf, 'عنب', '125g Grape', 62],
  [C.topShelf, 'اثيوبيا قيدب', '125g ETHIOPIA GADEB', 39],
  [C.topShelf, 'حراز عُديني', 'YEMEN HARAZ UDAINI 125g', 89],
  // MANUAL ESPRESSO
  [C.espPremium, 'عنب', 'GRAPE ESP', 20],
  [C.espClassic, 'البرازيل', 'BRAZIL FAZENDA ESP', 12],
  [C.espFruity, 'اوروميو', 'ETHIOPIA OROMIO ESP', 12],
  [C.espPremium, 'بنما', 'PANAMA ESP', 18],
  [C.espFruity, 'اثيوبيا قيدب', 'ETHIOPIA GADEB ESP', 16],
  [C.espClassic, 'كولومبيا اليغرو', 'COLOMBIA ALEGRO ESP', 14],
  [C.espFruity, 'اثيوبيا شاكيسو', 'ETHIOPIA SHAKISO ESP', 14],
  [C.espPremium, 'حراز عُديني', 'YEMEN HARAZ UDAINI ESP', 18],
  [C.espClassic, 'غواتيمالا', 'GUATEMALA ESP', 12],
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
