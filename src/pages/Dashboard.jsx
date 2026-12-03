import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Plot } from '@lucasmarkes/hairline/react'
import { ErrorState, Fill, Kpi, Spinner } from '../components/ui'
import { usePortfolioLogic } from '../hooks/usePortfolioLogic'
import { assetsService } from '../services/assetsService'
import { money, plural, SECTOR_LIMIT, sharePct } from '../services/portfolioMath'

const POS = ['позиция', 'позиции', 'позиций']
const GOAL_IN = ['цели', 'целях', 'целях']
const GOAL_OF = ['цели', 'целей', 'целей']

// one accent per chart: "invested" is the thing that matters, the target is a neutral step
const ACCENT = '#1f5f4a'
const NEUTRAL = '#d9d4ca'
const AXIS = { fontSize: 12, fill: '#7b7266' }

function GoalsTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="card" style={{ padding: '8px 12px', fontSize: 13 }}>
      <strong style={{ fontWeight: 500 }}>{d.name}</strong>
      <div className="mono">
        {money(d.allocated)} из {money(d.target)} · {((d.allocated / d.target) * 100).toFixed(1)}%
      </div>
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { goals, allocations, metrics, sectors, loading, error } = usePortfolioLogic()
  const [catalog, setCatalog] = useState(null)
  const empty = !allocations.length

  // fallback: market-wide stats when the user hasn't invested yet
  useEffect(() => {
    if (!empty) return
    const c = new AbortController()
    assetsService.stats({ signal: c.signal }).then(setCatalog).catch(() => {})
    return () => c.abort()
  }, [empty])

  // sector breakdown as a ranked list with share-of-total bars
  const sectorRows = useMemo(() => {
    const src = empty ? catalog?.bySector || {} : sectors
    const total = Object.values(src).reduce((s, v) => s + v, 0) || 1
    return Object.entries(src)
      .map(([name, value]) => ({ name, value, share: value / total }))
      .sort((a, b) => b.value - a.value)
  }, [empty, catalog, sectors])

  const goalData = useMemo(
    () => goals.map((g) => ({ id: g.id, name: g.title, allocated: +g.allocatedAmount.toFixed(2), target: g.targetAmount })),
    [goals],
  )

  if (loading) return <Spinner label="Считаем портфель…" />
  if (error) return <ErrorState error={error} />

  const openGoal = (d) => navigate(`/goals?goal=${d.payload?.id ?? d.id}`)
  const openSector = (name) => navigate(`/assets?sector=${encodeURIComponent(name)}`)

  return (
    <>
      <div className="page-head">
        <h1>Дашборд</h1>
        <p className="muted">
          {empty ? 'Портфель пуст, ниже статистика всего каталога' : `${allocations.length} ${plural(allocations.length, POS)} в ${goals.length} ${plural(goals.length, GOAL_IN)}`}
        </p>
      </div>

      <section className="grid kpis" aria-label="Ключевые показатели">
        <Kpi label="Стоимость портфеля" value={money(metrics.totalValue)} sub={`${allocations.length} ${plural(allocations.length, POS)} по цене покупки`} />
        <Kpi
          label="Ожидаемый дивидендный доход"
          value={money(metrics.annualIncome)}
          sub={empty && catalog ? `в год · средняя доходность каталога ${catalog.avgYield.toFixed(2)}%` : `в год · ${metrics.yieldPct.toFixed(2)}% от стоимости`}
        />
        <Kpi label="Средневзвешенный риск" value={metrics.riskScore ? metrics.riskScore.toFixed(2) : '—'} sub="от 1 (низкий) до 3 (высокий)" />
        <Kpi label="Прогресс к целям" value={`${metrics.progressPct.toFixed(1)}%`} sub={`вложено из суммы ${goals.length} ${plural(goals.length, GOAL_OF)}`} />
      </section>

      <div className="dash">
        <section className="card chart-card">
          <h2>Прогресс по целям</h2>
          <p className="muted small">Вложено и целевая сумма. Клик по столбцу открывает цель</p>
          {goalData.length ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={goalData} margin={{ top: 8, right: 0, left: 0, bottom: 0 }} barGap={2} barCategoryGap="28%">
                <CartesianGrid vertical={false} stroke="rgba(31,27,22,0.08)" />
                <XAxis dataKey="name" tick={AXIS} interval={0} tickLine={false} axisLine={{ stroke: 'rgba(31,27,22,0.18)' }} />
                <YAxis
                  tickFormatter={(v) => `$${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                  tick={AXIS}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip content={<GoalsTooltip />} cursor={{ fill: 'rgba(31,27,22,0.04)' }} />
                <Bar dataKey="target" name="Цель" fill={NEUTRAL} radius={[4, 4, 0, 0]} maxBarSize={32} cursor="pointer" onClick={openGoal} isAnimationActive={false} />
                <Bar dataKey="allocated" name="Вложено" fill={ACCENT} radius={[4, 4, 0, 0]} maxBarSize={32} cursor="pointer" onClick={openGoal} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="chart-empty">
              <div className="mini-figure">
                <Plot label="Пустой график" intensity={0.4} />
              </div>
              <p className="muted">Целей пока нет</p>
              <button className="btn btn-primary" onClick={() => navigate('/goals')}>
                Создать цель
              </button>
            </div>
          )}
          {goalData.length > 0 && (
            <div className="preview-legend" style={{ marginTop: 12 }}>
              <span>
                <span className="swatch" style={{ background: ACCENT }} /> Вложено
              </span>
              <span>
                <span className="swatch" style={{ background: NEUTRAL }} /> Целевая сумма
              </span>
            </div>
          )}
        </section>

        <section className="card chart-card">
          <h2>{empty ? 'Каталог по секторам' : 'Доли секторов'}</h2>
          <p className="muted small">{empty ? 'Число активов в секторе' : 'Доля в стоимости портфеля'}. Клик открывает каталог</p>
          {sectorRows.length ? (
            <ul className="sector-list">
              {sectorRows.map((s, i) => (
                <li key={s.name}>
                  <button className="sector-row" onClick={() => openSector(s.name)}>
                    <span className="name">
                      {s.name}
                      {!empty && s.share > SECTOR_LIMIT && <span className="over">выше 40%</span>}
                    </span>
                    <span className="val">{empty ? s.value : sharePct(s.share)}</span>
                    <Fill value={s.share * 100} muted={i > 0} label={`${s.name}: доля`} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Spinner />
          )}
        </section>
      </div>
    </>
  )
}
