import { sharePct } from '../services/portfolioMath'
import { Fill, Spinner } from './ui'

/**
 * Ranked breakdown: name, share and a thin fill bar per row; the largest row carries the accent.
 * rows: [{ name, value, share }]; showCount shows raw values (catalog fallback) instead of %.
 */
export default function ShareList({ title, subtitle, rows, showCount = false, onSelect, flag }) {
  return (
    <section className="card chart-card">
      <h2>{title}</h2>
      <p className="muted small">{subtitle}</p>
      {rows ? (
        <ul className="sector-list">
          {rows.map((r, i) => (
            <li key={r.name}>
              <button className="sector-row" onClick={() => onSelect(r.name)}>
                <span className="name">
                  {r.name}
                  {flag?.(r) && <span className="over">{flag(r)}</span>}
                </span>
                <span className="val">{showCount ? r.value : sharePct(r.share)}</span>
                <Fill value={r.share * 100} muted={i > 0} label={`${r.name}: доля`} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <Spinner />
      )}
    </section>
  )
}
