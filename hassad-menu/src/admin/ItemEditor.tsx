import { useEffect, useRef, useState } from 'react'
import { menuAdmin } from '../data'
import type { Bilingual, Category, CoffeeDetails, MenuItem, Photo } from '../data/types'
import { DRINK_SWATCHES } from '../lib/color'
import { formatAmount, isSoldOut, riyadhToday } from '../lib/format'
import { DrinkTile } from '../menu/DrinkTile'
import { processImage } from './processImage'
import { Bi, Button, Label, TextArea, TextInput, Toggle } from './ui'

const emptyDetails = (): CoffeeDetails => ({
  origin: { ar: '', en: '' },
  process: { ar: '', en: '' },
  notes: [{ ar: '', en: '' }],
})

export function ItemEditor({
  initial,
  isNew,
  categories,
  onSaved,
  onDeleted,
  onCancelNew,
}: {
  initial: MenuItem
  isNew: boolean
  categories: Category[]
  onSaved: (item: MenuItem) => Promise<void>
  onDeleted: () => Promise<void>
  onCancelNew: () => void
}) {
  const [item, setItem] = useState<MenuItem>(initial)
  const [price, setPrice] = useState(initial.price ? formatAmount(initial.price) : '')
  const [saving, setSaving] = useState(false)
  const [photoBusy, setPhotoBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const today = riyadhToday()

  // If the item changed elsewhere (sold-out toggle in the list, reorder, another
  // admin) and there are no local edits, follow it.
  const prevInitial = useRef(initial)
  useEffect(() => {
    if (JSON.stringify(item) === JSON.stringify(prevInitial.current)) setItem(initial)
    prevInitial.current = initial
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial])

  const dirty = isNew || JSON.stringify({ ...item, sort: 0 }) !== JSON.stringify({ ...initial, sort: 0 }) || price !== (initial.price ? formatAmount(initial.price) : '')
  const set = <K extends keyof MenuItem>(k: K, v: MenuItem[K]) => setItem((i) => ({ ...i, [k]: v }))
  const setBi = (k: 'name' | 'description', lang: keyof Bilingual, v: string) => setItem((i) => ({ ...i, [k]: { ...i[k], [lang]: v } }))
  const setPhoto = (patch: Partial<Photo>) => setItem((i) => (i.photo ? { ...i, photo: { ...i.photo, ...patch } } : i))
  const category = categories.find((c) => c.id === item.categoryId)

  const halalas = Math.round(parseFloat(price.replace(',', '.').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))) * 100)

  const save = async () => {
    setError(null)
    if (!item.name.ar.trim() || !item.name.en.trim()) return setError('Both Arabic and English names are required.')
    if (!Number.isFinite(halalas) || halalas <= 0) return setError('Enter a price in SAR, e.g. 18 or 18.50.')
    const clean: MenuItem = {
      ...item,
      // Keep the list order; a drink moved to another category goes to its end.
      sort: item.categoryId === initial.categoryId ? initial.sort : 1000,
      price: halalas,
      size: item.size && (item.size.ar.trim() || item.size.en.trim()) ? item.size : null,
      details: item.details
        ? { ...item.details, notes: item.details.notes.filter((n) => n.ar.trim() || n.en.trim()) }
        : null,
    }
    setSaving(true)
    try {
      await menuAdmin.saveItem(clean)
      await onSaved(clean)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!confirm(`Delete “${item.name.en || item.name.ar}”? This can't be undone.`)) return
    if (isNew) return onCancelNew()
    try {
      await menuAdmin.deleteItem(item.id)
      await onDeleted()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  const upload = async (file: File) => {
    setError(null)
    try {
      setPhotoBusy('Preparing photo…')
      const processed = await processImage(file)
      setPhotoBusy('Uploading…')
      const url = await menuAdmin.uploadPhoto(item.id, processed.blob)
      setItem((i) => ({
        ...i,
        photo: { url, kind: processed.kind, zoom: processed.kind === 'photo' ? 1.15 : 1, x: 50, y: 50 },
      }))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setPhotoBusy(null)
    }
  }

  const soldOut = isSoldOut(item.soldOutOn, today)
  const previewItem: MenuItem = { ...item, price: Number.isFinite(halalas) && halalas > 0 ? halalas : 0, name: { ar: item.name.ar || 'اسم الصنف', en: item.name.en || 'Item name' } }

  return (
    <div className="grid grid-cols-[1fr_360px] gap-8 px-8 pb-32 pt-6">
      <div className="min-w-0 space-y-7">
        <div className="flex items-center gap-3">
          <h2 className="text-[26px] font-[900]">
            {isNew ? <Bi ar="صنف جديد" en="New item" /> : <Bi ar="تعديل الصنف" en="Edit item" />}
          </h2>
          {dirty && <span className="rounded-full bg-copper/20 px-3 py-1 text-[13px] font-bold">غير محفوظ · Unsaved</span>}
        </div>

        <Toggle
          on={soldOut}
          onChange={(v) => set('soldOutOn', v ? today : null)}
          label={
            <>
              <span className="ar text-[17px] font-[800]">نفد اليوم</span>
              <span className="en-text text-[13px] text-ink/60">Sold out today — stays visible but dimmed, resets at midnight</span>
            </>
          }
        />

        <div className="grid grid-cols-2 gap-4">
          <Label ar="الاسم بالعربي" en="Arabic name">
            <TextInput lang="ar" value={item.name.ar} onChange={(e) => setBi('name', 'ar', e.target.value)} />
          </Label>
          <Label ar="الاسم بالإنجليزي" en="English name">
            <TextInput lang="en" value={item.name.en} onChange={(e) => setBi('name', 'en', e.target.value)} />
          </Label>
          <Label ar="الوصف بالعربي" en="Arabic description">
            <TextArea lang="ar" value={item.description.ar} onChange={(e) => setBi('description', 'ar', e.target.value)} />
          </Label>
          <Label ar="الوصف بالإنجليزي" en="English description">
            <TextArea lang="en" value={item.description.en} onChange={(e) => setBi('description', 'en', e.target.value)} />
          </Label>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Label ar="السعر (ريال)" en="Price (SAR)" hint="Including VAT, e.g. 18 or 18.50">
            <TextInput lang="en" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="18" />
          </Label>
          <Label ar="الحجم (عربي)" en="Size, optional">
            <TextInput lang="ar" value={item.size?.ar ?? ''} placeholder="٢٥٠ غ" onChange={(e) => set('size', { ar: e.target.value, en: item.size?.en ?? '' })} />
          </Label>
          <Label ar="الحجم (إنجليزي)" en="Size, optional">
            <TextInput lang="en" value={item.size?.en ?? ''} placeholder="250 g" onChange={(e) => set('size', { ar: item.size?.ar ?? '', en: e.target.value })} />
          </Label>
        </div>

        <Label ar="القسم" en="Category">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => set('categoryId', c.id)}
                className={`min-h-[52px] rounded-full px-4 text-[15px] font-bold transition ${c.id === item.categoryId ? 'bg-ink text-paper' : 'bg-white text-ink/70'}`}
              >
                <Bi ar={c.name.ar} en={c.name.en} />
              </button>
            ))}
          </div>
        </Label>

        <Label ar="لون البلاطة" en="Tile colour" hint="Reds and pinks are left out so the red-backdrop photos stand out.">
          <div className="flex flex-wrap items-center gap-2.5">
            {DRINK_SWATCHES.map((s) => (
              <button
                key={s.hex}
                type="button"
                title={s.name}
                aria-label={s.name}
                onClick={() => set('color', s.hex)}
                className="size-[52px] rounded-[14px] transition active:scale-95"
                style={{
                  background: s.hex,
                  boxShadow: item.color.toUpperCase() === s.hex ? '0 0 0 3px #FAFBED, 0 0 0 6px #1C1517' : 'inset 0 -5px 0 rgba(0,0,0,.18)',
                }}
              />
            ))}
            <label className="flex min-h-[52px] items-center gap-2 rounded-[14px] bg-white px-3 text-[14px] font-bold">
              <input type="color" value={item.color} onChange={(e) => set('color', e.target.value.toUpperCase())} className="size-9 cursor-pointer rounded border-0 bg-transparent p-0" />
              <span className="en-text" dir="ltr">{item.color}</span>
            </label>
          </div>
        </Label>

        {/* Photo */}
        <section className="rounded-[22px] bg-white p-5">
          <h3 className="mb-1 text-[18px] font-[800]"><Bi ar="الصورة" en="Photo" /></h3>
          <p className="en-text mb-4 text-[13px] text-ink/60">
            Transparent PNG → shown as a cut-out standing out of the tile. Any other photo → shown in a ringed circle.
            Resized to 1200px and saved as WebP automatically.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void upload(f)
                e.target.value = ''
              }}
            />
            <Button tone="dark" onClick={() => fileRef.current?.click()} disabled={!!photoBusy}>
              {photoBusy ?? <Bi ar={item.photo ? 'تغيير الصورة' : 'رفع صورة'} en={item.photo ? 'Replace photo' : 'Upload photo'} />}
            </Button>
            {item.photo && (
              <>
                <div className="flex rounded-full bg-ink/5 p-1">
                  {(['photo', 'cutout'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setPhoto({ kind: k })}
                      className={`min-h-[48px] rounded-full px-4 text-[14px] font-bold ${item.photo!.kind === k ? 'bg-white shadow' : 'text-ink/60'}`}
                    >
                      {k === 'photo' ? <Bi ar="دائرة" en="Circle" /> : <Bi ar="مفرغة" en="Cut-out" />}
                    </button>
                  ))}
                </div>
                <Button tone="danger" onClick={() => set('photo', null)}>
                  <Bi ar="إزالة" en="Remove" />
                </Button>
              </>
            )}
          </div>

          {item.photo?.kind === 'photo' && (
            <div className="mt-5 grid grid-cols-3 gap-5">
              <Slider label={{ ar: 'تكبير', en: 'Zoom' }} min={1} max={2.2} step={0.01} value={item.photo.zoom} onChange={(v) => setPhoto({ zoom: v })} />
              <Slider label={{ ar: 'أفقي', en: 'Left ↔ right' }} min={0} max={100} step={1} value={item.photo.x} onChange={(v) => setPhoto({ x: v })} />
              <Slider label={{ ar: 'عمودي', en: 'Up ↕ down' }} min={0} max={100} step={1} value={item.photo.y} onChange={(v) => setPhoto({ y: v })} />
            </div>
          )}
        </section>

        {/* Coffee details */}
        <section className="rounded-[22px] bg-white p-5">
          <Toggle
            on={!!item.details}
            onChange={(v) => set('details', v ? emptyDetails() : null)}
            label={
              <>
                <span className="ar text-[17px] font-[800]">تفاصيل القهوة</span>
                <span className="en-text text-[13px] text-ink/60">Origin, process and tasting notes — for filter coffees and beans</span>
              </>
            }
          />
          {item.details && <DetailsFields details={item.details} onChange={(d) => set('details', d)} />}
        </section>

        <details className="rounded-[22px] bg-white p-5">
          <summary className="min-h-[40px] cursor-pointer content-center text-[15px] font-bold text-ink/60">
            <Bi ar="متقدم" en="Advanced" />
          </summary>
          <div className="mt-3">
            <Label ar="رقم الصنف في فودكس" en="Foodics product ID" hint="For the future Foodics integration. Leave empty for now.">
              <TextInput lang="en" value={item.foodicsId ?? ''} onChange={(e) => set('foodicsId', e.target.value || null)} />
            </Label>
          </div>
        </details>
      </div>

      {/* Preview + actions */}
      <aside className="relative">
        <div className="sticky top-6 space-y-6">
          <p className="text-center text-[14px] font-bold text-ink/50">
            <Bi ar="معاينة" en="Preview" />
          </p>
          <div className="mx-auto w-[320px]" dir="rtl">
            <DrinkTile
              item={previewItem}
              illustration={category?.illustration ?? 'cup'}
              feature={false}
              soldOut={soldOut}
              photoHidden={false}
              onOpen={() => {}}
            />
          </div>

          {error && <p className="en-text rounded-xl bg-red/10 p-3 text-[14px] text-red" dir="ltr">{error}</p>}

          <div className="flex flex-col gap-3 pt-4">
            <Button tone="primary" onClick={() => void save()} disabled={saving || !!photoBusy || !dirty}>
              {saving ? '…' : <Bi ar="حفظ" en="Save" />}
            </Button>
            <Button tone="danger" onClick={() => void remove()}>
              {isNew ? <Bi ar="إلغاء" en="Discard" /> : <Bi ar="حذف الصنف" en="Delete item" />}
            </Button>
          </div>
        </div>
      </aside>
    </div>
  )
}

