import { inr, salePrice } from '../lib/format'
import type { Product } from '../types'

interface Props {
  product: Pick<Product, 'price' | 'discountPercent'>
  size?: 'sm' | 'lg'
}

/** Shows price; with a discount shows sale price, struck-through MRP and % off. */
export default function PriceTag({ product, size = 'sm' }: Props) {
  const now = salePrice(product)
  const big = size === 'lg'
  return (
    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
      <span className={`font-semibold text-plum-900 ${big ? 'text-[2rem] leading-none' : 'text-[15px]'}`}>{inr(now)}</span>
      {product.discountPercent ? (
        <>
          <span className={`text-ink/40 line-through ${big ? 'text-lg' : 'text-[13px]'}`}>{inr(product.price)}</span>
          <span className={`font-medium text-gold-600 ${big ? 'text-base' : 'text-xs'}`}>{product.discountPercent}% off</span>
        </>
      ) : null}
    </div>
  )
}
