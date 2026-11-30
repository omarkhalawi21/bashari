import type { Bilingual, MenuItem } from '../data/types'

/** "English - عربي", the way the Hassad app writes names. Either side may be empty. */
export function BiName({ name, className }: { name: Bilingual; className?: string }) {
  const { en, ar } = name
  return (
    <span className={className} dir="ltr">
      {en && <bdi>{en}</bdi>}
      {en && ar && ' -\u00A0'}
      {ar && (
        <bdi dir="rtl" lang="ar">
          {ar}
        </bdi>
      )}
    </span>
  )
}

/** Square product photo, or a placeholder in the same dark-red studio look. */
export function ItemPhoto({ item, className, eager }: { item: MenuItem; className?: string; eager?: boolean }) {
  const p = item.photo
  return (
    <div className={`relative overflow-hidden ${className ?? ''}`} style={{ background: 'radial-gradient(circle at 50% 62%, #b3090b 0%, #5a0304 48%, #2a0102 100%)' }}>
      {p ? (
        <img
          src={p.url}
          alt=""
          draggable={false}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className={`absolute inset-0 size-full ${p.kind === 'cutout' ? 'object-contain p-[8%]' : 'object-cover'}`}
          style={
            p.kind === 'photo'
              ? { objectPosition: `${p.x}% ${p.y}%`, transform: `scale(${p.zoom})`, transformOrigin: `${p.x}% ${p.y}%` }
              : undefined
          }
        />
      ) : (
        <svg viewBox="0 0 64 64" className="absolute left-1/2 top-1/2 w-[34%] -translate-x-1/2 -translate-y-1/2 text-white/35" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M14 24h32l-3 24a6 6 0 0 1-6 5H23a6 6 0 0 1-6-5z" />
          <path d="M46 29h3a6 6 0 0 1 0 12h-4" />
          <path d="M24 10c-2 3 2 5 0 8M32 8c-2 3 2 5 0 9M40 10c-2 3 2 5 0 8" />
        </svg>
      )}
    </div>
  )
}

/** White pill with the price in brand red, as on the app's cards. */
export function PricePill({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-4 py-1.5 font-medium text-brand ${className ?? 'bg-white'}`}>
      {children}
    </span>
  )
}
