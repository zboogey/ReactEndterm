import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { login, logout, signup } from '../store/authSlice'

/** Auth state + actions, with toast feedback. */
export function useAuth() {
  const dispatch = useDispatch()
  const { user, initialized, status, error } = useSelector((s) => s.auth)

  const run = useCallback(
    async (thunk, arg, okText) => {
      const res = await dispatch(thunk(arg))
      if (res.meta.requestStatus === 'fulfilled') {
        toast.success(okText)
        return true
      }
      toast.error(res.payload)
      return false
    },
    [dispatch],
  )

  return {
    user,
    initialized,
    loading: status === 'loading',
    error,
    login: useCallback((data) => run(login, data, 'Вы вошли в аккаунт'), [run]),
    signup: useCallback((data) => run(signup, data, 'Аккаунт создан'), [run]),
    logout: useCallback(() => run(logout, undefined, 'Вы вышли из аккаунта'), [run]),
  }
}
