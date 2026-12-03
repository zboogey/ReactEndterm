import { useCallback, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { toggleWatch } from '../store/watchlistSlice'

/** Watchlist for guests (local) and users (Firestore) behind one API. */
export function useWatchlist() {
  const dispatch = useDispatch()
  const ids = useSelector((s) => s.watchlist.ids)
  const isGuest = useSelector((s) => !s.auth.user)
  const set = useMemo(() => new Set(ids), [ids])

  const toggle = useCallback(
    async (asset) => {
      const res = await dispatch(toggleWatch(asset.id))
      if (res.meta.requestStatus === 'rejected') return toast.error('Не удалось сохранить список')
      toast.success(res.payload.added ? `${asset.ticker} в списке наблюдения` : `${asset.ticker} убран из списка`)
    },
    [dispatch],
  )

  return { ids, isGuest, has: useCallback((id) => set.has(id), [set]), toggle }
}
