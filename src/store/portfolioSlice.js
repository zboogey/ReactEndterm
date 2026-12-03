import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { allocationsService, goalsService } from '../services/goalsService'
import { logout } from './authSlice'

const uid = (getState) => getState().auth.user?.uid

const safe = (fn) => async (arg, api) => {
  try {
    return await fn(arg, api)
  } catch (err) {
    return api.rejectWithValue(err.message || 'Ошибка сохранения')
  }
}

export const fetchPortfolio = createAsyncThunk(
  'portfolio/fetch',
  safe(async (_, { getState }) => {
    const id = uid(getState)
    const [goals, allocations] = await Promise.all([goalsService.list(id), allocationsService.list(id)])
    return { goals, allocations }
  }),
)
export const createGoal = createAsyncThunk('portfolio/createGoal', safe((data, { getState }) => goalsService.create(uid(getState), data)))
export const updateGoal = createAsyncThunk('portfolio/updateGoal', safe(({ id, ...data }) => goalsService.update(id, data)))
export const deleteGoal = createAsyncThunk(
  'portfolio/deleteGoal',
  safe(async (goalId, { getState }) => {
    await goalsService.remove(uid(getState), goalId)
    return goalId
  }),
)
export const addAllocation = createAsyncThunk(
  'portfolio/addAllocation',
  safe((payload, { getState }) => allocationsService.create(uid(getState), payload)),
)
export const removeAllocation = createAsyncThunk(
  'portfolio/removeAllocation',
  safe(async (allocation) => {
    await allocationsService.remove(allocation)
    return allocation
  }),
)
export const rebalanceGoal = createAsyncThunk(
  'portfolio/rebalance',
  safe(async ({ goalId, plan }) => ({ goalId, ...(await allocationsService.applyPlan(goalId, plan)) })),
)

const initialState = { goals: [], allocations: [], status: 'idle', error: null, saving: false, loadedFor: null }

const findGoal = (s, id) => s.goals.find((g) => g.id === id)

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchPortfolio.pending, (s) => {
      s.status = 'loading'
      s.error = null
    })
      .addCase(fetchPortfolio.fulfilled, (s, { payload, meta }) => {
        s.status = 'succeeded'
        s.goals = payload.goals
        s.allocations = payload.allocations
        s.loadedFor = meta.arg
      })
      .addCase(fetchPortfolio.rejected, (s, a) => {
        s.status = 'failed'
        s.error = a.payload
      })
      .addCase(createGoal.fulfilled, (s, { payload }) => {
        s.goals.unshift(payload)
      })
      .addCase(updateGoal.fulfilled, (s, { payload }) => {
        Object.assign(findGoal(s, payload.id), payload)
      })
      .addCase(deleteGoal.fulfilled, (s, { payload }) => {
        s.goals = s.goals.filter((g) => g.id !== payload)
        s.allocations = s.allocations.filter((a) => a.goalId !== payload)
      })
      .addCase(addAllocation.fulfilled, (s, { payload }) => {
        s.allocations.unshift(payload)
        findGoal(s, payload.goalId).allocatedAmount += payload.totalValue
      })
      .addCase(removeAllocation.fulfilled, (s, { payload }) => {
        s.allocations = s.allocations.filter((a) => a.id !== payload.id)
        const g = findGoal(s, payload.goalId)
        if (g) g.allocatedAmount = Math.max(0, g.allocatedAmount - payload.totalValue)
      })
      .addCase(rebalanceGoal.fulfilled, (s, { payload }) => {
        const byId = Object.fromEntries(payload.updated.map((a) => [a.id, a]))
        s.allocations = s.allocations.map((a) => byId[a.id] || a)
        findGoal(s, payload.goalId).allocatedAmount += payload.delta
      })
      .addCase(logout.fulfilled, () => initialState)
      // generic "saving" flag for every mutation
      .addMatcher(
        (a) => a.type.startsWith('portfolio/') && !a.type.startsWith('portfolio/fetch'),
        (s, a) => {
          s.saving = a.type.endsWith('/pending')
        },
      )
  },
})

export default portfolioSlice.reducer
