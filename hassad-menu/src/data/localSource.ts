import { get, set } from 'idb-keyval'
import type { MenuAdmin, MenuSource } from './source'
import type { Category, MenuData, MenuItem } from './types'
import { buildSeedItems, seedCategories } from './seed'
import { riyadhToday } from '../lib/format'

/**
 * Backend-free source: the seed menu, with admin edits kept in this browser's
 * IndexedDB. Used for local development and design review before Supabase is
 * configured. Changes do NOT reach other devices.
 */

const KEY = 'hassad:local-menu:v1'
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('hassad-local-menu') : null

async function read(): Promise<Omit<MenuData, 'fetchedAt'>> {
  const stored = await get<Omit<MenuData, 'fetchedAt'>>(KEY)
  if (stored) return stored
  return { categories: seedCategories, items: buildSeedItems(riyadhToday()) }
}

async function write(next: Omit<MenuData, 'fetchedAt'>) {
  await set(KEY, next)
  channel?.postMessage('changed')
}

const upsert = <T extends { id: string }>(list: T[], v: T) =>
  list.some((x) => x.id === v.id) ? list.map((x) => (x.id === v.id ? v : x)) : [...list, v]

export const localSource: MenuSource = {
  kind: 'local',
  async load() {
    return { ...(await read()), fetchedAt: Date.now() }
  },
  subscribe(onChange) {
    const h = () => onChange()
    channel?.addEventListener('message', h)
    return () => channel?.removeEventListener('message', h)
  },
}

let session: { email: string } | null = null

export const localAdmin: MenuAdmin = {
  async getSession() {
    return session
  },
  async signIn(email) {
    session = { email: email || 'local' }
  },
  async signOut() {
    session = null
  },
  async saveItem(item: MenuItem) {
    const m = await read()
    await write({ ...m, items: upsert(m.items, item) })
  },
  async deleteItem(id) {
    const m = await read()
    await write({ ...m, items: m.items.filter((i) => i.id !== id) })
  },
  async reorderItems(ids) {
    const m = await read()
    await write({ ...m, items: m.items.map((i) => (ids.includes(i.id) ? { ...i, sort: ids.indexOf(i.id) } : i)) })
  },
  async saveCategory(category: Category) {
    const m = await read()
    await write({ ...m, categories: upsert(m.categories, category) })
  },
  async deleteCategory(id) {
    const m = await read()
    if (m.items.some((i) => i.categoryId === id)) throw new Error('Move or delete the drinks in this category first.')
    if (m.categories.some((c) => c.parentId === id)) throw new Error('Delete its sub-categories first.')
    await write({ ...m, categories: m.categories.filter((c) => c.id !== id) })
  },
  async reorderCategories(ids) {
    const m = await read()
    await write({ ...m, categories: m.categories.map((c) => (ids.includes(c.id) ? { ...c, sort: ids.indexOf(c.id) } : c)) })
  },
  async uploadPhoto(_itemId, file) {
    // Store inline as a data URL; fine for a single-device preview.
    return await new Promise<string>((resolve, reject) => {
      const r = new FileReader()
      r.onload = () => resolve(r.result as string)
      r.onerror = () => reject(r.error)
      r.readAsDataURL(file)
    })
  },
}
