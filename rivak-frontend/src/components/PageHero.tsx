import type { ReactNode } from 'react'

export default function PageHero({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-lav-100 to-ivory">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold-300/25 blur-3xl" />
      <div className="container-x relative py-9 text-center sm:py-24">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-medium leading-tight text-plum-900 sm:mt-4 sm:text-7xl">{title}</h1>
        {children && <p className="mx-auto mt-3 max-w-xl text-sm sm:mt-6 sm:text-lg text-ink/60">{children}</p>}
      </div>
    </section>
  )
}
