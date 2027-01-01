/**
 * Public catalog. The list comes from the backend (hidden products are never sent); searching,
 * filtering and sorting happen here so browsing stays instant.
 */
import { CATEGORIES } from '../data/products'
import type { Category, ListParams, Product } from '../types'
import { salePrice } from './format'
import { mediaUrl, request } from './http'

const FRESH_MS = 15000
let cache: { at: number; items: Promise<Product[]> } | null = null

export const withMedia = (p: Product): Product => ({ ...p, discountPercent: p.discountPercent ?? undefined, images: p.images.map(mediaUrl) })

function catalog(): Promise<Product[]> {
  if (cache && Date.now() - cache.at < FRESH_MS) return cache.items
  const items = request<Product[]>('/api/products').then((list) => list.map(withMedia))
  cache = { at: Date.now(), items }
  items.catch(() => clearCatalogCache())
  return items
}

/** Call after admin changes so the website shows them straight away. */
export function clearCatalogCache() {
  cache = null
}

const tick = <T>(value: T) => Promise.resolve(value)

/** Leaf category slugs that a (possibly parent) slug covers. */
function leafSlugs(slug: string): string[] {
  const children = CATEGORIES.filter((c) => c.parent === slug).map((c) => c.slug)
  return children.length ? children : [slug]
}

export const getCategories = () => tick<Category[]>(CATEGORIES)

export const getCategory = (slug: string) => tick(CATEGORIES.find((c) => c.slug === slug))

export async function listProducts(params: ListParams = {}): Promise<Product[]> {
  const { category, q, sort = 'new', size, price, inStockOnly, featuredOnly } = params
  let items = (await catalog()).slice()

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
  if (featuredOnly) items = items.filter((p) => p.featured)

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
      // new arrivals first, then newest
      items.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.createdAt.localeCompare(a.createdAt))
  }
  return items
}

export const getProduct = async (code: string) =>
  (await catalog()).find((p) => p.code.toLowerCase() === code.toLowerCase())

/** Distinct sizes available within a category (for the size filter). */
export async function getSizes(category?: string): Promise<string[]> {
  const leaves = category ? leafSlugs(category) : null
  const set = new Set<string>()
  ;(await catalog()).filter((p) => !leaves || leaves.includes(p.category)).forEach((p) =>
    p.sizes.forEach((s) => set.add(s)),
  )
  const order = (s: string) => (/^\d/.test(s) ? Number.parseInt(s, 10) : 100 + ['S', 'M', 'L', 'XL', 'XXL'].indexOf(s))
  return [...set].sort((a, b) => order(a) - order(b))
}

export const getFeatured = async () => (await catalog()).filter((p) => p.featured)

export const getOffers = async (limit = 8) =>
  (await catalog())
    .filter((p) => p.discountPercent)
    .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0))
    .slice(0, limit)

export const getRelated = async (p: Product, limit = 4) =>
  (await catalog()).filter((x) => x.category === p.category && x.id !== p.id).slice(0, limit)

export async function getProductsByCodes(codes: string[]) {
  if (!codes.length) return []
  const all = await catalog()
  return codes.map((c) => all.find((p) => p.code === c)).filter((p): p is Product => !!p)
}
