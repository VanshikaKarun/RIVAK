import { useState, type FormEvent } from 'react'
import { ClockIcon, InstagramIcon, MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from '../components/Icons'
import PageHero from '../components/PageHero'
import { SITE } from '../config/site'
import { usePageTitle } from '../hooks/usePageTitle'
import { waLink } from '../lib/whatsapp'

const input =
  'mt-2 w-full rounded-xl border border-plum-900/15 bg-white px-4 py-3.5 outline-none transition focus:border-plum-900 focus:ring-4 focus:ring-plum-900/5'

export default function Contact() {
  usePageTitle('Contact Us')
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')

  function send(e: FormEvent) {
    e.preventDefault()
    const text = `Hi ${SITE.brand}! My name is ${name.trim() || '(not shared)'}.\n\n${msg.trim()}`
    window.open(waLink(text), '_blank', 'noopener,noreferrer')
  }

  const cards = [
    { icon: WhatsAppIcon, t: 'WhatsApp', body: SITE.phoneDisplay, href: waLink(`Hi ${SITE.brand}!`), ext: true },
    { icon: PhoneIcon, t: 'Call', body: SITE.phoneDisplay, href: `tel:${SITE.phoneTel}` },
    { icon: MailIcon, t: 'Email', body: SITE.email, href: `mailto:${SITE.email}` },
    { icon: InstagramIcon, t: 'Instagram', body: SITE.instagram.handle, href: SITE.instagram.url, ext: true },
  ]

  return (
    <>
      <PageHero eyebrow="We'd love to hear from you" title={<>Get in <em className="italic text-gold-600">touch</em></>}>
        Questions about a style, size or availability? Message us — we reply fastest on WhatsApp.
      </PageHero>

      <div className="container-x py-8 sm:py-14">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {cards.map(({ icon: Icon, t, body, href, ext }) => (
            <a
              key={t}
              href={href}
              {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="group rounded-3xl border hairline bg-white p-4 sm:p-7 transition hover:-translate-y-1 hover:border-gold-500/60 hover:shadow-xl hover:shadow-plum-900/10"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lav-100 text-plum-900 transition group-hover:bg-plum-900 group-hover:text-gold-300">
                <Icon width={22} height={22} />
              </span>
              <p className="mt-3 text-[11px] sm:mt-6 font-medium uppercase tracking-[0.22em] text-gold-600">{t}</p>
              <p className="mt-1 break-all text-sm font-medium sm:text-base text-plum-900">{body}</p>
            </a>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <form onSubmit={send} className="rounded-[2rem] border hairline bg-white p-7 sm:p-10">
            <h2 className="text-2xl font-medium text-plum-900 sm:text-4xl">Send a message</h2>
            <p className="mt-2 text-sm text-ink/55">It opens in WhatsApp, ready to send.</p>
            <label className="mt-8 block text-sm font-medium" htmlFor="name">Your name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder="e.g. Priya" />
            <label className="mt-5 block text-sm font-medium" htmlFor="msg">Message</label>
            <textarea id="msg" required rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} className={input} placeholder="Tell us what you're looking for…" />
            <button type="submit" className="btn-wa mt-7 w-full !py-4 text-base">
              <WhatsAppIcon width={20} height={20} /> Send on WhatsApp
            </button>
          </form>

          <div className="space-y-6">
            <div className="rounded-[2rem] bg-plum-900 p-7 text-white sm:p-10">
              <h2 className="flex items-center gap-3 text-2xl sm:text-4xl font-medium"><MapPinIcon width={26} height={26} className="text-gold-400" /> Visit the shop</h2>
              <address className="mt-4 not-italic leading-relaxed text-white/75">{SITE.address.map((l) => <span key={l} className="block">{l}</span>)}</address>
              <h3 className="mt-8 flex items-center gap-3 text-xl sm:text-3xl font-medium"><ClockIcon width={22} height={22} className="text-gold-400" /> Opening hours</h3>
              <ul className="mt-4 space-y-2 text-white/75">
                {SITE.hours.map((h) => (
                  <li key={h.days} className="flex justify-between gap-4 border-b border-white/10 pb-2"><span>{h.days}</span><span className="text-gold-300">{h.time}</span></li>
                ))}
              </ul>
            </div>
            <div className="flex aspect-[16/8] items-center justify-center rounded-[2rem] bg-lav-100 text-center text-sm text-ink/45">
              <div>
                <MapPinIcon width={30} height={30} className="mx-auto mb-2 text-plum-700" />
                Map appears here once the shop address is added.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
