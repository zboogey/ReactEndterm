import { Fill } from './ui'
import { money } from '../services/portfolioMath'

/**
 * Static product preview for the landing page: what a goal looks like inside the app.
 * Illustrative data only (labelled "Пример"), built from real catalog tickers.
 */
const goal = { title: 'Квартира в Алматы', target: 60000, horizon: 7, profile: 'Сбалансированный' }
const rows = [
  { t: 'VOO', n: 'Vanguard S&P 500 ETF', v: 9120 },
  { t: 'MEUKAM', n: 'Kazakhstan MEUKAM 5Y', v: 6400 },
  { t: 'KSPI', n: 'Kaspi.kz', v: 4860 },
  { t: 'O', n: 'Realty Income', v: 3100 },
]
const sectors = [
  { name: 'Diversified', v: 9120 },
  { name: 'Gov', v: 6400 },
  { name: 'Finance', v: 4860 },
  { name: 'Real Estate', v: 3100 },
]
const total = rows.reduce((s, r) => s + r.v, 0)
const pct = (total / goal.target) * 100

export default function GoalPreview() {
  return (
    <figure className="preview" aria-label="Пример карточки цели">
      <div className="preview-head">
        <div>
          <h2>{goal.title}</h2>
          <p className="meta">
            {goal.profile} профиль · {goal.horizon} лет
          </p>
        </div>
        <span className="preview-tag">Пример</span>
      </div>

      <div className="preview-sum">
        <strong>{money(total)}</strong>
        <span>из {money(goal.target)}</span>
      </div>
      <Fill value={pct} label="Прогресс цели" />
      <div className="preview-pct">
        <span className="mono">{pct.toFixed(1)}%</span>
        <span>осталось {money(goal.target - total)}</span>
      </div>

      <ul className="preview-rows">
        {rows.map((r) => (
          <li key={r.t}>
            <span className="t">{r.t}</span>
            <span className="n">{r.n}</span>
            <span className="v">{money(r.v)}</span>
          </li>
        ))}
      </ul>

      <div className="preview-sectors" aria-hidden="true">
        {sectors.map((s) => (
          <span key={s.name} style={{ flex: s.v }} />
        ))}
      </div>
      <div className="preview-legend">
        {sectors.map((s) => (
          <span key={s.name}>
            {s.name} <b>{Math.round((s.v / total) * 100)}%</b>
          </span>
        ))}
      </div>
    </figure>
  )
}
