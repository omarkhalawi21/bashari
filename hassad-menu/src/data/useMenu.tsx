import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { get, set } from 'idb-keyval'
import { menuSource } from './index'
import type { Category, MenuData, MenuItem } from './types'
import { riyadhToday } from '../lib/format'

const CACHE_KEY = 'hassad:menu-snapshot:v1'
const POLL_MS = 5 * 60 * 1000

export interface SubSection {
  category: Category
  items: MenuItem[]
}

export interface Section extends SubSection {
  subs: SubSection[]
}

export interface MenuState {
  status: 'loading' | 'ready' | 'error'
  /** True when showing the last saved snapshot because the network failed. */
  offline: boolean
  categories: Category[]
  /** Top-level categories in display order. `items` includes the items of its
   *  sub-categories; `subs` lists the sub-categories that have items. */
  sections: Section[]
  /** All visible items flattened in display order (for prev/next). */
  ordered: MenuItem[]
  today: string
  refresh: () => Promise<void>
}

const Ctx = createContext<MenuState | null>(null)

/** Warm the image cache so photos survive a wifi drop even if never scrolled to. */
function prefetchPhotos(data: MenuData) {
  for (const it of data.items) {
    if (it.photo?.url && !it.photo.url.startsWith('data:')) {
      const img = new Image()
      img.decoding = 'async'
      img.src = it.photo.url
    }
  }
}

export function MenuProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<MenuData | null>(null)
  const [status, setStatus] = useState<MenuState['status']>('loading')
  const [offline, setOffline] = useState(false)
  const [today, setToday] = useState(riyadhToday)
  const inflight = useRef<Promise<void> | null>(null)

  const refresh = useCallback(() => {
    if (inflight.current) return inflight.current
    inflight.current = (async () => {
      try {
        const fresh = await menuSource.load()
        setData(fresh)
        setStatus('ready')
        setOffline(false)
        void set(CACHE_KEY, fresh)
        prefetchPhotos(fresh)
      } catch {
        setOffline(true)
        setStatus((s) => (s === 'loading' ? 'error' : s))
      } finally {
        inflight.current = null
      }
    })()
    return inflight.current
  }, [])

  useEffect(() => {
    // Paint the last snapshot instantly, then revalidate.
    void get<MenuData>(CACHE_KEY).then((cached) => {
      if (cached) {
        setData((d) => d ?? cached)
        setStatus((s) => (s === 'loading' ? 'ready' : s))
      }
    })
    void refresh()

    const unsub = menuSource.subscribe(() => void refresh())
    const poll = setInterval(() => void refresh(), POLL_MS)
    const onOnline = () => void refresh()
    const onVisible = () => document.visibilityState === 'visible' && void refresh()
    window.addEventListener('online', onOnline)
    document.addEventListener('visibilitychange', onVisible)
    // Sold-out flags expire at midnight Riyadh time.
    const tick = setInterval(() => setToday(riyadhToday()), 60 * 1000)
    return () => {
      unsub()
      clearInterval(poll)
      clearInterval(tick)
      window.removeEventListener('online', onOnline)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refresh])

  const value = useMemo<MenuState>(() => {
    const categories = [...(data?.categories ?? [])]
      .map((c) => ({ ...c, parentId: c.parentId ?? null }))
      .sort((a, b) => a.sort - b.sort)
    const itemsOf = (id: string) =>
      (data?.items ?? []).filter((i) => i.categoryId === id).sort((a, b) => a.sort - b.sort)
    const sections: Section[] = categories
      .filter((c) => !c.hidden && !c.parentId)
      .map((category) => {
        const subs = categories
          .filter((c) => c.parentId === category.id && !c.hidden)
          .map((sub) => ({ category: sub, items: itemsOf(sub.id) }))
          .filter((s) => s.items.length > 0)
        return { category, subs, items: [...itemsOf(category.id), ...subs.flatMap((s) => s.items)] }
      })
      .filter((s) => s.items.length > 0)
    return {
      status,
      offline,
      categories,
      sections,
      ordered: sections.flatMap((s) => s.items),
      today,
      refresh,
    }
  }, [data, status, offline, today, refresh])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useMenu() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useMenu outside MenuProvider')
  return v
}
