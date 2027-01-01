import { Link } from 'react-router-dom'
import { WhatsAppIcon } from '../components/Icons'
import PageHero from '../components/PageHero'
import ProductCard from '../components/ProductCard'
import { SITE } from '../config/site'
import { useApp } from '../context/AppContext'
import { useAsync } from '../hooks/useAsync'
import { usePageTitle } from '../hooks/usePageTitle'
import { getProductsByCodes } from '../lib/api'
import { inr, salePrice } from '../lib/format'
import { waLink } from '../lib/whatsapp'

export default function Wishlist() {
  usePageTitle('My Wishlist')
  const { wishlist, clearSaved } = useApp()
  const { data } = useAsync(() => getProductsByCodes(wishlist), [wishlist.join(',')])
  const items = data ?? []

  function message() {
    const lines = items.map((p, i) => `${i + 1}. ${p.name} (${p.code}) — ${inr(salePrice(p))}\n   ${window.location.origin}/product/${p.code}`)
    return `Hi ${SITE.brand}! I've saved these styles and would like to know about availability and sizes:\n\n${lines.join('\n')}`
  }

  return (
    <>
      <PageHero eyebrow="Saved for later" title={<>My <em className="italic text-gold-600">wishlist</em></>}>
        Your favourites in one place. Send the whole list to us on WhatsApp in one tap.
      </PageHero>

      <div className="container-x py-8 sm:py-14">
        {items.length === 0 ? (
          <div className="mx-auto max-w-md rounded-[2rem] border hairline bg-white px-8 py-20 text-center">
            <p className="font-display text-2xl text-plum-900 sm:text-5xl">Nothing saved yet</p>
            <p className="mt-3 text-ink/55">Tap the heart on any style to keep it here.</p>
            <Link to="/shop" className="btn-plum mt-8">Browse the collection</Link>
          </div>
        ) : (
          <>
            <div className="mb-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-lav-100 p-5 sm:flex-row sm:items-center sm:p-6">
              <p className="text-plum-900"><strong>{items.length}</strong> {items.length === 1 ? 'style' : 'styles'} saved</p>
              <div className="flex flex-wrap gap-3">
                <button onClick={clearSaved} className="btn-ghost !py-3">Clear all</button>
                <a href={waLink(message())} target="_blank" rel="noopener noreferrer" className="btn-wa !py-3">
                  <WhatsAppIcon width={18} height={18} /> Send list on WhatsApp
                </a>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
              {items.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </>
        )}
      </div>
    </>
  )
}
