import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useSelector } from 'react-redux'
import AllocateForm from '../components/AllocateForm'
import WatchButton from '../components/WatchButton'
import { ErrorState, RiskBadge, Spinner } from '../components/ui'
import { useAsset } from '../hooks/useAssetsQuery'
import { money } from '../services/portfolioMath'

export default function AssetDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useSelector((s) => s.auth.user)
  const { data: asset, loading, error, reload } = useAsset(id)

  if (error)
    return error.status === 404 ? (
      <ErrorState title="Актив не найден" error={error}>
        <Link className="btn" to="/assets">
          К каталогу
        </Link>
      </ErrorState>
    ) : (
      <ErrorState error={error} onRetry={reload} />
    )
  if (loading || !asset) return <Spinner label="Загружаем актив…" />

  const fields = [
    ['Тип', asset.assetType],
    ['Сектор', asset.sector],
    ['Регион', asset.region],
    ['Цена', money(asset.price, 2)],
    ['Дивидендная доходность', `${asset.dividendYield.toFixed(2)}%`],
    ['P/E', asset.peRatio ?? '—'],
    ['Капитализация / AUM', `${money(asset.marketCap, 1)}B`],
    ['Комиссия фонда', asset.expenseRatio ? `${asset.expenseRatio}%` : '—'],
    ['Изменение за год', `${asset.change1y > 0 ? '+' : ''}${asset.change1y}%`],
    ['Доход на $1 000 в год', money(asset.dividendYield * 10, 2)],
  ]

  return (
    <>
      <button className="btn btn-ghost back" onClick={() => navigate(-1)}>
        <ArrowLeft className="icon" size={16} />
        Назад
      </button>
      <div className="details">
        <section>
          <div className="details-head">
            <div>
              <h1>
                <span className="ticker-big">{asset.ticker}</span> <span className="muted">{asset.name}</span>
              </h1>
              <RiskBadge level={asset.riskLevel} />
            </div>
            <WatchButton asset={asset} />
          </div>
          <p className="lead">{asset.description}</p>
          <dl className="facts">
            {fields.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className={k === 'Изменение за год' ? (asset.change1y >= 0 ? 'pos' : 'neg') : ''}>{v}</dd>
              </div>
            ))}
          </dl>
          <p>
            <Link to={`/assets?sector=${encodeURIComponent(asset.sector)}`}>Другие активы сектора {asset.sector} →</Link>
          </p>
        </section>

        <aside className="card">
          <h2>Добавить в цель</h2>
          {user ? (
            <AllocateForm asset={asset} />
          ) : (
            <p>
              <Link to="/login" state={{ from: `/assets/${asset.id}` }}>
                Войдите
              </Link>
              , чтобы распределять активы по целям.
            </p>
          )}
        </aside>
      </div>
    </>
  )
}
