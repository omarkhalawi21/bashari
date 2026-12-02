import { useState } from 'react'
import { menuAdmin } from '../data'
import type { Category, MenuData } from '../data/types'
import { Bi, Button, Label, TextInput, Toggle } from './ui'
import { treeOrder } from './tree'

export function CategoriesPanel({ menu, reload }: { menu: MenuData; reload: () => Promise<void> }) {
  const tree = treeOrder(menu.categories)
  const tops = tree.filter((t) => t.depth === 0).map((t) => t.category)
  const subsOf = (id: string) => tree.filter((t) => t.category.parentId === id).map((t) => t.category)
  const [adding, setAdding] = useState<Category | null>(null)

  const blank = (parentId: string | null, sort: number): Category => ({
    id: crypto.randomUUID(),
    name: { ar: '', en: '' },
    accent: 'maroon',
    illustration: 'cup',
    sort,
    hidden: false,
    parentId,
  })

  /** Swap a category with its neighbour among its siblings. */
  const move = async (siblings: Category[], i: number, d: -1 | 1) => {
    const ids = siblings.map((c) => c.id)
    const j = i + d
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    await menuAdmin.reorderCategories(ids)
    await reload()
  }

  const count = (id: string) => menu.items.filter((it) => it.categoryId === id).length
  const doneAdding = async () => {
    setAdding(null)
    await reload()
  }

  return (
    <div className="scroll-area h-full px-8 pb-32 pt-6">
      <div className="mx-auto max-w-[980px] space-y-4">
        <p className="en-text text-[14px] text-ink/60">
          Categories appear on the menu in this order. Sub-categories (e.g. Classic, Fruity, Premium) show as a second
          row of tabs inside their category. Hidden or empty ones are not shown to customers.
        </p>
        {tops.map((top, i) => {
          const subs = subsOf(top.id)
          return (
            <div key={top.id} className="space-y-3">
              <CategoryRow
                category={top}
                count={count(top.id)}
                subCount={subs.length}
                first={i === 0}
                last={i === tops.length - 1}
                onMove={(d) => void move(tops, i, d)}
                reload={reload}
              />
              <div className="space-y-3 ps-12">
                {subs.map((sub, j) => (
                  <CategoryRow
                    key={sub.id}
                    category={sub}
                    count={count(sub.id)}
                    subCount={0}
                    first={j === 0}
                    last={j === subs.length - 1}
                    onMove={(d) => void move(subs, j, d)}
                    reload={reload}
                  />
                ))}
                {adding?.parentId === top.id ? (
                  <CategoryRow category={adding} count={0} subCount={0} first last isNew onMove={() => {}} reload={doneAdding} />
                ) : (
                  <Button className="min-h-[48px] border-dashed text-[14px]" onClick={() => setAdding(blank(top.id, subs.length))}>
                    <Bi ar={`+ قسم فرعي داخل ${top.name.ar}`} en={`Add sub-category to ${top.name.en}`} />
                  </Button>
                )}
              </div>
            </div>
          )
        })}
        {adding && adding.parentId === null ? (
          <CategoryRow category={adding} count={0} subCount={0} first last isNew onMove={() => {}} reload={doneAdding} />
        ) : (
          <Button className="w-full border-dashed" onClick={() => setAdding(blank(null, tops.length))}>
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
  subCount,
  first,
  last,
  isNew,
  onMove,
  reload,
}: {
  category: Category
  count: number
  subCount: number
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
    <div className="rounded-[22px] bg-white p-5" style={{ borderInlineStart: `8px solid ${category.parentId ? '#E4A9A8' : '#BA2A29'}` }}>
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
        <Toggle on={c.hidden} onChange={(v) => setC({ ...c, hidden: v })} label={<Bi ar="مخفي" en="Hidden" />} />
        <span className="flex-1" />
        <span className="text-[13px] text-ink/50">
          <Bi ar={`${count} صنف`} en={`${count} items`} />
        </span>
        <Button
          tone="danger"
          disabled={busy || count > 0 || subCount > 0}
          title={count > 0 || subCount > 0 ? 'Move or delete its drinks and sub-categories first' : undefined}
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
