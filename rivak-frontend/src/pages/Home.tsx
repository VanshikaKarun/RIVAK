import { Link } from 'react-router-dom'
import HeroSlider from '../components/HeroSlider'
import { ArrowRightIcon, ArrowUpRightIcon, InstagramIcon, WhatsAppIcon } from '../components/Icons'
import FeaturedCarousel from '../components/FeaturedCarousel'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { SITE } from '../config/site'
import { useAsync } from '../hooks/useAsync'
import { usePageTitle } from '../hooks/usePageTitle'
import { getFeatured, getOffers, listProducts } from '../lib/api'
import { generalMessage, waLink } from '../lib/whatsapp'

function Tile({ to, label, sub, img, pos = 'object-top' }: { to: string; label: string; sub: string; img: string; pos?: string }) {
  return (
    <Link to={to} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-lav-200 sm:rounded-[1.75rem] lg:aspect-[5/6]">
      <img src={img} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${pos} transition duration-[1200ms] ease-out group-hover:scale-105`} />
      <div className="absolute inset-0 bg-gradient-to-t from-plum-950/80 via-plum-950/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-8">
        <p className="hidden text-[11px] uppercase tracking-[0.25em] text-gold-300 sm:block">{sub}</p>
        <h3 className="flex items-center justify-between font-display text-2xl font-medium text-white sm:mt-1 sm:text-5xl">
          {label}
          <ArrowUpRightIcon width={20} height={20} />
        </h3>
      </div>
    </Link>
  )
}

export default function Home() {
  usePageTitle()
  const catalog = useAsync(() => listProducts(), [])
  const featured = useAsync(() => getFeatured(), [])
  const offers = useAsync(() => getOffers(4), [])
  const all = catalog.data ?? []
  // the hero shows featured styles, or the newest ones if none are marked
  const hero = (featured.data?.length ? featured.data : all).slice(0, 4)
  const insta = all.filter((_, i) => i % 5 === 0).slice(0, 6)

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-lav-100 via-ivory to-ivory">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-lav-300/40 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-0 h-[28rem] w-[28rem] rounded-full bg-gold-300/25 blur-3xl" />

        <div className="container-x relative grid items-center gap-9 pb-10 pt-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:pb-24 lg:pt-16">
          <div className="text-center lg:text-left">
            <h1 className="font-display text-[2rem] font-medium leading-tight text-plum-900 sm:text-5xl xl:text-6xl">Women and kids clothing</h1>
            <p className="mt-2 text-sm text-ink/65 sm:mt-4 sm:text-lg">Orders &amp; enquiries on WhatsApp</p>
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:justify-center sm:gap-3 lg:justify-start">
              <Link to="/shop" className="btn-plum !px-3 !py-3 !text-[13px] sm:!px-9 sm:!py-4 sm:!text-sm">
                Shop the collection
              </Link>
              <a href={waLink(generalMessage())} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-3 !py-3 !text-[13px] sm:!px-8 sm:!py-4 sm:!text-sm">
                <WhatsAppIcon width={17} height={17} /> Chat with us
              </a>
            </div>
          </div>

          {(catalog.loading || hero.length > 0) && (
            <div className="pb-5">
              <HeroSlider items={hero} />
            </div>
          )}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-x pt-10 sm:pt-24">
        <Reveal>
          <SectionHeading title="Shop by category" />
        </Reveal>
        <Reveal>
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <Tile to="/shop/ladies" label="Ladies" sub="Night suits & kurtas" img="/products/p31.jpg" pos="object-[50%_62%]" />
            <Tile to="/shop/kids" label="Kids" sub="Girls & boys" img="/products/p04.jpg" />
          </div>
        </Reveal>
      </section>

      {/* FEATURED – hidden entirely when nothing is marked as featured */}
      {featured.data && featured.data.length > 0 && (
        <section className="container-x pt-10 sm:pt-24">
          <SectionHeading eyebrow="Handpicked" title="Featured styles" />
          <FeaturedCarousel items={featured.data} />
        </section>
      )}

      {/* OFFER */}
      {!!offers.data?.length && (
        <section className="container-x pt-10 sm:pt-24">
          <Reveal>
            <div className="grid items-center overflow-hidden rounded-[2rem] bg-lav-100 md:grid-cols-2">
              <div className="p-6 sm:p-14 lg:p-20">
                <p className="eyebrow">Limited time</p>
                <h2 className="mt-2 font-display text-4xl font-medium leading-none text-plum-900 sm:mt-4 sm:text-7xl">
                  Up to <em className="italic text-gold-600">25%</em> off
                </h2>
                <p className="mt-3 max-w-sm text-sm text-ink/65 sm:mt-5 sm:text-base">Special prices on select festive and everyday styles. Grab your favourites before they&apos;re gone.</p>
                <Link to="/shop?sort=discount" className="btn-plum mt-5 sm:mt-8 sm:!px-9 sm:!py-4">
                  Shop offers <ArrowRightIcon width={18} height={18} />
                </Link>
              </div>
              <div className="relative h-64 sm:h-80 md:h-full md:min-h-[30rem]">
                {(offers.data ?? []).slice(0, 2).map((p, i) => (
                  <Link
                    key={p.id}
                    to={`/product/${p.code}`}
                    className={`absolute w-[44%] overflow-hidden rounded-2xl shadow-2xl shadow-plum-900/25 ring-4 ring-white transition duration-500 hover:z-10 hover:scale-105 ${
                      i === 0 ? 'left-[10%] top-[8%] -rotate-3' : 'right-[10%] top-[22%] rotate-3'
                    }`}
                  >
                    <img src={p.images[0]} alt={p.name} className="aspect-[4/5] w-full object-cover object-top" />
                    <span className="absolute left-2 top-2 rounded-full bg-plum-900 px-2.5 py-1 text-[11px] font-medium text-gold-300">{p.discountPercent}% OFF</span>
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* INSTAGRAM */}
      {insta.length > 0 && (
        <section className="container-x pt-10 sm:pt-24">
          <Reveal>
            <SectionHeading eyebrow="Follow along" title={`On Instagram ${SITE.instagram.handle}`} linkTo={SITE.instagram.url} linkLabel="Follow us" />
            <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:grid-cols-6">
              {insta.map((p) => (
                <a key={p.id} href={SITE.instagram.url} target="_blank" rel="noopener noreferrer" aria-label="Open Instagram" className="group relative aspect-square overflow-hidden rounded-xl sm:rounded-2xl">
                  <img src={p.images[0]} alt="" loading="lazy" className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-110" />
                  <span className="absolute inset-0 flex items-center justify-center bg-plum-950/55 opacity-0 transition duration-300 group-hover:opacity-100">
                    <InstagramIcon width={28} height={28} className="text-white" />
                  </span>
                </a>
              ))}
            </div>
          </Reveal>
        </section>
      )}
    </>
  )
}
