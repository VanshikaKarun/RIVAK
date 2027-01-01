import { SITE } from '../config/site'
import type { Product } from '../types'
import { inr, salePrice } from './format'

export const waLink = (message: string) =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`

export const generalMessage = () =>
  `Hi ${SITE.brand}! I'd like to know more about your collection.`

/** The whole cart as one order enquiry. */
export function cartMessage(lines: { product: Product; size: string; qty: number }[], total: number) {
  const items = lines.map(
    ({ product: p, size, qty }, i) =>
      `${i + 1}. ${p.name}\n   Code: ${p.code} | Size: ${size} | Qty: ${qty} | ${inr(salePrice(p) * qty)}\n   ${window.location.origin}/product/${p.code}`,
  )
  return [`Hi ${SITE.brand}! I'd like to order these:`, '', ...items, '', `Total: ${inr(total)}`, '', 'Please confirm availability and delivery.'].join('\n')
}

/** Pre-filled message sent to the shop's WhatsApp for a specific product. */
export function productMessage(p: Product, size?: string) {
  const lines = [
    `Hi ${SITE.brand}! I'm interested in this product:`,
    '',
    `*${p.name}*`,
    `Code: ${p.code}`,
    p.discountPercent
      ? `Price: ${inr(salePrice(p))} (${p.discountPercent}% off MRP ${inr(p.price)})`
      : `Price: ${inr(p.price)}`,
    size ? `Size: ${size}` : 'Size: (please help me choose)',
    '',
    `${window.location.origin}/product/${p.code}`,
    '',
    'Is it available? Please share the details to order.',
  ]
  return lines.join('\n')
}
