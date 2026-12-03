import AssetCard from '../components/AssetCard'
import FilterBar from '../components/FilterBar'
import Pagination from '../components/Pagination'
import { EmptyState, ErrorState, SkeletonGrid } from '../components/ui'
import { useAssetFilters } from '../hooks/useAssetFilters'
import { useAssetsQuery } from '../hooks/useAssetsQuery'

export default function AssetsList() {
  const filters = useAssetFilters()
  const { data, loading, error, reload } = useAssetsQuery(filters.query)

  return (
    <>
      <div className="page-head">
        <h1>Каталог активов</h1>
        {data && <p className="muted">Найдено: {data.total}</p>}
      </div>

      <FilterBar {...filters} />

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data ? (
        <SkeletonGrid count={filters.query.limit} />
      ) : data.total === 0 ? (
        <EmptyState title="Ничего не найдено">
          <p>Попробуйте ослабить фильтры.</p>
          <button className="btn" onClick={filters.reset}>
            Сбросить фильтры
          </button>
        </EmptyState>
      ) : (
        <div className={loading ? 'is-refreshing' : ''} aria-busy={loading}>
          <div className="grid cards">
            {data.data.map((a) => (
              <AssetCard key={a.id} asset={a} />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={(page) => {
              filters.update({ page }, { resetPage: false })
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        </div>
      )}
    </>
  )
}
