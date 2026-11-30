import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { useMenu } from '../data/useMenu'
import type { MenuItem } from '../data/types'
import { isSoldOut } from '../lib/format'
import { useIdle } from '../lib/useIdle'
import { ItemCard } from './ItemCard'
import { ItemSheet } from './ItemSheet'
import { BiName } from './parts'

// 60s by default; `?idle=5` in the URL shortens it for testing.
const IDLE_MS = (Number(new URLSearchParams(location.search).get('idle')) || 60) * 1000

/** Branch shown in the header. Set once per iPad with ?branch=Khobar (remembered). */
function useBranch() {
  return useMemo(() => {
    const fromUrl = new URLSearchParams(location.search).get('branch')
    if (fromUrl) localStorage.setItem('hassad:branch', fromUrl)
    return fromUrl || localStorage.getItem('hassad:branch') || ''
  }, [])
}

export function MenuScreen() {
  const menu = useMenu()
  const reduce = useReducedMotion()
  const branch = useBranch()
  const scroller = useRef<HTMLDivElement>(null)
  const chipsRow = useRef<HTMLDivElement>(null)
  const chipsBar = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [stuck, setStuck] = useState(false)
  const [open, setOpen] = useState<MenuItem | null>(null)
  const lockUntil = useRef(0)

  // ---- Highlight the category in view ----
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const bar = chipsBar.current
      setStuck(!!bar && el.scrollTop >= bar.offsetTop - 1)
      if (performance.now() < lockUntil.current) return
      const line = el.scrollTop + (bar?.offsetHeight ?? 0) + 60
      let current = menu.sections[0]?.category.id ?? null
      for (const s of menu.sections) {
        const node = document.getElementById(`section-${s.category.id}`)
        if (node && node.offsetTop <= line) current = s.category.id
      }
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) current = menu.sections.at(-1)?.category.id ?? current
      setActiveId(current)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [menu.sections])

  // Keep the active chip in view inside the chip row.
  useEffect(() => {
    const row = chipsRow.current
    const chip = activeId ? row?.querySelector<HTMLElement>(`[data-chip="${activeId}"]`) : null
    if (!row || !chip) return
    const target = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2
    row.scrollTo({ left: target, behavior: reduce ? 'auto' : 'smooth' })
  }, [activeId, reduce])

  const jumpTo = (id: string) => {
    const node = document.getElementById(`section-${id}`)
    const el = scroller.current
    if (!node || !el) return
    setActiveId(id)
    lockUntil.current = performance.now() + 800
    el.scrollTo({ top: node.offsetTop - (chipsBar.current?.offsetHeight ?? 0) + 4, behavior: reduce ? 'auto' : 'smooth' })
  }

  const onOpen = useCallback((item: MenuItem) => setOpen(item), [])
  const onClose = useCallback(() => setOpen(null), [])

  useIdle(IDLE_MS, () => {
    setOpen(null)
    lockUntil.current = 0
    scroller.current?.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  })

  if (menu.status === 'loading') return <div className="h-full bg-white" />
  if (menu.status === 'error' && !menu.sections.length) return <NoMenu onRetry={menu.refresh} />

  const openCategory = open ? menu.categories.find((c) => c.id === open.categoryId) : undefined

  return (
    <div className="h-full bg-backdrop" dir="ltr">
      <main ref={scroller} className="scroll-area relative h-full">
        {/* Top block: red header + banner, like the app */}
        <div className="rounded-b-[34px] bg-white pb-6">
          <Header branch={branch} offline={menu.offline} />
          <Banner />
        </div>

        {/* Menu sheet */}
        <div className="mt-3 min-h-full rounded-t-[34px] bg-white">
          <div
            ref={chipsBar}
            className={`sticky top-0 z-20 bg-white px-6 pb-3 pt-4 transition-shadow ${
              stuck ? 'shadow-[0_6px_18px_rgba(0,0,0,0.07)]' : 'rounded-t-[34px]'
            }`}
          >
            <div ref={chipsRow} className="no-scrollbar relative flex gap-1 overflow-x-auto">
              {menu.sections.map(({ category }) => {
                const active = category.id === activeId
                return (
                  <button
                    key={category.id}
                    type="button"
                    data-chip={category.id}
                    onClick={() => jumpTo(category.id)}
                    className={`min-h-[56px] shrink-0 whitespace-nowrap rounded-full px-6 text-[18px] transition-colors duration-200 ${
                      active ? 'bg-card text-ink' : 'text-muted'
                    }`}
                  >
                    <BiName name={category.name} />
                  </button>
                )
              })}
            </div>
          </div>

          {menu.sections.map(({ category, items }) => (
            <section key={category.id} id={`section-${category.id}`} className="px-8 pb-6 pt-4">
              <h2 className="mb-4 text-[28px] font-semibold">
                <BiName name={category.name} />
              </h2>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(350px,1fr))] gap-4">
                {items.map((item) => (
                  <ItemCard key={item.id} item={item} soldOut={isSoldOut(item.soldOutOn, menu.today)} onOpen={onOpen} />
                ))}
              </div>
            </section>
          ))}

          <p className="px-8 pb-12 pt-4 text-center text-[14px] text-muted">
            Prices include VAT · <bdi lang="ar">الأسعار شاملة الضريبة</bdi>
          </p>
        </div>
      </main>

      <AnimatePresence>
        {open && (
          <ItemSheet
            key={open.id}
            item={open}
            category={openCategory}
            soldOut={isSoldOut(open.soldOutOn, menu.today)}
            onClose={onClose}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function Header({ branch, offline }: { branch: string; offline: boolean }) {
  return (
    <header
      className="flex items-end justify-between rounded-b-[34px] bg-brand px-8 pb-7 text-white"
      style={{ paddingTop: 'max(28px, env(safe-area-inset-top))' }}
    >
      <div>
        <p className="text-[30px] font-semibold leading-tight">{branch || 'Hassad Coffee'}</p>
        <p className="mt-1 text-[18px] text-white/85">
          Menu · <bdi lang="ar">المنيو</bdi>
          {offline && <span className="ms-3 rounded-full bg-white/20 px-3 py-0.5 text-[13px]">Offline</span>}
        </p>
      </div>
      {__HAS_LOGO__ ? (
        <span className="grid size-[76px] place-items-center rounded-full bg-white">
          <img src="/brand/logo.svg" alt="Hassad" className="h-[54px]" draggable={false} />
        </span>
      ) : (
        <div className="text-right leading-none">
          <p lang="ar" className="text-[46px] font-bold">
            حصاد
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">Coffee Roastery</p>
        </div>
      )}
    </header>
  )
}

/** Same style as the app's yellow wallet banner, used for the kiosk's one message. */
function Banner() {
  return (
    <div className="mx-8 mt-6 flex min-h-[76px] items-center gap-4 rounded-[20px] bg-gradient-to-r from-[#fff4d4] via-[#ffe9a8] to-[#ffd76a] px-5">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#ffd54a] to-[#e0a100] text-white shadow-[inset_0_-3px_0_rgba(0,0,0,0.12)]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
          <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
          <path d="M8 3c-.8 1.2.8 2 0 3.2M12 3c-.8 1.2.8 2 0 3.2" />
        </svg>
      </span>
      <p className="text-[20px] font-medium text-[#5b4300]">
        Tap any item for details, then order with the barista · <bdi lang="ar">اطلب من الباريستا</bdi>
      </p>
    </div>
  )
}

function NoMenu({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-white text-center">
      <p className="text-[28px] font-semibold">
        Menu unavailable · <bdi lang="ar">المنيو غير متاح</bdi>
      </p>
      <p className="text-muted">Please ask the barista</p>
      <button onClick={onRetry} className="min-h-[60px] rounded-full bg-brand px-10 text-white">
        Retry
      </button>
    </div>
  )
}
