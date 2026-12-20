export interface Category {
  slug: string
  name: string
  /** slug of the parent category, if any (e.g. girls -> kids) */
  parent?: string
  blurb: string
  image: string
}

export interface Product {
  id: string
  /** Human-friendly product code, e.g. RVK-G-0001 */
  code: string
  name: string
  description: string
  /** slug of the leaf category: ladies | girls | boys (more can be added later) */
  category: string
  /** MRP in rupees */
  price: number
  /** optional discount, whole percent (e.g. 20) */
  discountPercent?: number
  sizes: string[]
  colour: string
  fabric: string
  /** Age range for kids, fit note for ladies */
  fit: string
  /** ordered list of image URLs; first is the cover */
  images: string[]
  inStock: boolean
  featured: boolean
  isNew: boolean
  /** hidden products are not shown on the public site */
  active: boolean
  createdAt: string
  updatedAt: string
  updatedBy?: string
}

export interface ListParams {
  /** category slug; a parent slug (e.g. kids) includes all children */
  category?: string
  q?: string
  sort?: 'new' | 'price-asc' | 'price-desc' | 'discount'
  size?: string
  /** "min-max", max optional, e.g. "1000-2000" or "3000-" */
  price?: string
  inStockOnly?: boolean
}

export type Role = 'ADMIN' | 'STAFF'

export interface AdminUser {
  username: string
  name: string
  role: Role
  /** MOCK ONLY: stored in the browser for the demo. The real backend stores a BCrypt hash. */
  password: string
  /** must choose a new password at next login */
  mustChange: boolean
  active: boolean
  createdAt: string
  lastLogin?: string
}
