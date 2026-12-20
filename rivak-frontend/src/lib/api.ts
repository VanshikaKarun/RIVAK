/**
 * Data access layer.
 *
 * Right now this reads from in-memory sample data. When the Spring Boot backend
 * is ready, only this file changes: each function becomes a `fetch('/api/...')`
 * call returning the same shapes, and nothing in the UI needs to be touched.
 */
import { CATEGORIES } from '../data/products'
import type { Category, ListParams, Product } from '../types'
import { salePrice } from './format'
import { visible } from './store'

const tick = <T>(value: T) => Promise.resolve(value)

/** Leaf category slugs that a (possibly parent) slug covers. */
function leafSlugs(slug: string): string[] {
  const children = CATEGORIES.filter((c) => c.parent === slug).map((c) => c.slug)
  return children.length ? children : [slug]
}

export const getCategories = () => tick<Category[]>(CATEGORIES)

export const getCategory = (slug: string) => tick(CATEGORIES.find((c) => c.slug === slug))

export function listProducts(params: ListParams = {}): Promise<Product[]> {
  const { category, q, sort = 'new', size, price, inStockOnly } = params
  let items = visible().slice()

  if (category) {
    const leaves = leafSlugs(category)
    items = items.filter((p) => leaves.includes(p.category))
  }
  if (q?.trim()) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    items = items.filter((p) => {
      const hay = `${p.name} ${p.code} ${p.colour} ${p.fabric} ${p.description}`.toLowerCase()
      return terms.every((t) => hay.includes(t))
    })
  }
  if (size) items = items.filter((p) => p.sizes.includes(size))
  if (price) {
    const [lo, hi] = price.split('-')
    const min = Number(lo) || 0
    const max = hi ? Number(hi) : Infinity
    items = items.filter((p) => salePrice(p) >= min && salePrice(p) < max)
  }
  if (inStockOnly) items = items.filter((p) => p.inStock)

  switch (sort) {
    case 'price-asc':
      items.sort((a, b) => salePrice(a) - salePrice(b))
      break
    case 'price-desc':
      items.sort((a, b) => salePrice(b) - salePrice(a))
      break
    case 'discount':
      items.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0))
      break
    default:
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
  return tick(items)
}

export const getProduct = (code: string) =>
  tick(visible().find((p) => p.code.toLowerCase() === code.toLowerCase()))

/** Distinct sizes available within a category (for the size filter). */
export function getSizes(category?: string): Promise<string[]> {
  const leaves = category ? leafSlugs(category) : null
  const set = new Set<string>()
  visible().filter((p) => !leaves || leaves.includes(p.category)).forEach((p) =>
    p.sizes.forEach((s) => set.add(s)),
  )
  const order = (s: string) => (/^\d/.test(s) ? Number.parseInt(s, 10) : 100 + ['S', 'M', 'L', 'XL', 'XXL'].indexOf(s))
  return tick([...set].sort((a, b) => order(a) - order(b)))
}

export const getFeatured = (limit = 8) =>
  tick(visible().filter((p) => p.featured && !p.isNew).slice(0, limit))

export const getNewArrivals = (limit = 8) =>
  tick(visible().filter((p) => p.isNew).slice(0, limit))

export const getOffers = (limit = 8) =>
  tick(
    visible().filter((p) => p.discountPercent)
      .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0))
      .slice(0, limit),
  )

export const getRelated = (p: Product, limit = 4) =>
  tick(visible().filter((x) => x.category === p.category && x.id !== p.id).slice(0, limit))

export const getProductsByCodes = (codes: string[]) =>
  tick(codes.map((c) => visible().find((p) => p.code === c)).filter((p): p is Product => !!p))

/** Product counts per category slug (parents include their children). */
export function getCounts(): Promise<Record<string, number>> {
  const out: Record<string, number> = { all: visible().length }
  CATEGORIES.forEach((c) => {
    const leaves = leafSlugs(c.slug)
    out[c.slug] = visible().filter((p) => leaves.includes(p.category)).length
  })
  return tick(out)
}
