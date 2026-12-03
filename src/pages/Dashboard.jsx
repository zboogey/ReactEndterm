import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Plot } from '@lucasmarkes/hairline/react'
import { ErrorState, Kpi, Spinner } from '../components/ui'
import { usePortfolioLogic } from '../hooks/usePortfolioLogic'
import { assetsService } from '../services/assetsService'
import { money } from '../services/portfolioMath'

// colour follows the sector (entity), never its rank — validated categorical palette (dataviz skill)
const SECTOR_COLOR = {
  Tech: '#257de0',
  Finance: '#f47230',
  Healthcare: '#00b894',
  Energy: '#f2a600',
  Consumer: '#ee7fac',
  Gov: '#008a17',
  'Real Estate': '#6a4ce2',
  Diversified: '#ec4647',
  Commodities: '#8a8a8a',
}

const usd = (v) => money(v)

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

  const sectorData = useMemo(() => {
    const src = empty ? catalog?.bySector || {} : sectors
    return Object.entries(src)
      .map(([name, value]) => ({ name, value: +value.toFixed(2) }))
      .sort((a, b) => b.value - a.value)
  }, [empty, catalog, sectors])

  const goalData = useMemo(
    () => goals.map((g) => ({ id: g.id, name: g.title, allocated: +g.allocatedAmount.toFixed(2), target: g.targetAmount })),
    [goals],
  )

  if (loading) return <Spinner label="Считаем портфель…" />
  if (error) return <ErrorState error={error} />

  return (
    <>
      <div className="page-head">
        <h1>Дашборд</h1>
        <p className="muted">{empty ? 'Портфель пуст — ниже статистика всего каталога.' : `${allocations.length} позиций в ${goals.length} целях`}</p>
      </div>

      <section className="grid kpis" aria-label="Ключевые показатели">
        <Kpi label="Стоимость портфеля" value={money(metrics.totalValue)} sub={`${allocations.length} позиций`} />
        <Kpi
          label="Ожидаемый дивидендный доход"
          value={`${money(metrics.annualIncome)}/год`}
          sub={empty && catalog ? `Средняя доходность каталога ${catalog.avgYield.toFixed(2)}%` : `${metrics.yieldPct.toFixed(2)}% годовых`}
        />
        <Kpi
          label="Средневзвешенный риск"
          value={metrics.riskScore ? metrics.riskScore.toFixed(2) : '—'}
          sub="1 — низкий, 3 — высокий"
        />
        <Kpi label="Прогресс к целям" value={`${metrics.progressPct.toFixed(1)}%`} sub={`${goals.length} целей`} />
      </section>

      <div className="grid two charts">
        <section className="card chart-card">
          <h2>{empty ? 'Каталог по секторам (кол-во активов)' : 'Распределение по секторам'}</h2>
          <p className="muted small">Клик по сектору открывает каталог с этим фильтром.</p>
          {sectorData.length ? (
            <div className="donut-row">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={sectorData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="58%"
                    outerRadius="90%"
                    paddingAngle={1}
                    stroke="var(--surface)"
                    strokeWidth={2}
                    cursor="pointer"
                    onClick={(d) => navigate(`/assets?sector=${encodeURIComponent(d.payload?.name ?? d.name)}`)}
                    isAnimationActive={false}
                  >
                    {sectorData.map((d) => (
                      <Cell key={d.name} fill={SECTOR_COLOR[d.name]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => (empty ? `${v} активов` : usd(v))} />
                </PieChart>
              </ResponsiveContainer>
              {/* legend doubles as an accessible table of the values */}
              <ul className="legend">
                {sectorData.map((d) => (
                  <li key={d.name}>
                    <button className="btn-link" onClick={() => navigate(`/assets?sector=${encodeURIComponent(d.name)}`)}>
                      <span className="swatch" style={{ background: SECTOR_COLOR[d.name] }} />
                      {d.name}
                    </button>
                    <span className="num">{empty ? d.value : usd(d.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <Spinner />
          )}
        </section>

        <section className="card chart-card">
          <h2>Прогресс по целям</h2>
          <p className="muted small">Клик по столбцу открывает цель.</p>
          {goalData.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={goalData} margin={{ left: 8, right: 8 }} barGap={2}>
                <CartesianGrid vertical={false} stroke="#e7e7e7" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} tickLine={false} axisLine={{ stroke: '#c2c2c2' }} />
                <YAxis tickFormatter={(v) => `$${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={48} />
                <Tooltip formatter={(v) => usd(v)} cursor={{ fill: 'rgba(0,0,0,.04)' }} />
                <Legend iconType="square" wrapperStyle={{ fontSize: 13 }} />
                <Bar
                  dataKey="allocated"
                  name="Вложено"
                  fill="#257de0"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                  cursor="pointer"
                  onClick={(d) => navigate(`/goals?goal=${d.payload?.id ?? d.id}`)}
                />
                <Bar
                  dataKey="target"
                  name="Цель"
                  fill="#c9ccd1"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                  cursor="pointer"
                  onClick={(d) => navigate(`/goals?goal=${d.payload?.id ?? d.id}`)}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="chart-empty">
              <div className="mini-figure">
                <Plot label="Пустой график" intensity={0.4} />
              </div>
              <p>
                Целей пока нет. <button className="btn-link" onClick={() => navigate('/goals')}>Создать цель →</button>
              </p>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
