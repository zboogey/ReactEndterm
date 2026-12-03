import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import GoalForm from '../components/GoalForm'
import { EmptyState, ErrorState, Modal, ProgressBar, Spinner } from '../components/ui'
import { usePortfolioLogic } from '../hooks/usePortfolioLogic'
import { money, TOLERANCE_LABEL } from '../services/portfolioMath'

export default function Goals() {
  const { goals, loading, error, saving, saveGoal, removeGoal, sell, rebalance } = usePortfolioLogic()
  const [editing, setEditing] = useState(null) // null = closed, {} = new, goal = edit
  const [params] = useSearchParams()
  const focusId = params.get('goal') // set by dashboard bar chart

  useEffect(() => {
    if (focusId && !loading) document.getElementById(`goal-${focusId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [focusId, loading])

  if (loading) return <Spinner label="Загружаем цели…" />
  if (error) return <ErrorState error={error} />

  const submit = async (data) => {
    if (await saveGoal(data)) setEditing(null)
  }
  const confirmDelete = (g) => {
    if (window.confirm(`Удалить цель «${g.title}» и все ${g.allocations.length} позиций в ней?`)) removeGoal(g)
  }

  return (
    <>
      <div className="page-head">
        <h1>Финансовые цели</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})}>
          Новая цель
        </button>
      </div>

      {goals.length === 0 ? (
        <EmptyState title="Целей пока нет">
          <p>Создайте первую цель, затем добавляйте в неё активы со страницы актива.</p>
          <button className="btn btn-primary" onClick={() => setEditing({})}>
            Создать цель
          </button>
        </EmptyState>
      ) : (
        <div className="goal-list">
          {goals.map((g) => (
            <article key={g.id} id={`goal-${g.id}`} className={`card goal ${focusId === g.id ? 'focused' : ''}`}>
              <header className="goal-head">
                <div>
                  <h2>{g.title}</h2>
                  <p className="meta">
                    {TOLERANCE_LABEL[g.riskTolerance]} профиль · {g.horizonYears} лет
                  </p>
                </div>
                <div className="goal-actions">
                  <button className="btn btn-ghost" onClick={() => setEditing(g)}>
                    Изменить
                  </button>
                  <button className="btn btn-ghost danger" onClick={() => confirmDelete(g)} disabled={saving}>
                    Удалить
                  </button>
                </div>
              </header>

              <div className="goal-progress">
                <span>
                  <strong>{money(g.allocatedAmount)}</strong> из {money(g.targetAmount)}
                </span>
                <span>{g.progress.toFixed(1)}%</span>
              </div>
              <ProgressBar value={g.progress} />

              {g.overweight.length > 0 && (
                <div className="warning" role="alert">
                  <p>
                    Перекос:{' '}
                    {g.overweight.map((o) => `${o.sector} ${(o.share * 100).toFixed(0)}%`).join(', ')} при лимите 40% на сектор.
                  </p>
                  <button className="btn" onClick={() => rebalance(g)} disabled={saving}>
                    Ребалансировать
                  </button>
                </div>
              )}

              {g.allocations.length > 0 ? (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Актив</th>
                        <th>Сектор</th>
                        <th className="num">Кол-во</th>
                        <th className="num">Цена</th>
                        <th className="num">Стоимость</th>
                        <th>
                          <span className="sr-only">Действия</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.allocations.map((a) => (
                        <tr key={a.id}>
                          <td>
                            <Link to={`/assets/${a.assetId}`}>{a.ticker}</Link>
                          </td>
                          <td>{a.sector}</td>
                          <td className="num">{a.shares}</td>
                          <td className="num">{money(a.purchasePrice, 2)}</td>
                          <td className="num">{money(a.totalValue, 2)}</td>
                          <td className="num">
                            <button className="btn-link danger" onClick={() => sell(a)} disabled={saving}>
                              Продать
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="muted">
                  Позиций нет. <Link to="/assets">Выберите актив</Link> и нажмите «Добавить в цель».
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      <Modal open={editing !== null} title={editing?.id ? 'Изменить цель' : 'Новая цель'} onClose={() => setEditing(null)}>
        <GoalForm initial={editing?.id ? editing : null} saving={saving} onSubmit={submit} onCancel={() => setEditing(null)} />
      </Modal>
    </>
  )
}
