import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { authErrorMessage, authService } from '../services/authService'

const wrap = (fn) => async (arg, { rejectWithValue }) => {
  try {
    return await fn(arg)
  } catch (err) {
    return rejectWithValue(authErrorMessage(err))
  }
}

export const signup = createAsyncThunk('auth/signup', wrap(authService.signup))
export const login = createAsyncThunk('auth/login', wrap(authService.login))
export const logout = createAsyncThunk('auth/logout', wrap(authService.logout))

const authSlice = createSlice({
  name: 'auth',
  // initialized=false until Firebase restores (or not) the persisted session
  initialState: { user: null, initialized: false, status: 'idle', error: null },
  reducers: {
    authChanged(state, { payload }) {
      state.user = payload
      state.initialized = true
    },
    clearAuthError(state) {
      state.error = null
    },
  },
  extraReducers: (b) => {
    for (const thunk of [signup, login, logout]) {
      b.addCase(thunk.pending, (s) => {
        s.status = 'loading'
        s.error = null
      })
      b.addCase(thunk.rejected, (s, a) => {
        s.status = 'failed'
        s.error = a.payload
      })
      b.addCase(thunk.fulfilled, (s, a) => {
        s.status = 'idle'
        s.user = thunk === logout ? null : a.payload
      })
    }
  },
})

export const { authChanged, clearAuthError } = authSlice.actions
export default authSlice.reducer
