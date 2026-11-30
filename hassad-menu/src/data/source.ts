import type { Category, MenuData, MenuItem } from './types'

/**
 * Read side. The kiosk only ever talks to this interface, so the backing store
 * can change (Supabase today, Foodics later) without touching the UI.
 */
export interface MenuSource {
  readonly kind: 'supabase' | 'local' | 'foodics'
  load(): Promise<MenuData>
  /** Calls back whenever the menu changes remotely. Returns an unsubscribe fn. */
  subscribe(onChange: () => void): () => void
}

/** Write side, used only by /admin. */
export interface MenuAdmin {
  getSession(): Promise<{ email: string } | null>
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>

  saveItem(item: MenuItem): Promise<void>
  deleteItem(id: string): Promise<void>
  /** Persist `sort` for the given ids in order. */
  reorderItems(ids: string[]): Promise<void>

  saveCategory(category: Category): Promise<void>
  deleteCategory(id: string): Promise<void>
  reorderCategories(ids: string[]): Promise<void>

  /** Stores an already-processed WebP and returns its public URL. */
  uploadPhoto(itemId: string, file: Blob): Promise<string>
}
