import type { ReactNode } from 'react'

export default function PageHero({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-lav-100 to-ivory">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold-300/25 blur-3xl" />
      <div className="container-x relative py-16 text-center sm:py-24">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 text-6xl font-medium leading-[0.95] text-plum-900 sm:text-8xl">{title}</h1>
        {children && <p className="mx-auto mt-6 max-w-xl text-lg text-ink/60">{children}</p>}
      </div>
    </section>
  )
}
