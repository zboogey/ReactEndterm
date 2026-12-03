import * as api from '../api/fakeApi'

/**
 * Assets service: thin layer over the API with a short-lived in-memory cache,
 * so returning to a list/details page doesn't re-hit the network for the same query.
 * The service worker adds a second, persistent cache layer (NetworkFirst) for offline use.
 */
const TTL = 60_000
const cache = new Map()

const cached = async (key, loader) => {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.value
  const value = await loader()
  cache.set(key, { value, at: Date.now() })
  return value
}

/** Builds a stable key from the query: removes empty params and sorts keys. */
export const queryKey = (query) =>
  JSON.stringify(
    Object.keys(query)
      .sort()
      .filter((k) => query[k] !== '' && query[k] !== undefined && query[k] !== null)
      .map((k) => [k, String(query[k])]),
  )

export const assetsService = {
  list: (query, opts) => cached(`list:${queryKey(query)}`, () => api.getAssets(query, opts)),
  getById: (id, opts) => cached(`one:${id}`, () => api.getAssetById(id, opts)),
  getByIds: (ids, opts) => api.getAssetsByIds(ids, opts),
  stats: (opts) => cached('stats', () => api.getCatalogStats(opts)),
  clearCache: () => cache.clear(),
}

export { FILTER_OPTIONS, ApiError } from '../api/fakeApi'
