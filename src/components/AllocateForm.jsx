import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { money } from '../services/portfolioMath'
import { usePortfolioLogic } from '../hooks/usePortfolioLogic'
import { Field } from './ui'

/** "Add to goal" — the custom business operation linking an Asset to a Goal. */
export default function AllocateForm({ asset }) {
  const { goals, loading, saving, previewAllocation, allocate } = usePortfolioLogic()
  const [goalId, setGoalId] = useState('')
  const [shares, setShares] = useState('1')
  const [error, setError] = useState('')

  const goal = goals.find((g) => g.id === goalId) || goals[0]
  const n = Number(shares)
  const validShares = n > 0 && n <= 100000
  const amount = validShares ? n * asset.price : 0

  // re-evaluated only when inputs change
  const warnings = useMemo(
    () => (goal && validShares ? previewAllocation(goal, asset, n) : []),
    [goal, validShares, n, asset, previewAllocation],
  )

  if (loading) return <p className="muted">Загружаем ваши цели…</p>
  if (!goals.length)
    return (
      <p>
        Сначала <Link to="/goals">создайте цель</Link>, чтобы распределять в неё активы.
      </p>
    )

  const submit = async (e) => {
    e.preventDefault()
    if (!validShares) return setError('Количество от 0.01 до 100 000')
    setError('')
    const ok = await allocate(goal, asset, n)
    if (ok) setShares('1')
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <Field label="Цель">
        <select value={goal.id} onChange={(e) => setGoalId(e.target.value)} aria-label="Цель">
          {goals.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title} — {g.progress.toFixed(0)}%
            </option>
          ))}
        </select>
      </Field>
      <Field
        label="Количество бумаг"
        type="number"
        min="0.01"
        step="0.01"
        value={shares}
        onChange={(e) => setShares(e.target.value)}
        error={error}
        hint={`Сумма: ${money(amount, 2)}`}
      />
      {warnings.length > 0 && (
        <div className="warning" role="alert">
          <strong>Перекос портфеля</strong>
          <ul>
            {warnings.map((w) => (
              <li key={w.type}>{w.text}</li>
            ))}
          </ul>
          <p>Покупку можно провести, а потом выровнять цель кнопкой «Ребалансировать» на странице целей.</p>
        </div>
      )}
      <button className="btn btn-primary" disabled={saving}>
        {saving ? 'Добавляем…' : warnings.length ? 'Всё равно добавить' : `Добавить в «${goal.title}»`}
      </button>
    </form>
  )
}
