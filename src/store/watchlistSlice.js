import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { watchlistService } from '../services/watchlistService'
import { logout } from './authSlice'

/** Load the right list for the current user (merging guest picks on login). */
export const loadWatchlist = createAsyncThunk('watchlist/load', async (_, { getState }) => {
  const user = getState().auth.user
  return user ? watchlistService.syncAfterLogin(user.uid) : watchlistService.loadGuest()
})

/** Optimistic toggle; persists to Firestore (user) or localStorage (guest). */
export const toggleWatch = createAsyncThunk('watchlist/toggle', async (assetId, { getState, rejectWithValue }) => {
  const { auth, watchlist } = getState()
  const ids = watchlist.ids // already toggled by the pending reducer
  try {
    if (auth.user) await watchlistService.save(auth.user.uid, ids)
    else watchlistService.saveGuest(ids)
    return { assetId, added: ids.includes(assetId) }
  } catch (e) {
    return rejectWithValue(e.message)
  }
})

const flip = (ids, id) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])

const watchlistSlice = createSlice({
  name: 'watchlist',
  initialState: { ids: watchlistService.loadGuest(), loaded: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(loadWatchlist.fulfilled, (s, a) => {
      s.ids = a.payload
      s.loaded = true
    })
      .addCase(toggleWatch.pending, (s, a) => {
        s.ids = flip(s.ids, a.meta.arg)
      })
      .addCase(toggleWatch.rejected, (s, a) => {
        s.ids = flip(s.ids, a.meta.arg) // roll back
      })
      .addCase(logout.fulfilled, (s) => {
        s.ids = watchlistService.loadGuest()
      })
  },
})

export default watchlistSlice.reducer
