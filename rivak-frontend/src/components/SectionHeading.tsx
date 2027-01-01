import { Link } from 'react-router-dom'
import { ArrowRightIcon } from './Icons'

interface Props {
  eyebrow?: string
  title: string
  linkTo?: string
  linkLabel?: string
  align?: 'left' | 'center'
}

export default function SectionHeading({ eyebrow, title, linkTo, linkLabel = 'View all', align = 'left' }: Props) {
  const center = align === 'center'
  return (
    <div className={`mb-5 flex gap-4 sm:mb-10 ${center ? 'flex-col items-center text-center' : 'items-end justify-between'}`}>
      <div>
        {eyebrow && <p className="eyebrow mb-1.5 sm:mb-3">{eyebrow}</p>}
        <h2 className="text-2xl font-medium leading-tight text-plum-900 sm:text-5xl">{title}</h2>
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="group inline-flex shrink-0 items-center gap-2 border-b border-plum-900/30 pb-1 text-xs sm:text-sm font-medium text-plum-900 transition hover:border-gold-500 hover:text-gold-600"
        >
          {linkLabel}
          <ArrowRightIcon width={16} height={16} className="transition group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  )
}
