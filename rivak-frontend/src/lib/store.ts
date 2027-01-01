/** Admin side of the catalog: a copy of the server's products, refreshed after each change. */
import { useEffect, useSyncExternalStore } from 'react'
import type { Product } from '../types'
import { clearCatalogCache, withMedia } from './api'
import { request } from './http'

export type ProductInput = Omit<Product, 'id' | 'code' | 'createdAt' | 'updatedAt' | 'updatedBy'>
export type BulkAction = 'SHOW' | 'HIDE' | 'IN_STOCK' | 'OUT_OF_STOCK' | 'FEATURE' | 'UNFEATURE' | 'DELETE'

interface State {
  products: Product[]
  loaded: boolean
  error: string
}

let state: State = { products: [], loaded: false, error: '' }
const listeners = new Set<() => void>()

function commit(next: State) {
  state = next
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
const snapshot = () => state

export async function refreshProducts() {
  try {
    const all: Product[] = []
    for (let page = 0; ; page++) {
      const res = await request<{ items: Product[]; total: number }>(`/api/admin/products?page=${page}&size=200`)
      all.push(...res.items.map(withMedia))
      if (!res.items.length || all.length >= res.total) break
    }
    commit({ products: all, loaded: true, error: '' })
  } catch (e) {
    commit({ ...state, loaded: true, error: e instanceof Error ? e.message : 'Could not load products.' })
  }
}

/** All products (including hidden ones), re-read whenever an admin screen opens. */
export function useProducts(): State {
  const value = useSyncExternalStore(subscribe, snapshot)
  useEffect(() => {
    void refreshProducts()
  }, [])
  return value
}

async function changed<T>(work: Promise<T>): Promise<T> {
  try {
    return await work
  } finally {
    clearCatalogCache()
    await refreshProducts()
  }
}

export const createProduct = (input: ProductInput) => changed(request<Product>('/api/admin/products', { method: 'POST', body: input }))

export const updateProduct = (code: string, input: ProductInput) =>
  changed(request<Product>(`/api/admin/products/${encodeURIComponent(code)}`, { method: 'PUT', body: input }))

/** Changes a few fields of an existing product (the server expects the whole record). */
export function patchProduct(code: string, patch: Partial<ProductInput>) {
  const current = state.products.find((p) => p.code === code)
  if (!current) return Promise.reject(new Error('Product not found.'))
  return updateProduct(code, { ...current, ...patch })
}

export const bulkAction = (codes: string[], action: BulkAction) =>
  changed(request<{ affected: number }>('/api/admin/products/bulk', { method: 'POST', body: { codes, action } }))

export const createMany = (products: ProductInput[]) =>
  changed(request<{ created: number }>('/api/admin/products/import', { method: 'POST', body: { products } }))

export async function uploadImage(file: Blob): Promise<string> {
  const form = new FormData()
  form.append('file', file, 'photo.jpg')
  return (await request<{ url: string }>('/api/admin/uploads', { method: 'POST', body: form })).url
}
