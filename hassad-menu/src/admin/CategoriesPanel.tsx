import { useState } from 'react'
import { menuAdmin } from '../data'
import type { Accent, Category, Illustration, MenuData } from '../data/types'
import { ACCENTS } from '../lib/color'
import { Illustration as Drawing } from '../menu/Illustration'
import { Bi, Button, Label, TextInput, Toggle } from './ui'

const ACCENT_NAMES: Record<Accent, string> = { navy: 'Navy', red: 'Red', maroon: 'Maroon', copper: 'Copper' }
const ILLUSTRATIONS: { k: Illustration; en: string }[] = [
  { k: 'cup', en: 'Cup' },
  { k: 'glass', en: 'Glass' },
  { k: 'dripper', en: 'Dripper' },
  { k: 'plate', en: 'Plate' },
  { k: 'bag', en: 'Bag' },
]

export function CategoriesPanel({ menu, reload }: { menu: MenuData; reload: () => Promise<void> }) {
  const sorted = [...menu.categories].sort((a, b) => a.sort - b.sort)
  const [adding, setAdding] = useState<Category | null>(null)

  const move = async (i: number, d: -1 | 1) => {
    const ids = sorted.map((c) => c.id)
    const j = i + d
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    await menuAdmin.reorderCategories(ids)
    await reload()
  }

  return (
    <div className="scroll-area h-full px-8 pb-32 pt-6">
      <div className="mx-auto max-w-[980px] space-y-4">
        <p className="en-text text-[14px] text-ink/60">
          Categories appear on the menu in this order. Hidden or empty categories are not shown to customers.
        </p>
        {sorted.map((c, i) => (
          <CategoryRow
            key={c.id}
            category={c}
            count={menu.items.filter((it) => it.categoryId === c.id).length}
            first={i === 0}
            last={i === sorted.length - 1}
            onMove={(d) => void move(i, d)}
            reload={reload}
          />
        ))}
        {adding ? (
          <CategoryRow category={adding} count={0} first last isNew onMove={() => {}} reload={async () => { setAdding(null); await reload() }} />
        ) : (
          <Button
            className="w-full border-dashed"
            onClick={() =>
              setAdding({ id: crypto.randomUUID(), name: { ar: '', en: '' }, accent: 'maroon', illustration: 'cup', sort: sorted.length, hidden: false })
            }
          >
            <Bi ar="+ إضافة قسم" en="Add category" />
          </Button>
        )}
      </div>
    </div>
  )
}

function CategoryRow({
  category,
  count,
  first,
  last,
  isNew,
  onMove,
  reload,
}: {
  category: Category
  count: number
  first: boolean
  last: boolean
  isNew?: boolean
  onMove: (d: -1 | 1) => void
  reload: () => Promise<void>
}) {
  const [c, setC] = useState(category)
  const [busy, setBusy] = useState(false)
  const dirty = isNew || JSON.stringify({ ...c, sort: 0 }) !== JSON.stringify({ ...category, sort: 0 })

  const act = async (fn: () => Promise<void>) => {
    setBusy(true)
    try {
      await fn()
      await reload()
    } catch (e) {
      alert(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-[22px] bg-white p-5" style={{ borderInlineStart: `8px solid ${ACCENTS[c.accent]}` }}>
      <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-4">
        <Label ar="الاسم بالعربي" en="Arabic name">
          <TextInput lang="ar" value={c.name.ar} onChange={(e) => setC({ ...c, name: { ...c.name, ar: e.target.value } })} />
        </Label>
        <Label ar="الاسم بالإنجليزي" en="English name">
          <TextInput lang="en" value={c.name.en} onChange={(e) => setC({ ...c, name: { ...c.name, en: e.target.value } })} />
        </Label>
        {!isNew && (
          <span className="flex gap-1">
            <Button aria-label="Move up" disabled={first} onClick={() => onMove(-1)} className="w-14 px-0">▲</Button>
            <Button aria-label="Move down" disabled={last} onClick={() => onMove(1)} className="w-14 px-0">▼</Button>
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-6">
        <div className="flex gap-2">
          {(Object.keys(ACCENTS) as Accent[]).map((a) => (
            <button
              key={a}
              type="button"
              title={ACCENT_NAMES[a]}
              onClick={() => setC({ ...c, accent: a })}
              className="size-[52px] rounded-[14px]"
              style={{ background: ACCENTS[a], boxShadow: c.accent === a ? '0 0 0 3px #fff, 0 0 0 6px #1C1517' : undefined }}
            />
          ))}
        </div>
        <div className="flex gap-1.5" title="Drawing shown until an item has a photo">
          {ILLUSTRATIONS.map(({ k, en }) => (
            <button
              key={k}
              type="button"
              title={en}
              onClick={() => setC({ ...c, illustration: k })}
              className={`size-[56px] rounded-[14px] p-1 ${c.illustration === k ? 'bg-ink/10 ring-2 ring-ink' : ''}`}
            >
              <Drawing kind={k} color={ACCENTS[c.accent]} className="size-full" />
            </button>
          ))}
        </div>
        <Toggle on={c.hidden} onChange={(v) => setC({ ...c, hidden: v })} label={<Bi ar="مخفي" en="Hidden" />} />
        <span className="flex-1" />
        <span className="text-[13px] text-ink/50">
          <Bi ar={`${count} صنف`} en={`${count} items`} />
        </span>
        <Button
          tone="danger"
          disabled={busy || count > 0}
          title={count > 0 ? 'Move or delete its items first' : undefined}
          onClick={() => {
            if (isNew) return void reload()
            if (confirm(`Delete category “${c.name.en}”?`)) void act(() => menuAdmin.deleteCategory(c.id))
          }}
        >
          <Bi ar="حذف" en="Delete" />
        </Button>
        <Button
          tone="primary"
          disabled={busy || !dirty || !c.name.ar.trim() || !c.name.en.trim()}
          onClick={() => void act(() => menuAdmin.saveCategory({ ...c, sort: category.sort }))}
        >
          <Bi ar="حفظ" en="Save" />
        </Button>
      </div>
    </div>
  )
}
