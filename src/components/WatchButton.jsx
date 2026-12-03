import { useWatchlist } from '../hooks/useWatchlist'

export default function WatchButton({ asset, compact = false }) {
  const { has, toggle } = useWatchlist()
  const active = has(asset.id)
  const label = active ? 'Убрать из наблюдения' : 'Следить'
  return (
    <button
      className={`watch ${active ? 'active' : ''} ${compact ? 'compact' : 'btn'}`}
      aria-pressed={active}
      aria-label={compact ? `${label}: ${asset.ticker}` : undefined}
      title={label}
      onClick={() => toggle(asset)}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          d="M6 3h12v18l-6-4-6 4z"
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && <span>{label}</span>}
    </button>
  )
}
