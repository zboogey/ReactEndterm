/* Small reusable UI primitives: loader, error, empty state, form field, badge, KPI, modal. */
import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

export function Spinner({ label = 'Загрузка…' }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid cards" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card skeleton" />
      ))}
    </div>
  )
}

export function ErrorState({ title = 'Не удалось загрузить данные', error, onRetry, children }) {
  return (
    <div className="state state-error" role="alert">
      <h3>{title}</h3>
      {error && <p>{error.message || String(error)}</p>}
      {children}
      {onRetry && (
        <button className="btn" onClick={onRetry}>
          Повторить
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, children }) {
  return (
    <div className="state">
      <h3>{title}</h3>
      {children}
    </div>
  )
}

/** Label + control + error message, wired for screen readers. */
export function Field({ label, error, hint, children, ...inputProps }) {
  const id = useId()
  const errId = `${id}-err`
  const control = children ?? <input id={id} aria-invalid={!!error} aria-describedby={error ? errId : undefined} {...inputProps} />
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={children ? undefined : id}>{label}</label>
      {control}
      {hint && !error && <small className="hint">{hint}</small>}
      {error && (
        <small className="error" id={errId}>
          {error}
        </small>
      )}
    </div>
  )
}

const RISK_TEXT = { Low: 'Низкий риск', Medium: 'Средний риск', High: 'Высокий риск' }
export function RiskBadge({ level }) {
  return <span className={`risk risk-${level.toLowerCase()}`}>{RISK_TEXT[level]}</span>
}

/** Signature element: a thin "filled share" bar (0–100). */
export function Fill({ value, muted = false, label }) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div
      className={`fill ${muted ? 'muted-fill' : ''}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ transform: `scaleX(${v / 100})` }} />
    </div>
  )
}

export function Kpi({ label, value, sub }) {
  return (
    <div className="kpi">
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{value}</strong>
      {sub && <span className="kpi-sub">{sub}</span>}
    </div>
  )
}

export const ProgressBar = ({ value }) => <Fill value={value} label="Прогресс цели" />

/** Native <dialog> modal: focus trap, Esc to close and backdrop for free. */
export function Modal({ open, title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="modal" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="modal-body">
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="btn-icon" onClick={onClose} aria-label="Закрыть">
            <X className="icon" size={18} />
          </button>
        </div>
        {open && children}
      </div>
    </dialog>
  )
}
