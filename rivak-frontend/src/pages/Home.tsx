import { Link } from 'react-router-dom'
import HeroSlider from '../components/HeroSlider'
import { ArrowRightIcon, ArrowUpRightIcon, InstagramIcon, WhatsAppIcon } from '../components/Icons'
import ProductCarousel, { CardSkeletons } from '../components/ProductCarousel'
import ProductCard from '../components/ProductCard'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { SITE } from '../config/site'
import { visible } from '../lib/store'
import { useAsync } from '../hooks/useAsync'
import { usePageTitle } from '../hooks/usePageTitle'
import { getFeatured, getNewArrivals, getOffers, getProductsByCodes } from '../lib/api'
import { generalMessage, waLink } from '../lib/whatsapp'

const HERO_CODES = ['RVK-G-0006', 'RVK-G-0002', 'RVK-B-0005', 'RVK-G-0004']

function Tile({ to, label, sub, img, className = '', pos = 'object-top' }: { to: string; label: string; sub: string; img: string; className?: string; pos?: string }) {
  return (
    <Link to={to} className={`group relative block overflow-hidden rounded-[1.75rem] bg-lav-200 ${className}`}>
      <img src={img} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${pos} transition duration-[1200ms] ease-out group-hover:scale-105`} />
      <div className="absolute inset-0 bg-gradient-to-t from-plum-950/80 via-plum-950/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 sm:p-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-gold-300">{sub}</p>
          <h3 className="mt-1 font-display text-5xl font-medium text-white sm:text-6xl">{label}</h3>
        </div>
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-plum-900 transition duration-300 group-hover:rotate-45 group-hover:bg-gold-400">
          <ArrowUpRightIcon width={22} height={22} />
        </span>
      </div>
    </Link>
  )
}

const MARQUEE = ['New arrivals', 'Festive edit', 'Ladies', 'Girls', 'Boys', 'Order on WhatsApp', 'Crafted for comfort']

export default function Home() {
  usePageTitle()
  const hero = useAsync(() => getProductsByCodes(HERO_CODES), [])
  const fresh = useAsync(() => getNewArrivals(8), [])
  const featured = useAsync(() => getFeatured(8), [])
  const offers = useAsync(() => getOffers(4), [])
  const all = visible()
  const insta = all.filter((_, i) => [0, 5, 11, 14, 22, 30].includes(i))

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-lav-100 via-ivory to-ivory">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-lav-300/40 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-0 h-[28rem] w-[28rem] rounded-full bg-gold-300/25 blur-3xl" />

        <div className="container-x relative grid items-center gap-16 pb-24 pt-10 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:pb-28 lg:pt-16">
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-plum-900/15 bg-white/70 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-plum-800 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" /> New season collection
            </span>
            <h1 className="mt-7 font-display text-[3.9rem] font-medium leading-[0.9] text-plum-900 sm:text-[6rem] xl:text-[8rem]">
              Dressed in
              <br />
              <em className="pr-2 font-medium italic text-gold-gradient">Elegance</em>
            </h1>
            <p className="mx-auto mt-7 max-w-md text-base leading-relaxed text-ink/65 sm:text-lg lg:mx-0">
              Graceful ethnic and everyday wear for ladies, girls and boys. Pick your favourite and order in a tap on WhatsApp.
            </p>
            <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link to="/shop" className="btn-plum !px-9 !py-4">
                Shop the collection <ArrowRightIcon width={18} height={18} />
              </Link>
              <a href={waLink(generalMessage())} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-8 !py-4">
                <WhatsAppIcon width={18} height={18} /> Chat with us
              </a>
            </div>
            <dl className="mx-auto mt-12 grid max-w-md grid-cols-3 gap-6 border-t hairline pt-8 text-left lg:mx-0">
              {[
                [`${all.length}`, 'Styles online'],
                ['3', 'Collections'],
                ['1 tap', 'WhatsApp ordering'],
              ].map(([a, b]) => (
                <div key={a}>
                  <dt className="font-display text-3xl font-medium text-plum-900">{a}</dt>
                  <dd className="mt-0.5 text-xs leading-snug text-ink/55">{b}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="pb-6">
            <HeroSlider items={hero.data ?? []} />
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden bg-plum-900 py-4 text-gold-300" aria-hidden>
        <div className="flex w-max gap-10" style={{ animation: 'marquee 38s linear infinite' }}>
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((t, i) => (
            <span key={i} className="flex items-center gap-10 whitespace-nowrap font-display text-2xl italic">
              {t} <span className="text-base not-italic text-gold-500">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* CATEGORIES */}
      <section className="container-x pt-24 sm:pt-32">
        <Reveal>
          <SectionHeading eyebrow="Browse" title="Shop by category" />
        </Reveal>
        <Reveal>
          <div className="grid gap-4 md:h-[46rem] md:grid-cols-12 md:grid-rows-2 md:gap-5">
            <Tile to="/shop/kids/girls" label="Girls" sub="Festive & everyday" img="/products/p04.jpg" className="h-96 md:col-span-5 md:row-span-2 md:h-auto" />
            <Tile to="/shop/ladies" label="Ladies" sub="Night suits & kurtas" img="/products/p31.jpg" pos="object-[50%_62%]" className="h-72 md:col-span-7 md:h-auto" />
            <Tile to="/shop/kids/boys" label="Boys" sub="Smart & playful" img="/products/p15.jpg" pos="object-[50%_10%]" className="h-72 md:col-span-7 md:h-auto" />
          </div>
        </Reveal>
      </section>

      {/* NEW ARRIVALS */}
      <section className="container-x pt-24 sm:pt-32">
        <Reveal>
          <SectionHeading eyebrow="Just landed" title="New arrivals" linkTo="/shop?sort=new" />
          <ProductCarousel items={fresh.data} />
        </Reveal>
      </section>

      {/* OFFER */}
      <section className="container-x pt-24 sm:pt-32">
        <Reveal>
          <div className="grid items-center overflow-hidden rounded-[2rem] bg-lav-100 md:grid-cols-2">
            <div className="p-8 sm:p-14 lg:p-20">
              <p className="eyebrow">Limited time</p>
              <h2 className="mt-4 font-display text-6xl font-medium leading-[0.95] text-plum-900 sm:text-8xl">
                Up to <em className="italic text-gold-600">25%</em> off
              </h2>
              <p className="mt-5 max-w-sm text-ink/65">Special prices on select festive and everyday styles. Grab your favourites before they&apos;re gone.</p>
              <Link to="/shop?sort=discount" className="btn-plum mt-8 !px-9 !py-4">
                Shop offers <ArrowRightIcon width={18} height={18} />
              </Link>
            </div>
            <div className="relative h-80 md:h-full md:min-h-[30rem]">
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

      {/* FEATURED */}
      <section className="container-x pt-24 sm:pt-32">
        <Reveal>
          <SectionHeading eyebrow="Handpicked" title="Featured styles" linkTo="/shop" />
        </Reveal>
        {featured.data ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {featured.data.slice(0, 8).map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 90}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        ) : (
          <CardSkeletons />
        )}
      </section>

      {/* HOW IT WORKS */}
      <section className="container-x pt-24 sm:pt-32">
        <Reveal>
          <SectionHeading eyebrow="Simple & personal" title="How ordering works" align="center" />
          <div className="grid divide-y hairline rounded-[2rem] border hairline bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
            {[
              ['01', 'Browse & choose', 'Explore the collection, save favourites with the heart, and pick your size.'],
              ['02', 'Tap WhatsApp', 'One tap sends us the product, code, price and size — no typing needed.'],
              ['03', 'Confirm & receive', 'We confirm availability, delivery and payment with you directly on chat.'],
            ].map(([n, t, d]) => (
              <div key={n} className="p-8 sm:p-12">
                <span className="font-display text-7xl font-medium italic text-gold-400/70">{n}</span>
                <h3 className="mt-4 text-3xl font-medium text-plum-900">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/60">{d}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* INSTAGRAM */}
      <section className="container-x pt-24 sm:pt-32">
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
    </>
  )
}
