import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'

export default function NotFound({ what = 'page' }: { what?: string }) {
  usePageTitle('Not found')
  return (
    <div className="container-x py-28 text-center sm:py-36">
      <p className="font-display text-[8rem] font-medium italic leading-none text-gold-400/70 sm:text-[12rem]">404</p>
      <h1 className="-mt-4 text-5xl font-medium text-plum-900">We can&apos;t find that {what}</h1>
      <p className="mx-auto mt-4 max-w-md text-ink/60">It may have moved or is no longer available. Let&apos;s get you back to the collection.</p>
      <div className="mt-9 flex justify-center gap-3">
        <Link to="/" className="btn-plum">Go home</Link>
        <Link to="/shop" className="btn-ghost">Shop all</Link>
      </div>
    </div>
  )
}
