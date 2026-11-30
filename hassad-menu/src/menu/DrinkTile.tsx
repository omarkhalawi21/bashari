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

const MAX_TILT = 7 // degrees
const SPRING = { stiffness: 520, damping: 30, mass: 0.6 }

/** Parallax offset (px) for a layer at `depth`, driven by the tile's tilt. */
function useDepth(rx: MotionValue<number>, ry: MotionValue<number>, depth: number) {
  const x = useTransform(ry, (v) => (v / MAX_TILT) * depth)
  const y = useTransform(rx, (v) => (-v / MAX_TILT) * depth)
  return { x, y }
}

/**
 * A drink as a physical block: a solid face in the drink's colour sitting on a
 * thicker extruded edge. The photo leads — a cut-out stands on the tile and
 * rises out of its top edge; a normal photo sits in a framed square.
 *
 * On touch it tilts toward the finger and sinks into its edge like a key; the
 * photo, name and price sit on different depths so they slide against each
 * other. Transform-only, and only on the touched tile.
 */
export const DrinkTile = memo(function DrinkTile({
  item,
  illustration,
  soldOut,
  photoHidden,
  onOpen,
}: {
  item: MenuItem
  illustration: Illustration
  soldOut: boolean
  photoHidden: boolean
  onOpen: (req: OpenRequest) => void
}) {
  const reduce = useReducedMotion()
  const p = tilePalette(item.color)
  const ref = useRef<HTMLButtonElement>(null)
  const rect = useRef<DOMRect | null>(null)
  const cutout = item.photo?.kind === 'cutout'

  const rxTarget = useMotionValue(0)
  const ryTarget = useMotionValue(0)
  const pressTarget = useMotionValue(0)
  const rx = useSpring(rxTarget, SPRING)
  const ry = useSpring(ryTarget, SPRING)
  const press = useSpring(pressTarget, { stiffness: 700, damping: 34, mass: 0.5 })

  const sink = useTransform(press, [0, 1], [0, 6])
  const photoScale = useTransform(press, [0, 1], [1, 1.05])
  const shadowScale = useTransform(press, [0, 1], [1, 1.2])
  const shadowOpacity = useTransform(press, [0, 1], [1, 0.65])
  const photoD = useDepth(rx, ry, 12)
  const textD = useDepth(rx, ry, 5)
  const priceD = useDepth(rx, ry, 2)

  const aim = (cx: number, cy: number) => {
    const r = rect.current
    if (!r) return
    const px = Math.min(1, Math.max(0, (cx - r.left) / r.width))
    const py = Math.min(1, Math.max(0, (cy - r.top) / r.height))
    // Pressed point recedes: finger on the right pushes the right edge away.
    ryTarget.set((px - 0.5) * 2 * MAX_TILT)
    rxTarget.set((0.5 - py) * 2 * MAX_TILT)
  }

  const release = () => {
    rxTarget.set(0)
    ryTarget.set(0)
    pressTarget.set(0)
    rect.current = null
  }

  return (
    <div className="@container relative" style={{ perspective: 900 }} data-tile-id={item.id}>
      <motion.button
        ref={ref}
        type="button"
        aria-label={`${item.name.ar} – ${item.name.en}`}
        className="relative block w-full text-start outline-none"
        style={{
          rotateX: reduce ? 0 : rx,
          rotateY: reduce ? 0 : ry,
          // Room for a cut-out to rise above the tile.
          marginTop: cutout ? '22cqw' : '0',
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
        {/* Ground shadow on the paper. */}
        <div
          aria-hidden
          className="absolute -bottom-4 left-[8%] right-[8%] h-6 rounded-[50%]"
          style={{ background: `radial-gradient(closest-side, ${p.deep}50, transparent)` }}
        />
        {/* Extruded bottom edge. */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-[-9px] top-[9px] rounded-[24px]"
          style={{ background: p.edge, boxShadow: `inset 0 -2px 0 ${p.deep}66` }}
        />

        {/* Face. */}
        <motion.div
          className="relative rounded-[24px]"
          style={{
            y: sink,
            background: p.face,
            color: p.ink,
            boxShadow: `inset 0 2px 0 rgba(255,255,255,${p.isDark ? 0.12 : 0.35})`,
          }}
        >
          <div style={soldOut ? { filter: 'saturate(0.15)', opacity: 0.5 } : undefined}>
            {/* Photo region */}
            <div className={`relative ${cutout ? 'h-[62cqw]' : 'h-[86cqw]'}`}>
              {cutout && (
                <ContactShadow
                  color={item.color}
                  className="pointer-events-none absolute bottom-[1cqw] left-[18cqw] h-[10cqw] w-[64cqw]"
                  style={{ scale: shadowScale, opacity: shadowOpacity }}
                />
              )}
              <motion.div
                className={`pointer-events-none absolute left-1/2 ${
                  cutout ? 'bottom-[4cqw] -ml-[40cqw] size-[80cqw]' : 'top-[6cqw] -ml-[40cqw] size-[80cqw]'
                }`}
                style={{ x: photoD.x, y: photoD.y, scale: photoScale, visibility: photoHidden ? 'hidden' : 'visible' }}
              >
                <div className="photo-float size-full" data-photo-id={item.id}>
                  <DrinkPhoto item={item} illustration={illustration} />
                </div>
              </motion.div>
            </div>

            {/* Text */}
            <div className="px-[7cqw] pb-[6cqw] pt-[3cqw]">
              <motion.div style={{ x: textD.x, y: textD.y }}>
                <h3 className="ar line-clamp-2 text-[max(19px,9.4cqw)] font-[850] leading-[1.3]">{item.name.ar}</h3>
                <p
                  dir="ltr"
                  className="en-display mt-[0.6cqw] line-clamp-2 text-end text-[max(12.5px,5cqw)] leading-tight"
                  style={{ color: p.inkSoft }}
                >
                  {item.name.en}
                </p>
              </motion.div>
              <motion.div className="mt-[3.5cqw] flex items-center justify-between gap-2" style={{ x: priceD.x, y: priceD.y }}>
                <PriceTag halalas={item.price} arClass="text-[max(17px,7cqw)]" enClass="text-[max(13px,5.2cqw)]" barColor={p.ink} />
                {item.size && (
                  <span
                    className="ar shrink-0 rounded-full px-[3cqw] py-[0.6cqw] text-[max(12px,4.6cqw)] font-bold"
                    style={{ boxShadow: `inset 0 0 0 2px ${p.inkSoft}` }}
                  >
                    {item.size.ar}
                  </span>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>
        {soldOut && <SoldOutBand />}
      </motion.button>
    </div>
  )
})

function SoldOutBand() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[30%] flex justify-center">
      <span className="-rotate-3 whitespace-nowrap rounded-full bg-ink px-4 py-1.5 text-paper shadow-[0_5px_0_rgba(0,0,0,0.25)]">
        <span className="ar text-[17px] font-[800]">نفد اليوم</span>
        <span className="mx-1.5 opacity-50">·</span>
        <span className="en-display text-[11px]">Sold out</span>
      </span>
    </div>
  )
}
