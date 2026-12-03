import { useCallback, useEffect, useRef, useState } from 'react'
import { assetsService, queryKey } from '../services/assetsService'

/**
 * Generic async loader with loading / error / data states.
 *  - AbortController cancels the previous request when the key changes
 *  - a request counter ignores any response that is not the latest (out-of-order safety)
 *  - the same key never triggers a second request (no duplicates for unchanged params)
 */
export function useAsync(loader, key) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const latest = useRef(0)
  const [reloadTick, setReloadTick] = useState(0)
  const loaderRef = useRef(loader)
  // always call the latest loader without making it an effect dependency (declared first, so it runs first)
  useEffect(() => {
    loaderRef.current = loader
  })

  useEffect(() => {
    const requestId = ++latest.current
    const controller = new AbortController()
    setState((s) => ({ ...s, loading: true, error: null }))

    loaderRef
      .current(controller.signal)
      .then((data) => {
        if (requestId === latest.current) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (error.name === 'AbortError' || requestId !== latest.current) return
        setState({ data: null, loading: false, error })
      })

    return () => controller.abort()
  }, [key, reloadTick])

  const reload = useCallback(() => {
    assetsService.clearCache()
    setReloadTick((t) => t + 1)
  }, [])

  return { ...state, reload }
}

/** Paginated, filtered asset list. `query` comes from URL search params. */
export function useAssetsQuery(query) {
  const key = queryKey(query)
  return useAsync((signal) => assetsService.list(query, { signal }), key)
}

/** Single asset by id (separate request from the list). */
export function useAsset(id) {
  return useAsync((signal) => assetsService.getById(id, { signal }), id)
}
