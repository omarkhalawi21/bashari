import { motion, type MotionStyle } from 'motion/react'
import type { Illustration as IllustrationKind, MenuItem } from '../data/types'
import { PAPER, tilePalette } from '../lib/color'
import { Illustration } from './Illustration'

/**
 * Renders a drink's picture at 100% of its (square) parent box:
 *  - cut-out PNG  → the object itself, standing free
 *  - normal photo → a "coaster": thick paper ring + thin outline in the drink's
 *                    deep colour, photo zoomed/framed per item
 *  - no photo     → drawn illustration tinted with the drink colour
 * All proportions are relative, so the tile and hero versions match exactly
 * when the photo flies between them.
 */
export function DrinkPhoto({
  item,
  illustration,
  eager,
}: {
  item: MenuItem
  illustration: IllustrationKind
  eager?: boolean
}) {
  const p = tilePalette(item.color)
  const photo = item.photo

  if (!photo) {
    return <Illustration kind={illustration} color={item.color} className="block size-full" />
  }

  if (photo.kind === 'cutout') {
    return (
      <img
        src={photo.url}
        alt=""
        draggable={false}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="block size-full object-contain"
      />
    )
  }

  return (
    <div className="size-full" style={{ containerType: 'inline-size' }}>
    <div
      className="size-full rounded-full"
      style={{
        background: PAPER,
        padding: '6.5%',
        boxShadow: `0 0 0 1.6cqw ${p.deep}`,
      }}
    >
      <div className="size-full overflow-hidden rounded-full" style={{ background: '#3a0b10' }}>
        <img
          src={photo.url}
          alt=""
          draggable={false}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="block size-full object-cover"
          style={{
            objectPosition: `${photo.x}% ${photo.y}%`,
            transform: `scale(${photo.zoom})`,
            transformOrigin: `${photo.x}% ${photo.y}%`,
          }}
        />
      </div>
    </div>
    </div>
  )
}

/** Soft contact shadow cast by the photo onto whatever is below it. */
export function ContactShadow({ color, className, style }: { color: string; className?: string; style?: MotionStyle }) {
  const p = tilePalette(color)
  return (
    <motion.div
      aria-hidden
      className={className}
      style={{
        background: `radial-gradient(closest-side, ${p.deep}cc, ${p.deep}55 55%, transparent)`,
        ...style,
      }}
    />
  )
}
