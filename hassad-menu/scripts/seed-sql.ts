// Generates supabase/seed.sql from src/data/seed.ts so both stay in sync.
// Usage: npm run seed:sql
import { writeFileSync } from 'node:fs'
import { buildSeedItems, retiredCategoryIds, seedCategories } from '../src/data/seed.ts'

const q = (v: string | null | undefined) => (v == null || v === '' ? 'null' : `'${v.replace(/'/g, "''")}'`)
/** Text for NOT NULL columns: empty string stays empty, never null. */
const qs = (v: string) => `'${v.replace(/'/g, "''")}'`
const j = (v: unknown) => (v == null ? 'null' : `${q(JSON.stringify(v))}::jsonb`)

const SOLD_OUT_TODAY = "(now() at time zone 'Asia/Riyadh')::date"
const items = buildSeedItems('__TODAY__')

const header = [
  `-- Hassad menu: ${seedCategories.length} categories, ${items.length} items. Generated from src/data/seed.ts.`,
  '-- Re-running replaces these rows (matched by id) but leaves anything you added.',
  '',
]

const lines = [
  'insert into public.categories (id, name_ar, name_en, accent, illustration, sort, hidden, parent_id) values',
  seedCategories
    .map((c) => `  (${q(c.id)}, ${q(c.name.ar)}, ${q(c.name.en)}, ${q(c.accent)}, ${q(c.illustration)}, ${c.sort}, ${c.hidden}, ${q(c.parentId)})`)
    .join(',\n'),
  'on conflict (id) do update set name_ar = excluded.name_ar, name_en = excluded.name_en, accent = excluded.accent,',
  '  illustration = excluded.illustration, sort = excluded.sort, hidden = excluded.hidden, parent_id = excluded.parent_id;',
  '',
  'insert into public.items (id, category_id, name_ar, name_en, description_ar, description_en, price_halalas,',
  '  size_ar, size_en, color, sold_out_on, details, sort) values',
  items
    .map(
      (i) =>
        `  (${q(i.id)}, ${q(i.categoryId)}, ${q(i.name.ar)}, ${q(i.name.en)}, ${qs(i.description.ar)}, ${qs(i.description.en)}, ${i.price}, ` +
        `${q(i.size?.ar)}, ${q(i.size?.en)}, ${q(i.color)}, ${i.soldOutOn ? SOLD_OUT_TODAY : 'null'}, ${j(i.details)}, ${i.sort})`,
    )
    .join(',\n'),
  'on conflict (id) do update set category_id = excluded.category_id, name_ar = excluded.name_ar, name_en = excluded.name_en,',
  '  description_ar = excluded.description_ar, description_en = excluded.description_en, price_halalas = excluded.price_halalas,',
  '  size_ar = excluded.size_ar, size_en = excluded.size_en, color = excluded.color, details = excluded.details, sort = excluded.sort;',
  '',
]

writeFileSync(new URL('../supabase/seed.sql', import.meta.url), [...header, ...lines].join('\n'))

// One-off: wipe the menu (items + retired categories) and load the full menu.
const reset = [
  `-- Replace the whole menu with Hassad's full menu (${items.length} items in ${seedCategories.length} categories).`,
  '-- WARNING: deletes every current item, including photos you set and anything you added in /admin.',
  '-- Generated from src/data/seed.ts. Run once in Supabase → SQL Editor.',
  '',
  'begin;',
  'delete from public.items;',
  `delete from public.categories where id in (${retiredCategoryIds.map(q).join(', ')});`,
  '',
  ...lines,
  'commit;',
  '',
]
writeFileSync(new URL('../supabase/load-full-menu.sql', import.meta.url), reset.join('\n'))
console.log(`supabase/seed.sql + load-full-menu.sql: ${seedCategories.length} categories, ${items.length} items`)
