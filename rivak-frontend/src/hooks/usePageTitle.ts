import { useEffect } from 'react'

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Rivak Enterprises` : 'Rivak Enterprises — Women and Kids Clothing'
  }, [title])
}
