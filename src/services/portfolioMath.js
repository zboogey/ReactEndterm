/**
 * Pure portfolio calculations (no React, no Firestore) — easy to unit-test
 * and reused by usePortfolioLogic and the dashboard.
 */
export const SECTOR_LIMIT = 0.4 // max share of one sector inside a goal

export const RISK_SCORE = { Low: 1, Medium: 2, High: 3 }
// the highest asset risk each goal tolerance accepts
export const TOLERANCE_MAX = { Conservative: 1, Balanced: 2, Aggressive: 3 }
export const TOLERANCE_LABEL = { Conservative: 'Консервативный', Balanced: 'Сбалансированный', Aggressive: 'Агрессивный' }
export const RISK_LABEL = { Low: 'Низкий', Medium: 'Средний', High: 'Высокий' }

const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0)

/** { key: summed value } — group allocations by any field or function */
export function breakdownBy(allocations, key) {
  const get = typeof key === 'function' ? key : (a) => a[key]
  const out = {}
  for (const a of allocations) {
    const k = get(a) ?? 'Другое'
    out[k] = (out[k] || 0) + a.totalValue
  }
  return out
}

/** { sector: value } for a list of allocations */
export const sectorBreakdown = (allocations) => breakdownBy(allocations, 'sector')

/** { name: value } → [{ name, value, share }] sorted largest first */
export function toShareRows(map) {
  const total = Object.values(map).reduce((s, v) => s + v, 0) || 1
  return Object.entries(map)
    .map(([name, value]) => ({ name, value, share: value / total }))
    .sort((a, b) => b.value - a.value)
}

/**
 * Checks what happens if `asset` worth `amount` is added to a goal.
 * Returns human-readable warnings (empty array = all good).
 */
export function checkAllocation({ goal, goalAllocations, asset, amount }) {
  const warnings = []
  if (RISK_SCORE[asset.riskLevel] > TOLERANCE_MAX[goal.riskTolerance]) {
    warnings.push({
      type: 'risk',
      text: `Риск актива «${RISK_LABEL[asset.riskLevel]}» выше профиля цели «${TOLERANCE_LABEL[goal.riskTolerance]}».`,
    })
  }
  const total = sum(goalAllocations, (a) => a.totalValue) + amount
  const sectorValue = sum(goalAllocations.filter((a) => a.sector === asset.sector), (a) => a.totalValue) + amount
  const share = total ? sectorValue / total : 0
  // a single first purchase is always 100% of one sector — only warn once there is something to compare with
  if (goalAllocations.length > 0 && share > SECTOR_LIMIT) {
    warnings.push({
      type: 'concentration',
      text: `Сектор ${asset.sector} займёт ${(share * 100).toFixed(0)}% цели (лимит ${SECTOR_LIMIT * 100}%).`,
    })
  }
  return warnings
}

/** Sectors that currently exceed the limit inside one goal. */
export function overweightSectors(goalAllocations) {
  const total = sum(goalAllocations, (a) => a.totalValue)
  const sectors = sectorBreakdown(goalAllocations)
  if (Object.keys(sectors).length < 2) return []
  return Object.entries(sectors)
    .filter(([, v]) => v / total > SECTOR_LIMIT + 1e-6)
    .map(([sector, v]) => ({ sector, share: v / total }))
}

/**
 * Auto-rebalance: shrink each overweight sector so that it ends up exactly at the
 * limit of the new total. Positions inside a sector are scaled proportionally.
 * Solves  s' = L * (T - s + s')  →  s' = L (T - s) / (1 - L)  for the largest sector,
 * repeating until no sector is above the limit.
 * @returns {{ allocation, shares }[]} plan — only allocations whose shares change
 */
export function buildRebalancePlan(goalAllocations) {
  let rows = goalAllocations.map((a) => ({ ...a }))
  for (let i = 0; i < 5; i++) {
    const over = overweightSectors(rows)
    if (!over.length) break
    const { sector } = over.sort((a, b) => b.share - a.share)[0]
    const total = sum(rows, (a) => a.totalValue)
    const s = sum(rows.filter((a) => a.sector === sector), (a) => a.totalValue)
    const target = (SECTOR_LIMIT * (total - s)) / (1 - SECTOR_LIMIT)
    const k = target / s
    rows = rows.map((a) => {
      if (a.sector !== sector) return a
      const shares = +(a.shares * k).toFixed(4)
      return { ...a, shares, totalValue: +(shares * a.purchasePrice).toFixed(2) }
    })
  }
  return rows
    .map((r, i) => ({ allocation: goalAllocations[i], shares: r.shares }))
    .filter((p) => p.shares !== p.allocation.shares)
}

/** Portfolio-wide KPIs for the dashboard. */
export function portfolioMetrics(goals, allocations) {
  const totalValue = sum(allocations, (a) => a.totalValue)
  const annualIncome = sum(allocations, (a) => (a.totalValue * a.dividendYield) / 100)
  const riskScore = totalValue ? sum(allocations, (a) => a.totalValue * RISK_SCORE[a.riskLevel]) / totalValue : 0
  const totalTarget = sum(goals, (g) => g.targetAmount)
  return {
    totalValue,
    annualIncome,
    yieldPct: totalValue ? (annualIncome / totalValue) * 100 : 0,
    riskScore,
    progressPct: totalTarget ? Math.min(100, (sum(goals, (g) => g.allocatedAmount || 0) / totalTarget) * 100) : 0,
  }
}

export const goalProgress = (goal) =>
  goal.targetAmount ? Math.min(100, ((goal.allocatedAmount || 0) / goal.targetAmount) * 100) : 0

/** Russian plural: plural(5, ['цель', 'цели', 'целей']) → 'целей' */
export function plural(n, [one, few, many]) {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}

/** Share 0–1 as a percent; tiny non-zero shares show as "<0.1%" instead of "0.0%". */
export const sharePct = (s) => (s > 0 && s < 0.001 ? '<0.1%' : `${(s * 100).toFixed(1)}%`)

export const money = (n, digits = 0) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n || 0)
