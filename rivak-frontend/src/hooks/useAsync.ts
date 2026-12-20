import { useEffect, useState } from 'react'

interface State<T> {
  data: T | undefined
  loading: boolean
  error: unknown
}

/** Runs an async loader whenever `deps` change; ignores stale results. */
export function useAsync<T>(loader: () => Promise<T>, deps: readonly unknown[]): State<T> {
  const [state, setState] = useState<State<T>>({ data: undefined, loading: true, error: undefined })

  useEffect(() => {
    let cancelled = false
    setState((s) => ({ ...s, loading: true }))
    loader().then(
      (data) => !cancelled && setState({ data, loading: false, error: undefined }),
      (error) => !cancelled && setState({ data: undefined, loading: false, error }),
    )
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return state
}
