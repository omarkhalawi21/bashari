import { motion } from 'motion/react'
import type { Category } from '../data/types'
import { ACCENTS, tilePalette } from '../lib/color'
import { Wordmark } from './Wordmark'

/**
 * Persistent category rail on the right (RTL start). The active category is a
 * raised block in its accent colour that slides between entries.
 */
export function CategoryRail({
  categories,
  activeId,
  offline,
  onSelect,
}: {
  categories: Category[]
  activeId: string | null
  offline: boolean
  onSelect: (id: string) => void
}) {
  return (
    <nav
      aria-label="الأقسام · Categories"
      className="relative z-10 flex h-full w-[190px] shrink-0 flex-col border-s-0 border-e-2 border-line bg-paper px-3 pb-4"
      style={{ paddingTop: 'max(28px, env(safe-area-inset-top))' }}
    >
      <div className="mb-4 flex justify-center">
        <Wordmark compact />
      </div>

      <ul className="flex flex-1 flex-col justify-center gap-1.5">
        {categories.map((c) => {
          const active = c.id === activeId
          const accent = ACCENTS[c.accent]
          const pal = tilePalette(accent)
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onSelect(c.id)}
                className="relative flex min-h-[64px] w-full flex-col items-start justify-center rounded-[18px] px-3.5 py-1.5 text-start"
                aria-current={active ? 'true' : undefined}
              >
                {active && (
                  <motion.span
                    layoutId="rail-active"
                    aria-hidden
                    className="absolute inset-0 rounded-[18px]"
                    style={{ background: accent, boxShadow: `0 5px 0 ${pal.edge}` }}
                    transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                  />
                )}
                <span
                  className="ar relative whitespace-nowrap text-[20px] font-[800] leading-[1.3] transition-colors duration-200"
                  style={{ color: active ? '#FAFBED' : '#1C1517' }}
                >
                  {!active && (
                    <span aria-hidden className="me-2 inline-block size-2.5 -translate-y-[3px] rounded-[3px]" style={{ background: accent }} />
                  )}
                  {c.name.ar}
                </span>
                <span
                  dir="ltr"
                  className="en-display relative mt-0.5 text-[10.5px] tracking-[0.06em] transition-colors duration-200"
                  style={{ color: active ? 'rgba(250,251,237,0.8)' : 'rgba(28,21,23,0.55)' }}
                >
                  {c.name.en}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <p className="mb-2 text-center leading-tight text-ink/55">
        <span className="ar block whitespace-nowrap text-[13px] font-bold">المس أي صنف للتفاصيل</span>
        <span className="en-text block text-[11px] font-semibold">Tap any item for details</span>
      </p>
      <div className="rounded-[18px] bg-maroon px-3 py-3 text-center text-paper">
        <p className="ar whitespace-nowrap text-[16px] font-[800] leading-snug">اطلب من الباريستا</p>
        <p className="en-text mt-0.5 text-[11.5px] font-semibold opacity-80">Order at the counter</p>
      </div>

      {offline && (
        <p className="mt-3 flex items-center justify-center gap-2 text-[12px] text-ink/60">
          <span className="size-2 rounded-full bg-copper" />
          <span className="ar">بدون اتصال</span>
          <span className="en-text">Offline</span>
        </p>
      )}
    </nav>
  )
}
