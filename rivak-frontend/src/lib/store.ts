/**
 * Mock product store used until the Spring Boot backend exists.
 * Products live in memory and are persisted to localStorage, so admin edits
 * survive a refresh and also show up on the public site.
 *
 * When the backend is ready, the admin screens swap these functions for
 * `fetch('/api/admin/products...')` calls; nothing else changes.
 */
import { PRODUCTS as SEED } from '../data/products'
import type { Product } from '../types'

const KEY = 'rivak.products.v1'

function load(): Product[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (Array.isArray(v)) return v as Product[]
  } catch {
    /* fall through to seed */
  }
  return SEED
}

let products: Product[] = load()
const listeners = new Set<() => void>()

function commit(next: Product[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    throw new Error('Browser storage is full. Remove some uploaded images or products and try again (this limit only applies to the demo).')
  }
  products = next
  listeners.forEach((l) => l())
}

export const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const getAll = () => products
/** Products shown on the public site. */
export const visible = () => products.filter((p) => p.active)

const PREFIX: Record<string, string> = { ladies: 'L', girls: 'G', boys: 'B' }

export function nextCode(category: string): string {
  const prefix = PREFIX[category] ?? category.charAt(0).toUpperCase()
  const re = new RegExp(`^RVK-${prefix}-(\\d+)$`)
  const max = products.reduce((m, p) => {
    const hit = re.exec(p.code)
    return hit ? Math.max(m, Number(hit[1])) : m
  }, 0)
  return `RVK-${prefix}-${String(max + 1).padStart(4, '0')}`
}

export const codeExists = (code: string) => products.some((p) => p.code.toLowerCase() === code.toLowerCase())

export type ProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'updatedBy'>

export function createProduct(input: ProductInput, by: string): Product {
  if (codeExists(input.code)) throw new Error(`Product code ${input.code} already exists.`)
  const now = new Date().toISOString()
  const p: Product = { ...input, id: input.code, createdAt: now, updatedAt: now, updatedBy: by }
  commit([p, ...products])
  return p
}

export function createMany(inputs: ProductInput[], by: string): number {
  const now = new Date().toISOString()
  const fresh = inputs.map<Product>((i) => ({ ...i, id: i.code, createdAt: now, updatedAt: now, updatedBy: by }))
  commit([...fresh, ...products])
  return fresh.length
}

export function updateProduct(code: string, patch: Partial<ProductInput>, by: string) {
  const now = new Date().toISOString()
  commit(products.map((p) => (p.code === code ? { ...p, ...patch, updatedAt: now, updatedBy: by } : p)))
}

export function bulkUpdate(codes: string[], patch: Partial<ProductInput>, by: string) {
  const set = new Set(codes)
  const now = new Date().toISOString()
  commit(products.map((p) => (set.has(p.code) ? { ...p, ...patch, updatedAt: now, updatedBy: by } : p)))
}

export function removeProducts(codes: string[]) {
  const set = new Set(codes)
  commit(products.filter((p) => !set.has(p.code)))
}

export function resetDemoData() {
  commit(SEED)
}
