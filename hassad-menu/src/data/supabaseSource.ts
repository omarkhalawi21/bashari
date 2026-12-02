import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { MenuAdmin, MenuSource } from './source'
import type { Accent, Category, CoffeeDetails, Illustration, MenuItem } from './types'

/** Row shapes as stored in Postgres (see supabase/schema.sql). */
interface CategoryRow {
  id: string
  name_ar: string
  name_en: string
  accent: Accent
  illustration: Illustration
  sort: number
  hidden: boolean
  parent_id: string | null
}

interface ItemRow {
  id: string
  category_id: string
  name_ar: string
  name_en: string
  description_ar: string
  description_en: string
  price_halalas: number
  size_ar: string | null
  size_en: string | null
  color: string
  photo_url: string | null
  photo_kind: 'cutout' | 'photo' | null
  photo_zoom: number
  photo_x: number
  photo_y: number
  sold_out_on: string | null
  details: CoffeeDetails | null
  sort: number
  foodics_id: string | null
}

const BUCKET = 'menu-photos'

const toCategory = (r: CategoryRow): Category => ({
  id: r.id,
  name: { ar: r.name_ar, en: r.name_en },
  accent: r.accent,
  illustration: r.illustration,
  sort: r.sort,
  hidden: r.hidden,
  parentId: r.parent_id ?? null,
})

const fromCategory = (c: Category): CategoryRow => ({
  id: c.id,
  name_ar: c.name.ar,
  name_en: c.name.en,
  accent: c.accent,
  illustration: c.illustration,
  sort: c.sort,
  hidden: c.hidden,
  parent_id: c.parentId,
})

const toItem = (r: ItemRow): MenuItem => ({
  id: r.id,
  categoryId: r.category_id,
  name: { ar: r.name_ar, en: r.name_en },
  description: { ar: r.description_ar, en: r.description_en },
  price: r.price_halalas,
  size: r.size_ar || r.size_en ? { ar: r.size_ar ?? '', en: r.size_en ?? '' } : null,
  color: r.color,
  photo: r.photo_url
    ? { url: r.photo_url, kind: r.photo_kind ?? 'photo', zoom: r.photo_zoom, x: r.photo_x, y: r.photo_y }
    : null,
  soldOutOn: r.sold_out_on,
  details: r.details,
  sort: r.sort,
  foodicsId: r.foodics_id,
})

const fromItem = (i: MenuItem): ItemRow => ({
  id: i.id,
  category_id: i.categoryId,
  name_ar: i.name.ar,
  name_en: i.name.en,
  description_ar: i.description.ar,
  description_en: i.description.en,
  price_halalas: i.price,
  size_ar: i.size?.ar || null,
  size_en: i.size?.en || null,
  color: i.color,
  photo_url: i.photo?.url ?? null,
  photo_kind: i.photo?.kind ?? null,
  photo_zoom: i.photo?.zoom ?? 1.15,
  photo_x: i.photo?.x ?? 50,
  photo_y: i.photo?.y ?? 50,
  sold_out_on: i.soldOutOn,
  details: i.details,
  sort: i.sort,
  foodics_id: i.foodicsId,
})

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data
}

export function createSupabase(url: string, anonKey: string): { source: MenuSource; admin: MenuAdmin } {
  const db: SupabaseClient = createClient(url, anonKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  })

  const source: MenuSource = {
    kind: 'supabase',
    async load() {
      const [cats, items] = await Promise.all([
        db.from('categories').select('*').order('sort'),
        db.from('items').select('*').order('sort'),
      ])
      return {
        categories: (check(cats) ?? []).map((r) => toCategory(r as CategoryRow)),
        items: (check(items) ?? []).map((r) => toItem(r as ItemRow)),
        fetchedAt: Date.now(),
      }
    },
    subscribe(onChange) {
      const ch = db
        .channel('menu-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, onChange)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, onChange)
        .subscribe()
      return () => {
        void db.removeChannel(ch)
      }
    },
  }

  const admin: MenuAdmin = {
    async getSession() {
      const { data } = await db.auth.getSession()
      return data.session ? { email: data.session.user.email ?? '' } : null
    },
    async signIn(email, password) {
      const { error } = await db.auth.signInWithPassword({ email, password })
      if (error) throw new Error(error.message)
    },
    async signOut() {
      await db.auth.signOut()
    },
    async saveItem(item) {
      check(await db.from('items').upsert(fromItem(item)))
    },
    async deleteItem(id) {
      check(await db.from('items').delete().eq('id', id))
      const { data } = await db.storage.from(BUCKET).list(id)
      if (data?.length) await db.storage.from(BUCKET).remove(data.map((f) => `${id}/${f.name}`))
    },
    async reorderItems(ids) {
      await Promise.all(ids.map((id, sort) => db.from('items').update({ sort }).eq('id', id).then(check)))
    },
    async saveCategory(category) {
      check(await db.from('categories').upsert(fromCategory(category)))
    },
    async deleteCategory(id) {
      check(await db.from('categories').delete().eq('id', id))
    },
    async reorderCategories(ids) {
      await Promise.all(ids.map((id, sort) => db.from('categories').update({ sort }).eq('id', id).then(check)))
    },
    async uploadPhoto(itemId, file) {
      // A new file name every time, so cached copies on the iPads never go stale.
      const path = `${itemId}/${Date.now()}.webp`
      const { error } = await db.storage
        .from(BUCKET)
        .upload(path, file, { contentType: 'image/webp', cacheControl: '31536000', upsert: false })
      if (error) throw new Error(error.message)
      // Tidy older versions of this item's photo.
      const { data } = await db.storage.from(BUCKET).list(itemId)
      const stale = (data ?? []).map((f) => `${itemId}/${f.name}`).filter((p) => p !== path)
      if (stale.length) await db.storage.from(BUCKET).remove(stale)
      return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
    },
  }

  return { source, admin }
}
