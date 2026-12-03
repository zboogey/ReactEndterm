import { configureStore } from '@reduxjs/toolkit'
import auth from './authSlice'
import portfolio from './portfolioSlice'
import watchlist from './watchlistSlice'

/**
 * Global state: only what several pages share — auth, the user's goals/allocations, watchlist.
 * Form inputs, modals, filters etc. stay in local component state (filters live in the URL).
 */
export const store = configureStore({
  reducer: { auth, portfolio, watchlist },
})
