import { memo, useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import type { Illustration, MenuItem } from '../data/types'
import { tilePalette } from '../lib/color'
import { ContactShadow, DrinkPhoto } from './DrinkPhoto'
import { PriceTag } from './PriceTag'

export interface OpenRequest {
  item: MenuItem
  /** Where the finger landed (viewport px): the colour flood grows from here. */
  point: { x: number; y: number }
}

const MAX_TILT = 9 // degrees
const SPRING = { stiffness: 520, damping: 30, mass: 0.6 }

/** Parallax offset (px) for a layer at `depth`, driven by the tile's tilt. */
function useDepth(rx: MotionValue<number>, ry: MotionValue<number>, depth: number) {
  const x = useTransform(ry, (v) => (v / MAX_TILT) * depth)
  const y = useTransform(rx, (v) => (-v / MAX_TILT) * depth)
  return { x, y }
}

/**
 * A drink as a physical block: a solid face sitting on a thicker extruded edge,
 * with the photo standing out of the top edge.
 *
 * On touch it tilts toward the finger and sinks into its edge like a key; the
 * photo, name and price sit on different depths so they slide against each
 * other. All motion is transform-only, and only on the touched tile.
 */
export const DrinkTile = memo(function DrinkTile({
  item,
  illustration,
  feature,
  soldOut,
  photoHidden,
  onOpen,
}: {
  item: MenuItem
  illustration: Illustration
  feature: boolean
  soldOut: boolean
  photoHidden: boolean
  onOpen: (req: OpenRequest) => void
}) {
  const reduce = useReducedMotion()
  const p = tilePalette(item.color)
  const ref = useRef<HTMLButtonElement>(null)
  const rect = useRef<DOMRect | null>(null)

  const rxTarget = useMotionValue(0)
  const ryTarget = useMotionValue(0)
  const pressTarget = useMotionValue(0)
  const rx = useSpring(rxTarget, SPRING)
  const ry = useSpring(ryTarget, SPRING)
  const press = useSpring(pressTarget, { stiffness: 700, damping: 34, mass: 0.5 })

  const sink = useTransform(press, [0, 1], [0, 9])
  const photoScale = useTransform(press, [0, 1], [1, 1.045])
  const shadowScale = useTransform(press, [0, 1], [1, 1.18])
  const shadowOpacity = useTransform(press, [0, 1], [1, 0.7])
  const photoD = useDepth(rx, ry, 16)
  const textD = useDepth(rx, ry, 7)
  const priceD = useDepth(rx, ry, 3)

  const aim = (cx: number, cy: number) => {
    const r = rect.current
    if (!r) return
    const px = Math.min(1, Math.max(0, (cx - r.left) / r.width))
    const py = Math.min(1, Math.max(0, (cy - r.top) / r.height))
    // Pressed point recedes: finger on the right pushes the right edge away.
    ryTarget.set((px - 0.5) * 2 * MAX_TILT * (feature ? 0.55 : 1))
    rxTarget.set((0.5 - py) * 2 * MAX_TILT)
  }

  const release = () => {
    rxTarget.set(0)
    ryTarget.set(0)
    pressTarget.set(0)
    rect.current = null
  }

  return (
    <div
      className={`@container relative ${feature ? 'col-span-2' : ''}`}
      style={{ perspective: 1100 }}
      data-tile-id={item.id}
    >
      <motion.button
        ref={ref}
        type="button"
        aria-label={`${item.name.ar} – ${item.name.en}`}
        className="relative block w-full text-start outline-none"
        style={{
          rotateX: reduce ? 0 : rx,
          rotateY: reduce ? 0 : ry,
          marginTop: feature ? '17cqw' : '30cqw',
          touchAction: 'pan-y',
        }}
        onPointerDown={(e) => {
          if (reduce) return
          rect.current = ref.current!.getBoundingClientRect()
          pressTarget.set(1)
          aim(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => rect.current && aim(e.clientX, e.clientY)}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        onClick={(e) => {
          const r = ref.current!.getBoundingClientRect()
          const fromPointer = e.detail > 0
          onOpen({
            item,
            point: fromPointer ? { x: e.clientX, y: e.clientY } : { x: r.left + r.width / 2, y: r.top + r.height / 2 },
          })
        }}
      >
        {/* Ground shadow on the paper, under the whole block. */}
        <div
          aria-hidden
          className="absolute -bottom-6 left-[6%] right-[6%] h-10 rounded-[50%]"
          style={{ background: `radial-gradient(closest-side, ${p.deep}55, transparent)` }}
        />

        {/* Extruded bottom edge. */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-[-14px] top-[14px] rounded-[30px]"
          style={{ background: p.edge, boxShadow: `inset 0 -3px 0 ${p.deep}66` }}
        />

        {/* Face. */}
        <motion.div
          className="relative rounded-[30px]"
          style={{
            y: sink,
            background: p.face,
            color: p.ink,
            boxShadow: `inset 0 2px 0 rgba(255,255,255,${p.isDark ? 0.12 : 0.35})`,
          }}
        >
          <div style={soldOut ? { filter: 'saturate(0.15)', opacity: 0.55 } : undefined}>
          {feature ? (
            <FeatureLayout
              item={item}
              illustration={illustration}
              photoHidden={photoHidden}
              p={p}
              motionStyles={{ photoD, textD, priceD, photoScale, shadowScale, shadowOpacity }}
            />
          ) : (
            <RegularLayout
              item={item}
              illustration={illustration}
              photoHidden={photoHidden}
              p={p}
              motionStyles={{ photoD, textD, priceD, photoScale, shadowScale, shadowOpacity }}
            />
          )}
          </div>
        </motion.div>
        {soldOut && <SoldOutBand />}
      </motion.button>
    </div>
  )
})

type Depth = { x: MotionValue<number>; y: MotionValue<number> }
interface LayoutProps {
  item: MenuItem
  illustration: Illustration
  photoHidden: boolean
  p: ReturnType<typeof tilePalette>
  motionStyles: {
    photoD: Depth
    textD: Depth
    priceD: Depth
    photoScale: MotionValue<number>
    shadowScale: MotionValue<number>
    shadowOpacity: MotionValue<number>
  }
}

function RegularLayout({ item, illustration, photoHidden, p, motionStyles: m }: LayoutProps) {
  return (
    <div className="relative px-[7cqw] pb-[7cqw] pt-[34cqw]">
      {/* Photo stands out of the top edge. */}
      <ContactShadow
        color={item.color}
        className="pointer-events-none absolute left-[22cqw] top-[24cqw] h-[11cqw] w-[56cqw]"
        style={{ scale: m.shadowScale, opacity: m.shadowOpacity }}
      />
      <motion.div
        className="pointer-events-none absolute left-1/2 top-[-30cqw] -ml-[31cqw] size-[62cqw]"
        style={{ x: m.photoD.x, y: m.photoD.y, scale: m.photoScale, visibility: photoHidden ? 'hidden' : 'visible' }}
      >
        <div className="photo-float size-full" data-photo-id={item.id}>
          <DrinkPhoto item={item} illustration={illustration} />
        </div>
      </motion.div>

      <motion.div style={{ x: m.textD.x, y: m.textD.y }}>
        <h3 className="ar text-[10.2cqw] font-[850] leading-[1.3]" style={{ textWrap: 'balance' }}>
          {item.name.ar}
        </h3>
        <p dir="ltr" className="en-display mt-[1cqw] text-end text-[max(15px,5cqw)] leading-tight" style={{ color: p.inkSoft }}>
          {item.name.en}
        </p>
      </motion.div>

      <motion.div className="mt-[5cqw] flex items-center justify-between gap-2" style={{ x: m.priceD.x, y: m.priceD.y }}>
        <PriceTag halalas={item.price} arClass="text-[7cqw]" enClass="text-[max(15px,5.2cqw)]" barColor={p.ink} />
        {item.size && (
          <span className="ar rounded-full px-[3cqw] py-[0.8cqw] text-[4.4cqw] font-bold" style={{ boxShadow: `inset 0 0 0 2px ${p.inkSoft}` }}>
            {item.size.ar}
          </span>
        )}
      </motion.div>
    </div>
  )
}

function FeatureLayout({ item, illustration, photoHidden, p, motionStyles: m }: LayoutProps) {
  return (
    <div className="relative grid min-h-[38cqw] grid-cols-[1fr_44cqw] gap-[3cqw] ps-[4.5cqw] pe-[3cqw] py-[4cqw]">
      <motion.div className="self-center" style={{ x: m.textD.x, y: m.textD.y }}>
        <p className="mb-[0.6cqw] flex items-baseline gap-2 text-[max(15px,2.2cqw)] font-bold" style={{ color: p.inkSoft }}>
          <span className="ar">✦ مختارنا</span>
          <span className="en-display text-[max(11px,1.6cqw)]">Our pick</span>
        </p>
        <h3 className="ar text-[6cqw] font-[850] leading-[1.3]">{item.name.ar}</h3>
        <p dir="ltr" className="en-display mt-[1cqw] text-end text-[max(17px,2.8cqw)] leading-tight" style={{ color: p.inkSoft }}>
          {item.name.en}
        </p>
        <p className="ar mt-[2cqw] text-[max(18px,2.4cqw)] font-medium leading-[1.6]">{item.description.ar}</p>
        <p dir="ltr" className="en-text mt-[0.6cqw] text-end text-[max(15px,1.9cqw)] font-medium leading-[1.45]" style={{ color: p.inkSoft }}>
          {item.description.en}
        </p>
        <motion.div className="mt-[2.6cqw]" style={{ x: m.priceD.x, y: m.priceD.y }}>
          <PriceTag halalas={item.price} arClass="text-[max(26px,3.6cqw)]" enClass="text-[max(18px,2.7cqw)]" barColor={p.ink} />
        </motion.div>
      </motion.div>

      <div className="relative">
        <ContactShadow
          color={item.color}
          className="pointer-events-none absolute left-[5cqw] top-[24cqw] h-[8cqw] w-[34cqw]"
          style={{ scale: m.shadowScale, opacity: m.shadowOpacity }}
        />
        <motion.div
          className="pointer-events-none absolute left-1/2 top-[-17cqw] -ml-[22cqw] size-[44cqw]"
          style={{ x: m.photoD.x, y: m.photoD.y, scale: m.photoScale, visibility: photoHidden ? 'hidden' : 'visible' }}
        >
          <div className="photo-float size-full" data-photo-id={item.id}>
            <DrinkPhoto item={item} illustration={illustration} eager />
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function SoldOutBand() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[6%] flex justify-center">
      <span className="-rotate-3 rounded-full bg-ink px-5 py-2 text-paper shadow-[0_6px_0_rgba(0,0,0,0.25)]">
        <span className="ar text-[19px] font-[800]">نفد اليوم</span>
        <span className="mx-2 opacity-50">·</span>
        <span className="en-display text-[13px]">Sold out today</span>
      </span>
    </div>
  )
}
