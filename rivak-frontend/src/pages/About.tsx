import { Link } from 'react-router-dom'
import { ArrowRightIcon } from '../components/Icons'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import SectionHeading from '../components/SectionHeading'
import { SITE } from '../config/site'
import { usePageTitle } from '../hooks/usePageTitle'

export default function About() {
  usePageTitle('About Us')
  return (
    <>
      <PageHero eyebrow="Our story" title={<>Fashion with <em className="italic text-gold-600">feeling</em></>}>
        Where graceful design meets everyday comfort — for the women, girls and boys who make life colourful.
      </PageHero>

      <section className="container-x grid items-center gap-14 py-16 md:grid-cols-2 lg:gap-24 lg:py-24">
        <Reveal>
          <div className="relative mx-auto max-w-md">
            <div className="absolute -inset-4 rounded-t-full border border-gold-500/50" />
            <img src="/products/p06.jpg" alt="Styled outfit from the Rivak collection" className="relative aspect-[4/5.2] w-full rounded-t-full object-cover object-top shadow-2xl shadow-plum-900/20" />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <p className="eyebrow">Who we are</p>
          <h2 className="mt-3 text-5xl font-medium leading-[1.02] text-plum-900 sm:text-6xl">Dressed in elegance, made for real life</h2>
          <div className="mt-7 space-y-5 text-[17px] leading-relaxed text-ink/70">
            <p>
              {SITE.name} is a fashion destination for families who love to look good without giving up comfort. From
              shimmering festive sets for little princesses to relaxed night suits for ladies, every piece is picked with care.
            </p>
            <p>
              We believe great clothing should feel as good as it looks — soft fabrics, thoughtful detailing and fits that let
              everyone move, play and celebrate freely.
            </p>
            <p>
              Shopping with us stays personal. Found something you like? Message us on WhatsApp and we&apos;ll help with sizes,
              colours and availability, just like at the shop.
            </p>
          </div>
          <Link to="/shop" className="btn-plum mt-9 !px-9 !py-4">
            Explore the collection <ArrowRightIcon width={18} height={18} />
          </Link>
        </Reveal>
      </section>

      <section className="container-x pb-4">
        <Reveal>
          <SectionHeading eyebrow="What we offer" title="Three collections" align="center" />
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              { to: '/shop/ladies', t: 'Ladies', d: 'Comfortable night suits and elegant kurta sets.', img: '/products/p31.jpg' },
              { to: '/shop/kids/girls', t: 'Girls', d: 'Sharara sets, lehengas, frocks and co-ords — made for twirling.', img: '/products/p04.jpg' },
              { to: '/shop/kids/boys', t: 'Boys', d: 'Festive jacket sets, tees and cargos for young gentlemen.', img: '/products/p15.jpg' },
            ].map((c) => (
              <Link key={c.t} to={c.to} className="group block">
                <div className="aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-lav-100">
                  <img src={c.img} alt="" loading="lazy" className="h-full w-full object-cover object-top transition duration-[1200ms] group-hover:scale-105" />
                </div>
                <h3 className="mt-5 text-4xl font-medium text-plum-900">{c.t}</h3>
                <p className="mt-1 text-sm text-ink/60">{c.d}</p>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  )
}
