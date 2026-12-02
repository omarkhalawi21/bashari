import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useMenu } from '../data/useMenu'
import type { MenuItem } from '../data/types'
import { isSoldOut } from '../lib/format'
import { useIdle } from '../lib/useIdle'
import { pick, UI, type Lang } from './lang'
import { ProductCard } from './ProductCard'
import { ProductModal } from './ProductModal'

// 60s by default; `?idle=5` in the URL shortens it for testing.
const IDLE_MS = (Number(new URLSearchParams(location.search).get('idle')) || 60) * 1000

/**
 * Counter iPad menu: category tabs across the top, the category's products as
 * large photo cards in one row you swipe sideways, tap a card to see it large.
 * Arabic first, with an AR/EN switch.
 */
export function MenuScreen() {
  const menu = useMenu()
  const [lang, setLang] = useState<Lang>('ar')
  const [catId, setCatId] = useState<string | null>(null)
  const [open, setOpen] = useState<MenuItem | null>(null)
  const [overflows, setOverflows] = useState(false)
  const row = useRef<HTMLDivElement>(null)
  const tabs = useRef<HTMLDivElement>(null)

  const section = menu.sections.find((s) => s.category.id === catId) ?? menu.sections[0]
  const t = UI[lang]
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  // Back to the start of the row whenever the category or language changes.
  useLayoutEffect(() => {
    row.current?.scrollTo({ left: 0 })
    const el = row.current
    if (el) setOverflows(el.scrollWidth > el.clientWidth + 4)
  }, [section?.category.id, lang, section?.items.length])

  // Keep the active tab visible.
  useEffect(() => {
    const bar = tabs.current
    const tab = bar?.querySelector<HTMLElement>(`[data-tab="${section?.category.id}"]`)
    tab?.scrollIntoView({ inline: 'nearest', block: 'nearest' })
  }, [section?.category.id])

  const onOpen = useCallback((item: MenuItem) => setOpen(item), [])
  const onClose = useCallback(() => setOpen(null), [])

  useIdle(IDLE_MS, () => {
    setOpen(null)
    setLang('ar')
    setCatId(null)
    row.current?.scrollTo({ left: 0 })
  })

  if (menu.status === 'loading') return <div className="h-full bg-white" />
  if (menu.status === 'error' && !menu.sections.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 bg-white" dir="rtl">
        <p className="text-[28px] font-bold">{UI.ar.unavailable}</p>
        <button onClick={menu.refresh} className="min-h-[60px] rounded-full bg-brand px-10 text-white">
          {UI.ar.retry}
        </button>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col bg-white" dir={dir} lang={lang}>
      {/* Top bar: logo · category tabs · language */}
      <header
        className="flex items-center gap-5 border-b border-line px-7 pb-4"
        style={{ paddingTop: 'max(18px, env(safe-area-inset-top))' }}
      >
        <Logo />

        <div ref={tabs} className="no-scrollbar flex flex-1 gap-2.5 overflow-x-auto py-1">
          {menu.sections.map(({ category }) => {
            const active = category.id === section?.category.id
            return (
              <button
                key={category.id}
                type="button"
                data-tab={category.id}
                onClick={() => setCatId(category.id)}
                className={`min-h-[56px] shrink-0 whitespace-nowrap rounded-[14px] border-2 px-5 text-[18px] font-semibold transition-colors duration-200 ${
                  active ? 'border-brand bg-brand text-white' : 'border-line bg-white text-ink/75'
                }`}
              >
                {pick(category.name, lang)}
              </button>
            )
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1 rounded-full bg-card p-1" dir="ltr">
          {(['ar', 'en'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`grid size-[52px] place-items-center rounded-full text-[15px] font-bold transition-colors ${
                lang === l ? 'bg-ink text-white' : 'text-ink/60'
              }`}
            >
              {l === 'ar' ? 'ع' : 'EN'}
            </button>
          ))}
        </div>
      </header>

      {/* Product row */}
      <main className="relative flex min-h-0 flex-1 flex-col">
        <div className="flex items-baseline gap-3 px-7 pt-6">
          <h1 className="text-[34px] font-bold leading-tight">{pick(section?.category.name, lang)}</h1>
          <span className="text-[16px] text-muted">
            {countLabel(section?.items.length ?? 0, lang)}
          </span>
        </div>
          <motion.div
            key={`${section?.category.id}-${lang}`}
            ref={row}
            className="no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory items-start gap-6 overflow-x-auto overflow-y-hidden px-7 pb-14 pt-4"
            style={{ scrollPaddingInline: 28 }}
            initial={{ opacity: 0, x: lang === 'ar' ? -24 : 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {section?.items.map((item) => (
              <ProductCard
                key={item.id}
                item={item}
                lang={lang}
                soldOut={isSoldOut(item.soldOutOn, menu.today)}
                onOpen={onOpen}
                className="aspect-[0.64] max-h-full w-[calc((100vw-104px)/3.12)]"
              />
            ))}
            {/* trailing space so the last card can snap fully into view */}
            <span aria-hidden className="w-1 shrink-0" />
          </motion.div>

        <div className="pointer-events-none absolute inset-x-7 bottom-4 flex items-center justify-between text-[15px] text-muted">
          <span className="flex items-center gap-2">
            {overflows && (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: dir === 'rtl' ? undefined : 'scaleX(-1)' }}>
                  <path d="M19 12H5M11 6l-6 6 6 6" />
                </svg>
                {t.swipe}
              </>
            )}
          </span>
          <span className="flex items-center gap-3">
            {menu.offline && <span className="rounded-full bg-card px-3 py-0.5 text-[13px]">{t.offline}</span>}
            <span className="font-semibold text-brand">{t.order}</span>
          </span>
        </div>
      </main>

      <AnimatePresence>
        {open && (
          <ProductModal key={open.id} item={open} lang={lang} soldOut={isSoldOut(open.soldOutOn, menu.today)} onClose={onClose} />
        )}
      </AnimatePresence>
    </div>
  )
}

/** "5 أصناف" / "5 items", with Arabic plural forms. */
function countLabel(n: number, lang: Lang) {
  if (lang === 'en') return `${n} ${n === 1 ? 'item' : 'items'}`
  if (n === 1) return 'صنف واحد'
  if (n === 2) return 'صنفان'
  return `${n} ${n >= 3 && n <= 10 ? 'أصناف' : 'صنفاً'}`
}

function Logo() {
  if (__HAS_LOGO__) return <img src="/brand/logo.svg" alt="Hassad" className="h-[58px] shrink-0" draggable={false} />
  return (
    <div className="flex shrink-0 flex-col items-center leading-none text-brand" dir="ltr">
      <span lang="ar" className="text-[40px] font-bold">
        حصاد
      </span>
      <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.22em]">Hassad</span>
    </div>
  )
}