function Slider({ label, ...p }: { label: Bilingual; min: number; max: number; step: number; value: number; onChange: (v: number) => void }) {
  return (
    <Label ar={label.ar} en={label.en}>
      <input
        type="range"
        min={p.min}
        max={p.max}
        step={p.step}
        value={p.value}
        onChange={(e) => p.onChange(parseFloat(e.target.value))}
        className="h-[44px] w-full accent-maroon"
        dir="ltr"
      />
    </Label>
  )
}

function DetailsFields({ details, onChange }: { details: CoffeeDetails; onChange: (d: CoffeeDetails) => void }) {
  const pair = (k: 'origin' | 'process', ar: string, en: string) => (
    <>
      <Label ar={`${ar} (عربي)`} en={`${en} – Arabic`}>
        <TextInput lang="ar" value={details[k].ar} onChange={(e) => onChange({ ...details, [k]: { ...details[k], ar: e.target.value } })} />
      </Label>
      <Label ar={`${ar} (إنجليزي)`} en={`${en} – English`}>
        <TextInput lang="en" value={details[k].en} onChange={(e) => onChange({ ...details, [k]: { ...details[k], en: e.target.value } })} />
      </Label>
    </>
  )
  const setNote = (i: number, lang: keyof Bilingual, v: string) =>
    onChange({ ...details, notes: details.notes.map((n, j) => (j === i ? { ...n, [lang]: v } : n)) })

  return (
    <div className="mt-4 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {pair('origin', 'المنشأ', 'Origin')}
        {pair('process', 'المعالجة', 'Process')}
      </div>
      <div>
        <p className="mb-2 flex items-baseline gap-2">
          <span className="ar text-[15px] font-[800]">النكهات</span>
          <span className="en-text text-[12px] font-semibold uppercase tracking-wider text-ink/50">Tasting notes</span>
        </p>
        <div className="space-y-2">
          {details.notes.map((n, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <TextInput lang="ar" value={n.ar} placeholder="توت" onChange={(e) => setNote(i, 'ar', e.target.value)} />
              <TextInput lang="en" value={n.en} placeholder="Berry" onChange={(e) => setNote(i, 'en', e.target.value)} />
              <Button tone="ghost" aria-label="Remove note" onClick={() => onChange({ ...details, notes: details.notes.filter((_, j) => j !== i) })}>
                ✕
              </Button>
            </div>
          ))}
        </div>
        <Button className="mt-2" onClick={() => onChange({ ...details, notes: [...details.notes, { ar: '', en: '' }] })}>
          <Bi ar="+ نكهة" en="Add note" />
        </Button>
      </div>
    </div>
  )
}
