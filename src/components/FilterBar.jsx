import { useState } from 'react'
import { FILTER_OPTIONS } from '../services/assetsService'
import { PAGE_SIZES } from '../hooks/useAssetFilters'

const LABELS = {
  assetType: 'Тип',
  sector: 'Сектор',
  region: 'Регион',
  riskLevel: 'Риск',
}
const SORTS = [
  { value: '', label: 'Без сортировки' },
  { value: 'price:asc', label: 'Цена ↑' },
  { value: 'price:desc', label: 'Цена ↓' },
  { value: 'dividendYield:desc', label: 'Доходность ↓' },
  { value: 'dividendYield:asc', label: 'Доходность ↑' },
  { value: 'marketCap:desc', label: 'Капитализация ↓' },
  { value: 'marketCap:asc', label: 'Капитализация ↑' },
]

export default function FilterBar({ query, update, search, setSearch, reset, activeCount }) {
  const sortValue = query.sort ? `${query.sort}:${query.order || 'asc'}` : ''
  // mobile only: the panel below the search box is collapsed until the user opens it
  const [open, setOpen] = useState(false)
  const filterCount = activeCount - (query.q ? 1 : 0)

  return (
    <section className={`filters ${open ? 'open' : ''}`} aria-label="Фильтры">
      <button
        type="button"
        className="btn filters-toggle"
        aria-expanded={open}
        aria-controls="filters-panel"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Скрыть фильтры' : `Фильтры${filterCount ? ` (${filterCount})` : ''}`}
      </button>
      <div className="field filter-search">
        <label htmlFor="search">Поиск</label>
        <input
          id="search"
          type="search"
          placeholder="Тикер или название: AAPL, Vanguard…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div id="filters-panel" className="filters-panel">
      {Object.entries(FILTER_OPTIONS).map(([key, options]) => (
        <div className="field" key={key}>
          <label htmlFor={`f-${key}`}>{LABELS[key]}</label>
          <select id={`f-${key}`} value={query[key] || ''} onChange={(e) => update({ [key]: e.target.value })}>
            <option value="">Все</option>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      ))}

      <div className="field">
        <label htmlFor="f-yield">Доходность от, %</label>
        <input
          id="f-yield"
          type="number"
          min="0"
          max="10"
          step="0.5"
          inputMode="decimal"
          value={query.minYield || ''}
          onChange={(e) => update({ minYield: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="f-price">Цена до, $</label>
        <input
          id="f-price"
          type="number"
          min="0"
          step="10"
          inputMode="decimal"
          value={query.maxPrice || ''}
          onChange={(e) => update({ maxPrice: e.target.value })}
        />
      </div>

      <div className="field">
        <label htmlFor="f-sort">Сортировка</label>
        <select
          id="f-sort"
          value={sortValue}
          onChange={(e) => {
            const [sort = '', order = ''] = e.target.value.split(':')
            update({ sort, order })
          }}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="f-limit">На странице</label>
        <select id="f-limit" value={query.limit} onChange={(e) => update({ limit: e.target.value })}>
          {PAGE_SIZES.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </div>

      <button className="btn btn-ghost filter-reset" onClick={reset} disabled={!activeCount && !query.sort}>
        Сбросить{activeCount ? ` (${activeCount})` : ''}
      </button>
      </div>
    </section>
  )
}
