import { useCallback, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import {
  addAllocation,
  createGoal,
  deleteGoal,
  rebalanceGoal,
  removeAllocation,
  updateGoal,
} from '../store/portfolioSlice'
import {
  buildRebalancePlan,
  checkAllocation,
  goalProgress,
  overweightSectors,
  portfolioMetrics,
  sectorBreakdown,
} from '../services/portfolioMath'

/**
 * Business-logic hook for goals and allocations:
 * CRUD with feedback, allocation risk checks, auto-rebalance, derived metrics.
 */
export function usePortfolioLogic() {
  const dispatch = useDispatch()
  const { goals, allocations, status, error, saving } = useSelector((s) => s.portfolio)

  const allocationsByGoal = useMemo(() => {
    const map = {}
    for (const a of allocations) (map[a.goalId] ||= []).push(a)
    return map
  }, [allocations])

  const metrics = useMemo(() => portfolioMetrics(goals, allocations), [goals, allocations])
  const sectors = useMemo(() => sectorBreakdown(allocations), [allocations])

  const goalsWithStats = useMemo(
    () =>
      goals.map((g) => {
        const list = allocationsByGoal[g.id] || []
        return { ...g, progress: goalProgress(g), allocations: list, overweight: overweightSectors(list) }
      }),
    [goals, allocationsByGoal],
  )

  /** dispatches a thunk and shows success/error toast; resolves to true on success */
  const run = useCallback(
    async (action, ok) => {
      const res = await dispatch(action)
      if (res.meta.requestStatus === 'fulfilled') {
        toast.success(ok)
        return res.payload
      }
      toast.error(res.payload || 'Что-то пошло не так')
      return null
    },
    [dispatch],
  )

  const saveGoal = useCallback(
    (data) => (data.id ? run(updateGoal(data), 'Цель обновлена') : run(createGoal(data), 'Цель создана')),
    [run],
  )
  const removeGoal = useCallback((goal) => run(deleteGoal(goal.id), `Цель «${goal.title}» удалена`), [run])

  const previewAllocation = useCallback(
    (goal, asset, shares) =>
      checkAllocation({ goal, goalAllocations: allocationsByGoal[goal.id] || [], asset, amount: shares * asset.price }),
    [allocationsByGoal],
  )

  const allocate = useCallback(
    (goal, asset, shares) => run(addAllocation({ goal, asset, shares }), `${asset.ticker} × ${shares} добавлен в «${goal.title}»`),
    [run],
  )

  const sell = useCallback((allocation) => run(removeAllocation(allocation), `Позиция ${allocation.ticker} закрыта`), [run])

  const rebalance = useCallback(
    (goal) => {
      const plan = buildRebalancePlan(allocationsByGoal[goal.id] || [])
      if (!plan.length) return toast('Портфель уже сбалансирован')
      return run(rebalanceGoal({ goalId: goal.id, plan }), `Ребалансировка: сектора ≤ 40% в «${goal.title}»`)
    },
    [allocationsByGoal, run],
  )

  return {
    goals: goalsWithStats,
    allocations,
    metrics,
    sectors,
    loading: status === 'loading' || status === 'idle',
    error,
    saving,
    saveGoal,
    removeGoal,
    previewAllocation,
    allocate,
    sell,
    rebalance,
  }
}
