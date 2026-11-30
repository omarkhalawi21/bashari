import { useEffect } from 'react'
import { motion } from 'motion/react'
import type { Category, MenuItem } from '../data/types'
import { ItemActions } from './ItemActions'
import { BiName, ItemPhoto, PricePill } from './parts'
import { Price } from './Riyal'

/** Product details: opens over the menu, closes with ✕, a tap outside, or Escape. */
export function ItemSheet({
  item,
  category,
  soldOut,
  onClose,
}: {
  item: MenuItem
  category?: Category
  soldOut: boolean
  onClose: () => void
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  const hasDesc = item.description.en || item.description.ar

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.name.en} ${item.name.ar}`}
    >
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/45" onClick={onClose} />

      <motion.div
        className="relative flex w-full max-w-[920px] gap-7 rounded-[32px] bg-white p-6 shadow-2xl"
        dir="ltr"
        initial={{ y: 24, scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 520, damping: 40 }}
      >
        <ItemPhoto item={item} eager className={`aspect-square w-[min(400px,40vw)] shrink-0 rounded-[24px] ${soldOut ? 'opacity-50' : ''}`} />

        <div className="flex min-w-0 flex-1 flex-col py-2">
          <div className="flex items-start justify-between gap-4">
            {category && (
              <span className="rounded-full bg-card px-4 py-1.5 text-[14px] font-medium text-muted">
                <BiName name={category.name} />
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-me-1 -mt-1 grid size-14 shrink-0 place-items-center rounded-full bg-card text-ink active:scale-95"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <h2 className="mt-4 text-[30px] font-semibold leading-tight">{item.name.en}</h2>
          {item.name.ar && (
            <p dir="rtl" lang="ar" className="mt-1 text-start text-[28px] font-semibold leading-snug" style={{ textAlign: 'left' }}>
              {item.name.ar}
            </p>
          )}

          {hasDesc && (
            <div className="mt-4 space-y-2 text-[17px] leading-relaxed text-ink/75">
              {item.description.en && <p>{item.description.en}</p>}
              {item.description.ar && (
                <p dir="rtl" lang="ar" style={{ textAlign: 'left' }}>
                  {item.description.ar}
                </p>
              )}
            </div>
          )}

          {item.details && (
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[15px]">
              <dt className="text-muted">Origin</dt>
              <dd><BiName name={item.details.origin} /></dd>
              <dt className="text-muted">Process</dt>
              <dd><BiName name={item.details.process} /></dd>
              {item.details.notes.length > 0 && (
                <>
                  <dt className="text-muted">Notes</dt>
                  <dd>{item.details.notes.map((n) => n.en || n.ar).join(' · ')}</dd>
                </>
              )}
            </dl>
          )}

          <div className="mt-auto pt-6">
            <div className="mb-4 flex items-center gap-3">
              <PricePill className="bg-card text-[24px]">
                <Price halalas={item.price} />
              </PricePill>
              {item.size && <span className="text-[16px] text-muted"><BiName name={item.size} /></span>}
              {soldOut && (
                <span className="rounded-full bg-ink px-4 py-2 text-[15px] font-medium text-white">
                  Sold out today · <bdi lang="ar">نفد اليوم</bdi>
                </span>
              )}
            </div>
            {!soldOut && <ItemActions item={item} />}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
