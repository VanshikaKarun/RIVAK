import { useEffect } from 'react'

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Rivak Enterprises` : 'Rivak Enterprises — Dressed in Elegance'
  }, [title])
}
