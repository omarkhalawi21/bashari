import { useEffect } from 'react'
import { motion } from 'motion/react'
import type { MenuItem } from '../data/types'
import { ItemActions } from './ItemActions'
import { flagFor, pick, UI, type Lang } from './lang'
import { ItemPhoto } from './parts'
import { Price } from './Riyal'

/** Tap a card → the photo large, with name, description and price. */
export function ProductModal({
  item,
  lang,
  soldOut,
  onClose,
}: {
  item: MenuItem
  lang: Lang
  soldOut: boolean
  onClose: () => void
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  const t = UI[lang]
  const flag = flagFor(item)
  const desc = pick(item.description, lang)
  const d = item.details

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      role="dialog"
      aria-modal="true"
      aria-label={pick(item.name, lang)}
    >
      <button type="button" aria-label={t.close} className="absolute inset-0 bg-black/50" onClick={onClose} />

      <motion.div
        className="relative flex max-h-full w-full max-w-[980px] gap-7 rounded-[30px] bg-white p-5"
        initial={{ y: 24, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 520, damping: 40 }}
      >
        <div className="relative aspect-[4/5] h-[min(72vh,620px)] shrink-0 overflow-hidden rounded-[22px]">
          <ItemPhoto item={item} eager className="absolute inset-0" />
          {flag && (
            <span className="absolute start-4 top-4 grid h-10 w-14 place-items-center rounded-[8px] bg-white/90 text-[28px] leading-none">
              {flag}
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col py-3 pe-2">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="grid size-14 place-items-center rounded-full bg-card text-ink active:scale-95"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <h2 className="mt-2 text-[34px] font-bold leading-tight">{pick(item.name, lang)}</h2>
          {item.size && <p className="mt-1 text-[18px] text-muted">{pick(item.size, lang)}</p>}
          {desc && <p className="mt-4 text-[19px] leading-relaxed text-ink/75">{desc}</p>}

          {d && (
            <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-[17px]">
              {pick(d.origin, lang) && (
                <>
                  <dt className="text-muted">{t.origin}</dt>
                  <dd>{pick(d.origin, lang)}</dd>
                </>
              )}
              {pick(d.process, lang) && (
                <>
                  <dt className="text-muted">{t.process}</dt>
                  <dd>{pick(d.process, lang)}</dd>
                </>
              )}
              {d.notes.length > 0 && (
                <>
                  <dt className="text-muted">{t.notes}</dt>
                  <dd>{d.notes.map((n) => pick(n, lang)).join(' · ')}</dd>
                </>
              )}
            </dl>
          )}

          <div className="mt-auto pt-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="rounded-[12px] bg-card px-4 py-2 text-[26px] font-bold text-brand">
                <Price halalas={item.price} />
              </span>
              {soldOut && <span className="rounded-full bg-ink px-4 py-2 text-[16px] font-semibold text-white">{t.soldOut}</span>}
            </div>
            {!soldOut && <ItemActions label={t.order} />}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
