/**
 * Fake Assets API.
 *
 * The "database" is a static JSON file (public/data/assets.json, 116 records) that is
 * requested over the network on every call, so the service worker can cache it
 * (NetworkFirst). All querying happens here — the "server side" — never in components.
 *
 * @typedef {Object} Asset
 * @property {string} id
 * @property {string} ticker         e.g. "AAPL"
 * @property {string} name
 * @property {'Stock'|'ETF'|'Bond'|'REIT'} assetType
 * @property {string} sector         Tech | Finance | Healthcare | Energy | Consumer | Gov | Real Estate | Diversified | Commodities
 * @property {'US'|'EU'|'Asia'|'Global'} region
 * @property {number} price          USD
 * @property {number} dividendYield  % per year
 * @property {'Low'|'Medium'|'High'} riskLevel
 * @property {number|null} peRatio
 * @property {number} marketCap      billions USD
 * @property {number} expenseRatio   % per year (0 for single stocks)
 * @property {number} change1y       % over the last year
 * @property {string} description
 *
 * @typedef {Object} AssetQuery
 * @property {string} [q]            search by ticker or name
 * @property {string} [assetType]
 * @property {string} [sector]
 * @property {string} [region]
 * @property {string} [riskLevel]
 * @property {number} [minYield]
 * @property {number} [maxPrice]
 * @property {'price'|'dividendYield'|'marketCap'} [sort]
 * @property {'asc'|'desc'} [order]
 * @property {number} [page]         1-based
 * @property {number} [limit]        page size
 *
 * @typedef {Object} Page
 * @property {Asset[]} data
 * @property {number} total
 * @property {number} page
 * @property {number} limit
 * @property {number} totalPages
 */

const DATA_URL = '/data/assets.json'

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

const delay = (ms, signal) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(t)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })

// Random latency makes out-of-order responses actually happen, so stale-request
// protection in useAssetsQuery is exercised for real.
const latency = () => 250 + Math.random() * 450

async function loadTable(signal) {
  const res = await fetch(DATA_URL, { signal })
  if (!res.ok) throw new ApiError('Сервер активов недоступен', res.status)
  return res.json()
}

/** GET /assets?q=&assetType=&sector=&region=&riskLevel=&minYield=&maxPrice=&sort=&order=&page=&limit= */
export async function getAssets(query = {}, { signal } = {}) {
  const table = await loadTable(signal)
  await delay(latency(), signal)

  const { q, assetType, sector, region, riskLevel, minYield, maxPrice, sort, order = 'asc' } = query
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(48, Math.max(1, Number(query.limit) || 12))

  let rows = table
  if (q) {
    const needle = q.trim().toLowerCase()
    rows = rows.filter((a) => a.ticker.toLowerCase().includes(needle) || a.name.toLowerCase().includes(needle))
  }
  if (assetType) rows = rows.filter((a) => a.assetType === assetType)
  if (sector) rows = rows.filter((a) => a.sector === sector)
  if (region) rows = rows.filter((a) => a.region === region)
  if (riskLevel) rows = rows.filter((a) => a.riskLevel === riskLevel)
  if (minYield !== undefined && minYield !== '') rows = rows.filter((a) => a.dividendYield >= Number(minYield))
  if (maxPrice !== undefined && maxPrice !== '') rows = rows.filter((a) => a.price <= Number(maxPrice))
  if (sort) {
    const dir = order === 'desc' ? -1 : 1
    rows = [...rows].sort((a, b) => (a[sort] - b[sort]) * dir)
  }

  const total = rows.length
  return {
    data: rows.slice((page - 1) * limit, page * limit),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  }
}

/** GET /assets/:id */
export async function getAssetById(id, { signal } = {}) {
  const table = await loadTable(signal)
  await delay(latency(), signal)
  const asset = table.find((a) => a.id === String(id))
  if (!asset) throw new ApiError(`Актив с id "${id}" не найден`, 404)
  return asset
}

/** GET /assets?ids=1,2,3 — used by watchlist */
export async function getAssetsByIds(ids, { signal } = {}) {
  if (!ids.length) return []
  const table = await loadTable(signal)
  await delay(latency(), signal)
  const wanted = new Set(ids.map(String))
  return table.filter((a) => wanted.has(a.id))
}

/** GET /assets/stats — aggregated catalog stats (dashboard fallback) */
export async function getCatalogStats({ signal } = {}) {
  const table = await loadTable(signal)
  await delay(latency(), signal)
  const bySector = {}
  const byType = {}
  let yieldSum = 0
  for (const a of table) {
    bySector[a.sector] = (bySector[a.sector] || 0) + 1
    byType[a.assetType] = (byType[a.assetType] || 0) + 1
    yieldSum += a.dividendYield
  }
  return { count: table.length, avgYield: yieldSum / table.length, bySector, byType }
}

export const FILTER_OPTIONS = {
  assetType: ['Stock', 'ETF', 'Bond', 'REIT'],
  sector: ['Tech', 'Finance', 'Healthcare', 'Energy', 'Consumer', 'Gov', 'Real Estate', 'Diversified', 'Commodities'],
  region: ['US', 'EU', 'Asia', 'Global'],
  riskLevel: ['Low', 'Medium', 'High'],
}
