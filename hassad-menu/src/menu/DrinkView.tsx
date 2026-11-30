import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  type AnimationPlaybackControls,
} from 'motion/react'
import type { Category, MenuItem } from '../data/types'
import { tilePalette } from '../lib/color'
import { isSoldOut, toArabicDigits } from '../lib/format'
import { ContactShadow, DrinkPhoto } from './DrinkPhoto'
import type { OpenRequest } from './DrinkTile'
import { ItemActions } from './ItemActions'
import { PriceTag } from './PriceTag'

export interface FlyTarget {
  photo: DOMRect | null
  point: { x: number; y: number }
}

const FLOOD_IN = { type: 'tween' as const, duration: 0.38, ease: [0.32, 0.72, 0.24, 1] as const }
const FLOOD_OUT = { type: 'tween' as const, duration: 0.32, ease: [0.55, 0, 0.75, 0.2] as const }
const PHOTO_SPRING = { type: 'spring' as const, stiffness: 420, damping: 36, mass: 0.9 }
const SLIDE_SPRING = { type: 'spring' as const, stiffness: 520, damping: 44 }

/** Radius that covers the whole viewport from point (x, y). */
const coverRadius = ({ x, y }: { x: number; y: number }) =>
  Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 8

export function DrinkView({
  entry,
  items,
  today,
  categoryOf,
  onCurrentChange,
  flyTarget,
  closeSignal,
  onClosed,
}: {
  entry: OpenRequest
  items: MenuItem[]
  today: string
  categoryOf: (id: string) => Category | undefined
  onCurrentChange: (id: string) => void
  flyTarget: (id: string) => FlyTarget | null
  closeSignal: number
  onClosed: () => void
}) {
  const reduce = useReducedMotion() ?? false
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex((i) => i.id === entry.item.id)))
  const [dir, setDir] = useState<1 | -1>(1)
  const item = items[index] ?? entry.item
  const p = tilePalette(item.color)
  const category = categoryOf(item.categoryId)
  const soldOut = isSoldOut(item.soldOutOn, today)
  const prev = items[(index - 1 + items.length) % items.length]
  const next = items[(index + 1) % items.length]

  // Colour flood: a circle clip growing from the finger.
  const radius = useMotionValue(reduce ? coverRadius(entry.point) : 0)
  const cx = useMotionValue(entry.point.x)
  const cy = useMotionValue(entry.point.y)
  const clip = useMotionTemplate`circle(${radius}px at ${cx}px ${cy}px)`
  const fade = useMotionValue(reduce ? 0 : 1)
  const chrome = useMotionValue(0)

  // Photo flight (manual FLIP from the tile's photo to the hero box).
  const heroBox = useRef<HTMLDivElement>(null)
  const fx = useMotionValue(0)
  const fy = useMotionValue(0)
  const fs = useMotionValue(1)
  const closing = useRef(false)
  const backBtn = useRef<HTMLButtonElement>(null)

  const flyFrom = useCallback(
    (from: DOMRect, opts = PHOTO_SPRING): AnimationPlaybackControls[] => {
      const to = heroBox.current?.getBoundingClientRect()
      if (!to || !to.width) return []
      return [
        animate(fx, from.left + from.width / 2 - (to.left + to.width / 2), opts),
        animate(fy, from.top + from.height / 2 - (to.top + to.height / 2), opts),
        animate(fs, from.width / to.width, opts),
      ]
    },
    [fx, fy, fs],
  )

  useLayoutEffect(() => {
    backBtn.current?.focus({ preventScroll: true })
    if (reduce) {
      animate(fade, 1, { duration: 0.15 })
      chrome.set(1)
      return
    }
    const runs: AnimationPlaybackControls[] = [animate(radius, coverRadius(entry.point), FLOOD_IN)]
    const from = document.querySelector(`[data-photo-id="${entry.item.id}"]`)?.getBoundingClientRect()
    const to = heroBox.current?.getBoundingClientRect()
    if (from && to?.width) {
      fx.set(from.left + from.width / 2 - (to.left + to.width / 2))
      fy.set(from.top + from.height / 2 - (to.top + to.height / 2))
      fs.set(from.width / to.width)
      runs.push(animate(fx, 0, PHOTO_SPRING), animate(fy, 0, PHOTO_SPRING), animate(fs, 1, PHOTO_SPRING))
    }
    runs.push(animate(chrome, 1, { duration: 0.22, delay: 0.12 }))
    return () => runs.forEach((r) => r.stop())
    // Entry animation runs once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = useCallback(async () => {
    if (closing.current) return
    closing.current = true
    if (reduce) {
      await animate(fade, 0, { duration: 0.15 })
      onClosed()
      return
    }
    const target = flyTarget(item.id)
    const point = target?.point ?? entry.point
    // Re-centre the (still full-screen) circle on the tile we return to.
    radius.set(coverRadius(point))
    cx.set(point.x)
    cy.set(point.y)
    const runs: AnimationPlaybackControls[] = [animate(chrome, 0, { duration: 0.12 }), animate(radius, 0, FLOOD_OUT)]
    if (target?.photo) runs.push(...flyFrom(target.photo, { ...PHOTO_SPRING, stiffness: 460 }))
    await Promise.all(runs.map((r) => r.finished))
    onClosed()
  }, [reduce, flyTarget, item.id, entry.point, radius, cx, cy, chrome, fade, flyFrom, onClosed])

  // Idle timeout asks us to close.
  const firstSignal = useRef(closeSignal)
  useEffect(() => {
    if (closeSignal !== firstSignal.current) void close()
  }, [closeSignal, close])

  const go = useCallback(
    (d: 1 | -1) => {
      if (closing.current) return
      const n = (index + d + items.length) % items.length
      setDir(d)
      setIndex(n)
      onCurrentChange(items[n].id)
    },
    [index, items, onCurrentChange],
  )

  // Keyboard support for the laptop/admin preview.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') void close()
      if (e.key === 'ArrowLeft') go(1)
      if (e.key === 'ArrowRight') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close, go])

  // RTL: the next drink lives to the left, so it slides in from the left.
  const slide = {
    enter: (d: number) => ({ x: d > 0 ? -90 : 90, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? 90 : -90, opacity: 0 }),
  }

  const btn = `flex min-h-[72px] items-center gap-3 rounded-full px-6 transition-[background-color,color] duration-300 active:scale-[0.97]`

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.name.ar} – ${item.name.en}`}
      className="fixed inset-0 z-50"
      style={{ opacity: fade }}
    >
      {/* Colour flood */}
      <motion.div
        aria-hidden
        className="absolute inset-0"
        style={{ clipPath: reduce ? undefined : clip, WebkitClipPath: reduce ? undefined : clip }}
        animate={{ backgroundColor: item.color }}
        initial={{ backgroundColor: item.color }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      />

      <motion.div
        className="absolute inset-0 grid grid-rows-[auto_1fr_auto] px-[clamp(28px,3.6vw,56px)]"
        style={{
          color: p.ink,
          paddingTop: 'max(24px, env(safe-area-inset-top))',
          paddingBottom: 'max(24px, env(safe-area-inset-bottom))',
          transition: 'color 300ms ease-out',
          touchAction: 'pan-y',
        }}
        onPanEnd={(_, info) => {
          const swipe = Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 500
          if (!swipe || Math.abs(info.offset.y) > Math.abs(info.offset.x)) return
          go(info.offset.x > 0 ? 1 : -1)
        }}
      >
        {/* Top bar */}
        <motion.div className="flex items-center justify-between gap-4" style={{ opacity: chrome }}>
          <button
            ref={backBtn}
            type="button"
            onClick={() => void close()}
            className={btn}
            style={{ background: p.ink, color: item.color }}
          >
            <Arrow dir="right" />
            <span className="ar text-[24px] font-[800]">رجوع</span>
            <span className="en-display text-[14px]">Back</span>
          </button>

          {category && (
            <span className="flex items-baseline gap-2 rounded-full px-5 py-2" style={{ boxShadow: `inset 0 0 0 2.5px ${p.ink}` }}>
              <span className="ar text-[20px] font-[800]">{category.name.ar}</span>
              <span className="en-display text-[12px] opacity-75">{category.name.en}</span>
            </span>
          )}

          <span className="tabular flex min-w-[140px] flex-col items-end leading-tight opacity-80">
            <span className="ar text-[20px] font-[800]">
              {toArabicDigits(String(index + 1))} من {toArabicDigits(String(items.length))}
            </span>
            <span dir="ltr" className="en-text text-[13px] font-semibold">
              {index + 1} / {items.length}
            </span>
          </span>
        </motion.div>

        {/* Body */}
        <div className="grid min-h-0 grid-cols-[1.12fr_1fr] items-center gap-[3vw]">
          <motion.div className="relative min-w-0" style={{ opacity: chrome }}>
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div
                key={item.id}
                custom={dir}
                variants={slide}
                initial="enter"
                animate="center"
                exit="exit"
                transition={SLIDE_SPRING}
              >
                <DrinkText item={item} soldOut={soldOut} />
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <div className="flex items-center justify-center">
            <div ref={heroBox} className="relative aspect-square" style={{ width: 'min(40vw, 58vh, 560px)' }}>
              <motion.div className="absolute inset-0" style={{ x: fx, y: fy, scale: fs }}>
                <ContactShadow
                  color={item.color}
                  className="absolute -bottom-[7%] left-[8%] h-[16%] w-[84%]"
                  style={{ opacity: chrome }}
                />
                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                  <motion.div
                    key={item.id}
                    className="absolute inset-0"
                    custom={dir}
                    variants={{
                      enter: (d: number) => ({ x: d > 0 ? -160 : 160, opacity: 0, rotate: d > 0 ? -8 : 8 }),
                      center: { x: 0, opacity: 1, rotate: 0 },
                      exit: (d: number) => ({ x: d > 0 ? 160 : -160, opacity: 0, rotate: d > 0 ? 8 : -8 }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={SLIDE_SPRING}
                    style={soldOut ? { filter: 'saturate(0.25)' } : undefined}
                  >
                    <DrinkPhoto item={item} illustration={category?.illustration ?? 'cup'} eager />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <motion.div className="flex items-center justify-between gap-4" style={{ opacity: chrome }}>
          <NavButton label={{ ar: 'السابق', en: 'Previous' }} to={prev} arrow="right" onClick={() => go(-1)} ink={p.ink} face={item.color} className={btn} />
          <ItemActions item={item} ink={p.ink} />
          <NavButton label={{ ar: 'التالي', en: 'Next' }} to={next} arrow="left" onClick={() => go(1)} ink={p.ink} face={item.color} className={btn} />
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

function DrinkText({ item, soldOut }: { item: MenuItem; soldOut: boolean }) {
  const p = tilePalette(item.color)
  return (
    <div>
      <h1
        className="ar font-[900] leading-[1.32]"
        style={{
          // Long names step down so they stay on one or two lines.
          fontSize: item.name.ar.length > 11 ? 'min(5.4vw, 7.6vh, 80px)' : 'min(6.6vw, 9.2vh, 98px)',
          textWrap: 'balance',
        }}
      >
        {item.name.ar}
      </h1>
      <p dir="ltr" className="en-display mt-[0.6vh] text-end leading-tight" style={{ fontSize: 'min(2.7vw, 3.8vh, 38px)', color: p.inkSoft }}>
        {item.name.en}
      </p>

      {(item.description.ar || item.description.en) && (
        <div className="mt-[2.6vh] max-w-[34em]">
          {item.description.ar && (
            <p className="ar font-medium leading-[1.6]" style={{ fontSize: 'min(1.95vw, 2.8vh, 27px)' }}>
              {item.description.ar}
            </p>
          )}
          {item.description.en && (
            <p dir="ltr" className="en-text mt-2 text-end font-medium leading-[1.5]" style={{ fontSize: 'min(1.5vw, 2.2vh, 20px)', color: p.inkSoft }}>
              {item.description.en}
            </p>
          )}
        </div>
      )}

      <div className="mt-[3vh] flex flex-wrap items-center gap-4">
        <PriceTag
          halalas={item.price}
          barColor={p.ink}
          arClass="text-[min(4vw,5.8vh,54px)] leading-none"
          enClass="text-[min(2.5vw,3.6vh,34px)] leading-none"
        />
        {item.size && (
          <span className="rounded-full px-4 py-1.5" style={{ boxShadow: `inset 0 0 0 2.5px ${p.ink}` }}>
            <span className="ar text-[20px] font-[800]">{item.size.ar}</span>
            <span className="en-text ms-2 text-[15px] font-bold" dir="ltr">{item.size.en}</span>
          </span>
        )}
        {soldOut && (
          <span className="-rotate-2 rounded-full px-5 py-2" style={{ background: p.ink, color: item.color }}>
            <span className="ar text-[20px] font-[900]">نفد اليوم</span>
            <span className="en-display ms-2 text-[13px]">Sold out today</span>
          </span>
        )}
      </div>

      {item.details && <CoffeeDetailsStrip item={item} />}
    </div>
  )
}

function CoffeeDetailsStrip({ item }: { item: MenuItem }) {
  const d = item.details!
  const p = tilePalette(item.color)
  const cell = (ar: string, en: string, children: React.ReactNode) => (
    <div className="min-w-0">
      <p className="flex items-baseline gap-2 opacity-70">
        <span className="ar text-[15px] font-[800]">{ar}</span>
        <span className="en-display text-[10.5px]">{en}</span>
      </p>
      <div className="mt-1.5">{children}</div>
    </div>
  )
  return (
    <div className="mt-[3vh] grid grid-cols-[auto_auto_1fr] gap-x-8 gap-y-3 border-t-[2.5px] pt-[2.2vh]" style={{ borderColor: p.inkSoft }}>
      {cell(
        'المنشأ',
        'Origin',
        <>
          <p className="ar whitespace-nowrap text-[21px] font-[800] leading-tight">{d.origin.ar}</p>
          <p dir="ltr" className="en-text text-end text-[15px] font-semibold" style={{ color: p.inkSoft }}>{d.origin.en}</p>
        </>,
      )}
      {cell(
        'المعالجة',
        'Process',
        <>
          <p className="ar whitespace-nowrap text-[21px] font-[800] leading-tight">{d.process.ar}</p>
          <p dir="ltr" className="en-text text-end text-[15px] font-semibold" style={{ color: p.inkSoft }}>{d.process.en}</p>
        </>,
      )}
      {cell(
        'النكهات',
        'Tasting notes',
        <div className="flex flex-wrap gap-2">
          {d.notes.map((n) => (
            <span key={n.en + n.ar} className="flex items-baseline gap-2 rounded-full px-3.5 py-1.5 leading-tight" style={{ background: p.ink, color: item.color }}>
              <span className="ar text-[18px] font-[800]">{n.ar}</span>
              <span className="en-text text-[14px] font-bold">{n.en}</span>
            </span>
          ))}
        </div>,
      )}
    </div>
  )
}

function NavButton({
  label,
  to,
  arrow,
  onClick,
  ink,
  face,
  className,
}: {
  label: { ar: string; en: string }
  to: MenuItem
  arrow: 'left' | 'right'
  onClick: () => void
  ink: string
  face: string
  className: string
}) {
  return (
    <button type="button" onClick={onClick} className={`${className} min-w-[260px]`} style={{ background: ink, color: face }} aria-label={`${label.ar} · ${label.en}: ${to.name.en}`}>
      {arrow === 'right' && <Arrow dir="right" />}
      <span className="flex flex-1 flex-col items-start leading-tight">
        <span className="flex items-baseline gap-2">
          <span className="ar text-[22px] font-[800]">{label.ar}</span>
          <span className="en-display text-[12px] opacity-80">{label.en}</span>
        </span>
        <span className="flex items-center gap-2 text-[14px] opacity-85">
          <span aria-hidden className="size-3 rounded-full" style={{ background: to.color, boxShadow: `0 0 0 2px ${face}` }} />
          <span className="ar font-bold">{to.name.ar}</span>
        </span>
      </span>
      {arrow === 'left' && <Arrow dir="left" />}
    </button>
  )
}

function Arrow({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: dir === 'left' ? 'scaleX(-1)' : undefined }}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}
