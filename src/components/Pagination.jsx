import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  )
  return (
    <nav className="pagination" aria-label="Страницы">
      <button className="btn btn-ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="icon" size={16} />
        Назад
      </button>
      {pages.map((p, i) => (
        <span key={p} className="page-group">
          {i > 0 && p - pages[i - 1] > 1 && <span className="ellipsis">…</span>}
          <button className={`page ${p === page ? 'current' : ''}`} aria-current={p === page ? 'page' : undefined} onClick={() => onChange(p)}>
            {p}
          </button>
        </span>
      ))}
      <button className="btn btn-ghost" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Вперёд
        <ChevronRight className="icon" size={16} />
      </button>
    </nav>
  )
}
