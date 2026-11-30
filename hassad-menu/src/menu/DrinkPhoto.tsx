import { motion, type MotionStyle } from 'motion/react'
import type { Illustration as IllustrationKind, MenuItem } from '../data/types'
import { PAPER, tilePalette } from '../lib/color'
import { Illustration } from './Illustration'

/**
 * Renders a drink's picture at 100% of its (square) parent box:
 *  - cut-out PNG  → the object itself, standing on the tile (bottom-aligned)
 *  - normal photo → a framed rounded square: paper border + thin outline in the
 *                    drink's deep colour, photo zoomed/framed per item
 *  - no photo     → a quiet tone-on-tone silhouette, so empty items don't
 *                    compete with the real photography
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
    return (
      <Illustration
        kind={illustration}
        color={item.color}
        className="block size-full"
        style={{ filter: 'brightness(0)', opacity: p.isDark ? 0.2 : 0.1, mixBlendMode: p.isDark ? 'normal' : 'multiply' }}
      />
    )
  }

  if (photo.kind === 'cutout') {
    return (
      <img
        src={photo.url}
        alt=""
        draggable={false}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="block size-full object-contain object-bottom"
      />
    )
  }

  return (
    <div className="size-full" style={{ containerType: 'inline-size' }}>
    <div
      className="size-full rounded-[16%]"
      style={{
        background: PAPER,
        padding: '4%',
        boxShadow: `0 0 0 1.2cqw ${p.deep}55, 0 3cqw 6cqw ${p.deep}40`,
      }}
    >
      <div className="size-full overflow-hidden rounded-[13%]" style={{ background: '#3a0b10' }}>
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
