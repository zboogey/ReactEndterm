import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDebounce } from './useDebounce'

export const PAGE_SIZES = [6, 12, 24]
const KEYS = ['q', 'assetType', 'sector', 'region', 'riskLevel', 'minYield', 'maxPrice', 'sort', 'order', 'page', 'limit']

/**
 * URL is the single source of truth for search/filters/sort/pagination,
 * so they survive refresh, back/forward and can be shared as links.
 * Only the search box has local state (it is debounced before reaching the URL).
 */
export function useAssetFilters() {
  const [params, setParams] = useSearchParams()

  const query = useMemo(() => {
    const q = {}
    for (const k of KEYS) {
      const v = params.get(k)
      if (v) q[k] = v
    }
    q.page = Number(q.page) || 1
    q.limit = PAGE_SIZES.includes(Number(q.limit)) ? Number(q.limit) : 12
    return q
  }, [params])

  const update = useCallback(
    (patch, { resetPage = true } = {}) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [k, v] of Object.entries(patch)) {
            if (v === '' || v === undefined || v === null) next.delete(k)
            else next.set(k, String(v))
          }
          if (resetPage && !('page' in patch)) next.delete('page')
          return next
        },
        { replace: false },
      )
    },
    [setParams],
  )

  // search box: local text → debounced → URL
  const [search, setSearch] = useState(query.q || '')
  const debounced = useDebounce(search.trim(), 400)
  useEffect(() => {
    if ((query.q || '') !== debounced) update({ q: debounced })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])
  // keep the box in sync when the URL changes from outside (back button, reset, dashboard link)
  useEffect(() => {
    setSearch((s) => (s.trim() === (query.q || '') ? s : query.q || ''))
  }, [query.q])

  const reset = useCallback(() => {
    setSearch('')
    setParams({})
  }, [setParams])

  const activeCount = ['assetType', 'sector', 'region', 'riskLevel', 'minYield', 'maxPrice', 'q'].filter((k) => query[k]).length

  return { query, update, search, setSearch, reset, activeCount }
}
