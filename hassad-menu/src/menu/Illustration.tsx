import type { Illustration as Kind } from '../data/types'
import { INK, PAPER, tilePalette } from '../lib/color'

/**
 * Simple drawn placeholders shown until a drink has a photo. Flat shapes in
 * paper + ink with the drink's own colour, so they sit naturally on the tile.
 */
export function Illustration({
  kind,
  color,
  className,
  style,
}: {
  kind: Kind
  color: string
  className?: string
  style?: React.CSSProperties
}) {
  const p = tilePalette(color)
  // Accent strokes must contrast with the tile face the drawing sits on.
  const accent = p.isDark ? PAPER : p.deep
  const line = INK
  const sw = 5

  const common = { fill: 'none', stroke: line, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

  return (
    <svg viewBox="0 0 200 200" className={className} style={style} aria-hidden>
      {kind === 'cup' && (
        <g>
          <path d="M84 34c-8 10 8 16 0 26M104 28c-9 12 9 18 0 30M124 34c-8 10 8 16 0 26" {...common} stroke={accent} strokeWidth={6} />
          <ellipse cx="100" cy="168" rx="74" ry="16" fill={p.deep} stroke={line} strokeWidth={sw} />
          <path d="M150 104c22-4 30 30 2 36" {...common} strokeWidth={10} stroke={line} />
          <path d="M150 104c22-4 30 30 2 36" {...common} strokeWidth={4} stroke={PAPER} />
          <path d="M44 82h112l-10 66a14 14 0 0 1-14 12H68a14 14 0 0 1-14-12z" fill={PAPER} stroke={line} strokeWidth={sw} />
          <path d="M49 112h102l-3.6 24H52.6z" fill={color} stroke={line} strokeWidth={sw} />
          <ellipse cx="100" cy="82" rx="56" ry="11" fill="#6B3E26" stroke={line} strokeWidth={sw} />
          <path d="M88 81c6-6 18-6 24 0-6 4-18 4-24 0z" fill={PAPER} opacity={0.85} />
        </g>
      )}

      {kind === 'glass' && (
        <g>
          <path d="M126 14l-18 70" {...common} stroke={line} strokeWidth={12} />
          <path d="M126 14l-18 70" {...common} stroke={accent} strokeWidth={6} />
          <path d="M56 54h88l-10 112a12 12 0 0 1-12 11H78a12 12 0 0 1-12-11z" fill={PAPER} stroke={line} strokeWidth={sw} />
          <path d="M61.5 100h77l-6 64a8 8 0 0 1-8 7H75.5a8 8 0 0 1-8-7z" fill={color} />
          <path d="M61.5 100h77" {...common} />
          <rect x="72" y="82" width="26" height="26" rx="5" transform="rotate(-12 85 95)" fill={PAPER} stroke={line} strokeWidth={4} opacity={0.95} />
          <rect x="102" y="88" width="24" height="24" rx="5" transform="rotate(14 114 100)" fill={PAPER} stroke={line} strokeWidth={4} opacity={0.95} />
          <path d="M56 54h88l-10 112a12 12 0 0 1-12 11H78a12 12 0 0 1-12-11z" {...common} />
        </g>
      )}

      {kind === 'dripper' && (
        <g>
          <path d="M40 36h120l-34 52H74z" fill={PAPER} stroke={line} strokeWidth={sw} />
          <path d="M58 36l26 40M100 36v40M142 36l-26 40" {...common} strokeWidth={3} opacity={0.5} />
          <path d="M30 36h140" {...common} strokeWidth={8} />
          <path d="M100 96v10" {...common} stroke={accent} strokeWidth={6} />
          <path d="M66 112h68c6 0 10 6 9 12l-6 38a14 14 0 0 1-14 12H77a14 14 0 0 1-14-12l-6-38c-1-6 3-12 9-12z" fill={PAPER} stroke={line} strokeWidth={sw} />
          <path d="M61 140h78l-2.6 20a10 10 0 0 1-10 9H73.6a10 10 0 0 1-10-9z" fill={color} />
          <path d="M66 112h68c6 0 10 6 9 12l-6 38a14 14 0 0 1-14 12H77a14 14 0 0 1-14-12l-6-38c-1-6 3-12 9-12z" {...common} />
          <path d="M74 88h52v24H74z" fill={p.deep} stroke={line} strokeWidth={sw} />
        </g>
      )}

      {kind === 'bag' && (
        <g>
          <path d="M52 40h96l8 136H44z" fill={PAPER} stroke={line} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M52 40l-4-16h104l-4 16" fill={p.deep} stroke={line} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M60 32h80" {...common} strokeWidth={3} />
          <rect x="62" y="80" width="76" height="66" rx="8" fill={color} stroke={line} strokeWidth={sw} />
          <ellipse cx="88" cy="113" rx="9" ry="13" transform="rotate(-20 88 113)" fill={p.deep} />
          <path d="M84 104c4 6 4 12 8 18" {...common} stroke={color} strokeWidth={3} />
          <ellipse cx="112" cy="113" rx="9" ry="13" transform="rotate(20 112 113)" fill={p.deep} />
          <path d="M116 104c-4 6-4 12-8 18" {...common} stroke={color} strokeWidth={3} />
        </g>
      )}

      {kind === 'plate' && (
        <g>
          <ellipse cx="100" cy="150" rx="86" ry="26" fill={PAPER} stroke={line} strokeWidth={sw} />
          <ellipse cx="100" cy="148" rx="60" ry="15" fill="none" stroke={line} strokeWidth={3} opacity={0.35} />
          <path d="M48 132l26-64 82 38v26z" fill="#E9C48A" stroke={line} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M48 132h108v-26H48z" fill={color} stroke={line} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M48 116h108" {...common} strokeWidth={4} stroke={PAPER} />
          <path d="M74 68l82 38" {...common} />
          <circle cx="112" cy="76" r="10" fill={p.deep} stroke={line} strokeWidth={4} />
        </g>
      )}
    </svg>
  )
}
