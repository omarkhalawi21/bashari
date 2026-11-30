import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { useMenu } from '../data/useMenu'
import type { Category } from '../data/types'
import { ACCENTS } from '../lib/color'
import { isSoldOut } from '../lib/format'
import { useIdle } from '../lib/useIdle'
import { CategoryRail } from './CategoryRail'
import { DrinkTile, type OpenRequest } from './DrinkTile'
import { DrinkView, type FlyTarget } from './DrinkView'

// 60s by default; `?idle=5` in the URL shortens it for testing.
const IDLE_MS = (Number(new URLSearchParams(location.search).get('idle')) || 60) * 1000

export function MenuScreen() {
  const menu = useMenu()
  const reduce = useReducedMotion()
  const scroller = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [open, setOpen] = useState<OpenRequest | null>(null)
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [closeSignal, setCloseSignal] = useState(0)
  const lockUntil = useRef(0)

  const categoryOf = useCallback(
    (categoryId: string): Category | undefined => menu.categories.find((c) => c.id === categoryId),
    [menu.categories],
  )

  // ---- Highlight the section in view ----
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      if (performance.now() < lockUntil.current) return
      const line = el.scrollTop + el.clientHeight * 0.32
      let current: string | null = menu.sections[0]?.category.id ?? null
      for (const s of menu.sections) {
        const node = document.getElementById(`section-${s.category.id}`)
        if (node && node.offsetTop <= line) current = s.category.id
      }
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) {
        current = menu.sections.at(-1)?.category.id ?? current
      }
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

  const jumpTo = (id: string) => {
    const node = document.getElementById(`section-${id}`)
    const el = scroller.current
    if (!node || !el) return
    setActiveId(id)
    lockUntil.current = performance.now() + 700
    el.scrollTo({ top: node.offsetTop - 8, behavior: reduce ? 'auto' : 'smooth' })
  }

  // ---- Open / close a drink ----
  const onOpen = useCallback((req: OpenRequest) => {
    setOpen(req)
    setCurrentId(req.item.id)
  }, [])

  /** Where the hero photo should fly back to: the current drink's tile. */
  const flyTarget = useCallback((id: string): FlyTarget | null => {
    const el = scroller.current
    const tile = document.querySelector<HTMLElement>(`[data-tile-id="${id}"]`)
    if (!el || !tile) return null
    const r = tile.getBoundingClientRect()
    const box = el.getBoundingClientRect()
    // If the user paged to a drink that is off-screen, bring its tile into view
    // (instantly — the overlay still covers everything).
    if (r.top < box.top + 40 || r.bottom > box.bottom - 20) {
      el.scrollTop += r.top - box.top - (box.height - r.height) / 2
    }
    const photo = tile.querySelector<HTMLElement>('[data-photo-id]')
    const t = tile.getBoundingClientRect()
    return {
      photo: photo ? photo.getBoundingClientRect() : null,
      point: { x: t.left + t.width / 2, y: t.top + t.height / 2 },
    }
  }, [])

  const onClosed = useCallback(() => {
    setOpen(null)
    setCurrentId(null)
  }, [])

  // ---- Back to the top after a minute alone ----
  useIdle(IDLE_MS, () => {
    if (open) setCloseSignal((n) => n + 1)
    lockUntil.current = 0
    scroller.current?.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  })

  if (menu.status === 'loading') return <div className="paper-grain h-full" />
  if (menu.status === 'error' && !menu.sections.length) return <NoMenu onRetry={menu.refresh} />

  return (
    <div className="paper-grain flex h-full w-full">
      <CategoryRail
        categories={menu.sections.map((s) => s.category)}
        activeId={activeId}
        offline={menu.offline}
        onSelect={jumpTo}
      />

      <main ref={scroller} className="scroll-area relative h-full flex-1" aria-label="المنيو · Menu">
        <div style={{ height: 'max(20px, env(safe-area-inset-top))' }} />
        {menu.sections.map(({ category, items }) => (
          <section key={category.id} id={`section-${category.id}`} className="px-[clamp(22px,2.6vw,40px)] pb-10">
            <SectionHeader category={category} />
            <div className="grid grid-cols-[repeat(auto-fill,minmax(212px,1fr))] items-end gap-x-[clamp(16px,1.8vw,26px)] gap-y-9">
              {items.map((item) => (
                <DrinkTile
                  key={item.id}
                  item={item}
                  illustration={category.illustration}
                  soldOut={isSoldOut(item.soldOutOn, menu.today)}
                  photoHidden={item.id === currentId}
                  onOpen={onOpen}
                />
              ))}
            </div>
          </section>
        ))}
        <Footer />
      </main>

      <AnimatePresence>
        {open && (
          <DrinkView
            key="drink"
            entry={open}
            items={menu.ordered}
            today={menu.today}
            categoryOf={categoryOf}
            onCurrentChange={setCurrentId}
            flyTarget={flyTarget}
            closeSignal={closeSignal}
            onClosed={onClosed}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function SectionHeader({ category }: { category: Category }) {
  const accent = ACCENTS[category.accent]
  return (
    <div className="mb-3 mt-6 flex items-center gap-4">
      <h2 className="ar text-[36px] font-[900] leading-[1.35]" style={{ color: accent }}>
        {category.name.ar}
      </h2>
      <p dir="ltr" className="en-display text-[15px] leading-none" style={{ color: accent, opacity: 0.75 }}>
        {category.name.en}
      </p>
      <span aria-hidden className="h-[3px] flex-1 rounded-full" style={{ background: accent, opacity: 0.18 }} />
    </div>
  )
}

function Footer() {
  return (
    <footer className="px-[clamp(22px,2.6vw,40px)] pb-12 pt-6 text-center text-ink/50">
      <p className="ar text-[16px] font-bold">الأسعار تشمل ضريبة القيمة المضافة</p>
      <p className="en-text text-[12px] font-semibold uppercase tracking-wider">Prices include VAT</p>
    </footer>
  )
}

function NoMenu({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="paper-grain flex h-full flex-col items-center justify-center gap-6 text-center">
      <p className="ar text-[40px] font-[900] text-maroon">المنيو غير متاح حالياً</p>
      <p className="en-display text-[18px] text-ink/70">Menu unavailable — please ask the barista</p>
      <button onClick={onRetry} className="min-h-[64px] rounded-full bg-maroon px-10 text-paper">
        <span className="ar text-[22px] font-bold">إعادة المحاولة</span> · <span className="en-text">Retry</span>
      </button>
    </div>
  )
}
