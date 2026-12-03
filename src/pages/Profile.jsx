import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useAsync } from '../hooks/useAssetsQuery'
import { usePortfolioLogic } from '../hooks/usePortfolioLogic'
import { useWatchlist } from '../hooks/useWatchlist'
import { assetsService } from '../services/assetsService'
import { money } from '../services/portfolioMath'
import AssetCard from '../components/AssetCard'
import { EmptyState, ErrorState, Kpi, Spinner } from '../components/ui'

const date = (ms) => new Date(ms).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })

export default function Profile() {
  const { user, logout } = useAuth()
  const { ids } = useWatchlist()
  const { goals, allocations, metrics } = usePortfolioLogic()
  // refetch the watched assets only when the id list changes
  const watched = useAsync((signal) => assetsService.getByIds(ids, { signal }), ids.join(','))
  const goalTitle = Object.fromEntries(goals.map((g) => [g.id, g.title]))

  return (
    <>
      <div className="page-head">
        <h1>Профиль</h1>
        <button className="btn btn-ghost" onClick={logout}>
          Выйти
        </button>
      </div>

      <section className="card profile-card">
        <div className="avatar" aria-hidden="true">
          {user.displayName[0].toUpperCase()}
        </div>
        <div>
          <h2>{user.displayName}</h2>
          <p className="muted">{user.email}</p>
          <p className="muted small">Аккаунт создан {new Date(user.createdAt).toLocaleDateString('ru-RU')}</p>
        </div>
      </section>

      <section className="grid kpis">
        <Kpi label="Целей" value={goals.length} />
        <Kpi label="Покупок" value={allocations.length} />
        <Kpi label="Вложено" value={money(metrics.totalValue)} />
        <Kpi label="В наблюдении" value={ids.length} />
      </section>

      <section>
        <h2>Список наблюдения</h2>
        {watched.error ? (
          <ErrorState error={watched.error} onRetry={watched.reload} />
        ) : watched.loading && !watched.data ? (
          <Spinner />
        ) : !ids.length ? (
          <EmptyState title="Список пуст">
            <p>
              Отмечайте активы закладкой в <Link to="/assets">каталоге</Link>.
            </p>
          </EmptyState>
        ) : (
          <div className="grid cards">
            {(watched.data || []).filter((a) => ids.includes(a.id)).map((a) => (
              <AssetCard key={a.id} asset={a} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2>История покупок</h2>
        {allocations.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Актив</th>
                  <th>Цель</th>
                  <th className="num">Кол-во</th>
                  <th className="num">Сумма</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((a) => (
                  <tr key={a.id}>
                    <td>{date(a.createdAt)}</td>
                    <td>
                      <Link to={`/assets/${a.assetId}`}>{a.ticker}</Link>
                    </td>
                    <td>
                      <Link to={`/goals?goal=${a.goalId}`}>{goalTitle[a.goalId] || '—'}</Link>
                    </td>
                    <td className="num">{a.shares}</td>
                    <td className="num">{money(a.totalValue, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">Покупок пока не было.</p>
        )}
      </section>
    </>
  )
}
