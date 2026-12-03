import { memo } from 'react'
import { Link } from 'react-router-dom'
import { money } from '../services/portfolioMath'
import { RiskBadge } from './ui'
import WatchButton from './WatchButton'

function AssetCard({ asset }) {
  return (
    <article className="card asset-card">
      <div className="asset-card-top">
        <div>
          <Link to={`/assets/${asset.id}`} className="ticker stretched">
            {asset.ticker}
          </Link>
          <p className="asset-name">{asset.name}</p>
        </div>
        <WatchButton asset={asset} compact />
      </div>
      <p className="meta">
        {asset.assetType} · {asset.sector} · {asset.region}
      </p>
      <dl className="asset-stats">
        <div>
          <dt>Цена</dt>
          <dd>{money(asset.price, 2)}</dd>
        </div>
        <div>
          <dt>Дивиденды</dt>
          <dd>{asset.dividendYield.toFixed(2)}%</dd>
        </div>
        <div>
          <dt>Капитализация</dt>
          <dd>{money(asset.marketCap, 1)}B</dd>
        </div>
      </dl>
      <RiskBadge level={asset.riskLevel} />
    </article>
  )
}

export default memo(AssetCard)
