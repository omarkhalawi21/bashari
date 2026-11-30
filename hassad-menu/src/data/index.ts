/**
 * The one place the app gets menu data from.
 *
 * - With VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY set: Supabase (shared by all branches).
 * - Without them: the built-in seed menu, editable on this device only.
 * - Later: a Foodics source implementing the same `MenuSource` interface.
 */
import type { MenuAdmin, MenuSource } from './source'
import { localAdmin, localSource } from './localSource'
import { createSupabase } from './supabaseSource'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const backend = url && key ? createSupabase(url, key) : { source: localSource, admin: localAdmin }

export const menuSource: MenuSource = backend.source
export const menuAdmin: MenuAdmin = backend.admin
export const isLocalOnly = menuSource.kind === 'local'

export type { MenuSource, MenuAdmin } from './source'
export * from './types'
