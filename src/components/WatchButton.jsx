import { Bookmark } from 'lucide-react'
import { useWatchlist } from '../hooks/useWatchlist'

export default function WatchButton({ asset, compact = false }) {
  const { has, toggle } = useWatchlist()
  const active = has(asset.id)
  const label = active ? 'В наблюдении' : 'Следить'
  return (
    <button
      className={`watch ${active ? 'active' : ''} ${compact ? 'compact' : 'btn'}`}
      aria-pressed={active}
      aria-label={compact ? `${active ? 'Убрать из наблюдения' : 'Следить'}: ${asset.ticker}` : undefined}
      title={label}
      onClick={() => toggle(asset)}
    >
      <Bookmark className="icon" size={16} fill={active ? 'currentColor' : 'none'} />
      {!compact && <span>{label}</span>}
    </button>
  )
}
