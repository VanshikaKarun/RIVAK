import type { Product } from '../types'

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

/** Price the customer actually pays (MRP minus discount, if any). */
export const salePrice = (p: Pick<Product, 'price' | 'discountPercent'>) =>
  p.discountPercent ? Math.round((p.price * (100 - p.discountPercent)) / 100) : p.price
