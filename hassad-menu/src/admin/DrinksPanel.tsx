import { useEffect, useMemo, useState } from 'react'
import { menuAdmin } from '../data'
import type { Category, MenuData, MenuItem } from '../data/types'
import { DRINK_SWATCHES, tilePalette } from '../lib/color'
import { formatAmount, isSoldOut, riyadhToday } from '../lib/format'
import { Bi, Button } from './ui'
import { ItemEditor } from './ItemEditor'

export function DrinksPanel({ menu, reload }: { menu: MenuData; reload: () => Promise<void> }) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draftNew, setDraftNew] = useState<MenuItem | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const today = riyadhToday()

  const categories = useMemo(() => [...menu.categories].sort((a, b) => a.sort - b.sort), [menu.categories])
  const byCategory = (cid: string) => menu.items.filter((i) => i.categoryId === cid).sort((a, b) => a.sort - b.sort)
  const selected = draftNew ?? menu.items.find((i) => i.id === selectedId) ?? null

  useEffect(() => {
    if (selectedId && !draftNew && !menu.items.some((i) => i.id === selectedId)) setSelectedId(null)
  }, [menu.items, selectedId, draftNew])

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key)
    try {
      await fn()
      await reload()
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(null)
    }
  }

  const move = (cat: Category, item: MenuItem, delta: -1 | 1) => {
    const list = byCategory(cat.id)
    const i = list.findIndex((x) => x.id === item.id)
    const j = i + delta
    if (j < 0 || j >= list.length) return
    const ids = list.map((x) => x.id)
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    void run(`move-${item.id}`, () => menuAdmin.reorderItems(ids))
  }

  const toggleSoldOut = (item: MenuItem) =>
    run(`sold-${item.id}`, () => menuAdmin.saveItem({ ...item, soldOutOn: isSoldOut(item.soldOutOn, today) ? null : today }))

  const addTo = (cat: Category) => {
    const used = new Set(menu.items.map((i) => i.color))
    const color = DRINK_SWATCHES.find((s) => !used.has(s.hex))?.hex ?? DRINK_SWATCHES[0].hex
    setDraftNew({
      id: crypto.randomUUID(),
      categoryId: cat.id,
      name: { ar: '', en: '' },
      description: { ar: '', en: '' },
      price: 0,
      size: null,
      color,
      photo: null,
      soldOutOn: null,
      details: null,
      sort: byCategory(cat.id).length,
      foodicsId: null,
    })
    setSelectedId(null)
  }

  return (
    <div className="grid h-full grid-cols-[minmax(340px,420px)_1fr]">
      {/* List */}
      <div className="scroll-area h-full border-e-2 border-line bg-paper px-4 pb-24 pt-4">
        {categories.map((cat) => (
          <section key={cat.id} className="mb-6">
            <h2 className="mb-2 flex items-baseline gap-2 px-2">
              <span className="ar text-[22px] font-[900]">{cat.name.ar}</span>
              <span className="en-display text-[11px] text-ink/50">{cat.name.en}</span>
              {cat.hidden && <span className="ms-auto rounded-full bg-ink/10 px-2 text-[12px]">مخفي · hidden</span>}
            </h2>
            <ul className="space-y-2">
              {byCategory(cat.id).map((item, idx, arr) => {
                const so = isSoldOut(item.soldOutOn, today)
                const active = selected?.id === item.id
                return (
                  <li
                    key={item.id}
                    className={`flex items-center gap-2 rounded-[18px] border-2 bg-white p-2 transition ${active ? 'border-maroon' : 'border-transparent'}`}
                  >
                    <button type="button" onClick={() => { setDraftNew(null); setSelectedId(item.id) }} className="flex min-h-[56px] min-w-0 flex-1 items-center gap-3 text-start">
                      <Thumb item={item} />
                      <span className={`min-w-0 flex-1 ${so ? 'opacity-45' : ''}`}>
                        <span className="ar block truncate text-[18px] font-[800]">{item.name.ar || '—'}</span>
                        <span className="en-text block truncate text-[13px] text-ink/60" dir="ltr" style={{ textAlign: 'right' }}>
                          {item.name.en} · {formatAmount(item.price)} SAR
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleSoldOut(item)}
                      disabled={busy === `sold-${item.id}`}
                      className={`min-h-[56px] shrink-0 rounded-[14px] px-3 text-[13px] font-bold leading-tight transition ${so ? 'bg-ink text-paper' : 'bg-ink/5 text-ink/70'}`}
                      title="Sold out today"
                    >
                      <span className="ar block">{so ? 'نفد' : 'متوفر'}</span>
                      <span className="en-text block text-[10.5px] opacity-75">{so ? 'Sold out' : 'Available'}</span>
                    </button>
                    <span className="flex shrink-0 flex-col">
                      <button type="button" aria-label="Move up" disabled={idx === 0} onClick={() => move(cat, item, -1)} className="h-7 w-10 rounded-t-[10px] bg-ink/5 text-[14px] disabled:opacity-25">▲</button>
                      <button type="button" aria-label="Move down" disabled={idx === arr.length - 1} onClick={() => move(cat, item, 1)} className="mt-0.5 h-7 w-10 rounded-b-[10px] bg-ink/5 text-[14px] disabled:opacity-25">▼</button>
                    </span>
                  </li>
                )
              })}
            </ul>
            <Button onClick={() => addTo(cat)} className="mt-2 w-full border-dashed">
              <Bi ar="+ إضافة صنف" en="Add item" />
            </Button>
          </section>
        ))}
      </div>

      {/* Editor */}
      <div className="scroll-area h-full">
        {selected ? (
          <ItemEditor
            key={selected.id}
            initial={selected}
            isNew={!!draftNew}
            categories={categories}
            onSaved={async (saved) => {
              await reload()
              setDraftNew(null)
              setSelectedId(saved.id)
            }}
            onDeleted={async () => {
              await reload()
              setDraftNew(null)
              setSelectedId(null)
            }}
            onCancelNew={() => setDraftNew(null)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-ink/50">
            <p className="ar text-[22px] font-bold">اختر صنفاً لتعديله</p>
            <p className="en-text text-[15px]">Pick an item to edit, or add a new one.</p>
          </div>
        )}
      </div>
    </div>
  )
}

function Thumb({ item }: { item: MenuItem }) {
  const p = tilePalette(item.color)
  return (
    <span className="relative size-[52px] shrink-0 overflow-hidden rounded-[14px]" style={{ background: item.color, boxShadow: `inset 0 -5px 0 ${p.edge}` }}>
      {item.photo && (
        <img
          src={item.photo.url}
          alt=""
          className={`absolute inset-1.5 size-[calc(100%-12px)] ${item.photo.kind === 'photo' ? 'rounded-full object-cover' : 'object-contain'}`}
        />
      )}
    </span>
  )
}
