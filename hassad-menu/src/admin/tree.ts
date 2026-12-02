import type { Category, MenuItem } from '../data/types'

const bySort = (a: Category, b: Category) => a.sort - b.sort

/** Top-level categories, each followed by its sub-categories. */
export function treeOrder(categories: Category[]): { category: Category; depth: 0 | 1 }[] {
  const tops = categories.filter((c) => !c.parentId).sort(bySort)
  return tops.flatMap((top) => [
    { category: top, depth: 0 as const },
    ...categories
      .filter((c) => c.parentId === top.id)
      .sort(bySort)
      .map((c) => ({ category: c, depth: 1 as const })),
  ])
}

/**
 * Categories a drink can be placed in, labelled "V60 › Classic" for
 * sub-categories. A parent that has sub-categories is left out, unless
 * drinks are still sitting in it directly.
 */
export function placeableCategories(categories: Category[], items: MenuItem[]): Category[] {
  const hasSubs = (id: string) => categories.some((c) => c.parentId === id)
  const parentOf = (c: Category) => categories.find((p) => p.id === c.parentId)
  return treeOrder(categories)
    .filter(({ category: c }) => !hasSubs(c.id) || items.some((i) => i.categoryId === c.id))
    .map(({ category: c }) => {
      const p = parentOf(c)
      return p ? { ...c, name: { ar: `${p.name.ar} › ${c.name.ar}`, en: `${p.name.en} › ${c.name.en}` } } : c
    })
}
