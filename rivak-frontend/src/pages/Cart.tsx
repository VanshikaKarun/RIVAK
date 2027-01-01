import { Link } from 'react-router-dom'
import { CloseIcon, WhatsAppIcon } from '../components/Icons'
import { SITE } from '../config/site'
import { useApp } from '../context/AppContext'
import { useAsync } from '../hooks/useAsync'
import { usePageTitle } from '../hooks/usePageTitle'
import { getProductsByCodes } from '../lib/api'
import { inr, salePrice } from '../lib/format'
import { cartMessage, waLink } from '../lib/whatsapp'

const step = 'flex h-9 w-9 items-center justify-center text-lg text-plum-900 disabled:opacity-30'

export default function Cart() {
  usePageTitle('My Cart')
  const { cart, setQty, removeFromCart, clearCart } = useApp()
  const codes = [...new Set(cart.map((c) => c.code))]
  const { data, loading } = useAsync(() => getProductsByCodes(codes), [codes.join(',')])

  // Items whose product was since hidden or deleted are left out.
  const lines = cart.flatMap((item) => {
    const product = data?.find((p) => p.code === item.code)
    return product ? [{ ...item, product }] : []
  })
  const available = lines.filter((l) => l.product.inStock)
  const total = available.reduce((sum, l) => sum + salePrice(l.product) * l.qty, 0)

  return (
    <div className="container-x max-w-3xl pb-8 pt-6 sm:pt-12">
      <h1 className="text-3xl font-medium text-plum-900 sm:text-5xl">My cart</h1>

      {loading && !data ? (
        <div className="skeleton mt-6 h-28 rounded-2xl" />
      ) : lines.length === 0 ? (
        <div className="mt-6 rounded-2xl border hairline bg-white px-6 py-14 text-center">
          <p className="font-display text-2xl text-plum-900">Your cart is empty</p>
          <p className="mt-2 text-sm text-ink/55">Add the styles you like and send them to us together.</p>
          <Link to="/shop" className="btn-plum mt-6">Shop the collection</Link>
        </div>
      ) : (
        <>
          <ul className="mt-6 space-y-3">
            {lines.map(({ product: p, code, size, qty }) => (
              <li key={`${code}-${size}`} className="flex gap-3 rounded-2xl border hairline bg-white p-3">
                <Link to={`/product/${p.code}`} className="shrink-0">
                  <img src={p.images[0]} alt="" className={`h-28 w-[5.5rem] rounded-xl object-cover object-top ${p.inStock ? '' : 'opacity-50 saturate-50'}`} />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start gap-2">
                    <Link to={`/product/${p.code}`} className="line-clamp-2 flex-1 text-sm font-medium leading-snug">{p.name}</Link>
                    <button onClick={() => removeFromCart(code, size)} aria-label={`Remove ${p.name} from cart`} className="-mr-1 -mt-1 rounded-full p-1.5 text-ink/45 hover:bg-plum-900/5">
                      <CloseIcon width={18} height={18} />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs text-ink/50">Size {size} · {p.code}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    {p.inStock ? (
                      <div className="flex items-center rounded-full border border-plum-900/15">
                        <button onClick={() => setQty(code, size, qty - 1)} disabled={qty <= 1} aria-label="Decrease quantity" className={step}>−</button>
                        <span className="w-6 text-center text-sm font-medium" aria-live="polite">{qty}</span>
                        <button onClick={() => setQty(code, size, qty + 1)} aria-label="Increase quantity" className={step}>+</button>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-red-700">Sold out · not included</span>
                    )}
                    <span className="text-[15px] font-semibold text-plum-900">{inr(salePrice(p) * qty)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-5 rounded-2xl bg-lav-100 p-4 sm:p-6">
            <div className="flex items-baseline justify-between text-plum-900">
              <span className="text-sm">Total</span>
              <span className="text-2xl font-semibold">{inr(total)}</span>
            </div>
            {available.length > 0 && (
              <a
                href={waLink(cartMessage(available, total))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa mt-4 w-full !py-4"
              >
                <WhatsAppIcon width={20} height={20} /> Send order on WhatsApp
              </a>
            )}
            <p className="mt-3 text-center text-xs text-ink/50">No payment here. We confirm availability and delivery of your {SITE.brand} order on chat.</p>
            <button onClick={clearCart} className="mx-auto mt-3 block text-sm text-ink/55 underline underline-offset-4">Clear cart</button>
          </div>
        </>
      )}
    </div>
  )
}
