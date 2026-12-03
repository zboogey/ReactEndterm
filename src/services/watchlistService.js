import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from './firebase'
import { storageService } from './storageService'

/**
 * Watchlist persistence.
 *  - guest:  localStorage (via storageService)
 *  - user:   Firestore watchlists/{uid} = { assetIds: string[], updatedAt }
 * On login the guest list is merged into the user's list and cleared locally.
 */
const GUEST_KEY = 'guest-watchlist'

export const watchlistService = {
  loadGuest: () => storageService.get(GUEST_KEY, []),
  saveGuest: (ids) => storageService.set(GUEST_KEY, ids),

  async load(uid) {
    const snap = await getDoc(doc(db, 'watchlists', uid))
    return snap.exists() ? snap.data().assetIds || [] : []
  },

  async save(uid, ids) {
    await setDoc(doc(db, 'watchlists', uid), { assetIds: ids, updatedAt: Date.now() })
  },

  /** Merge guest picks into the account once, after login. */
  async syncAfterLogin(uid) {
    const guest = this.loadGuest()
    const remote = await this.load(uid)
    if (!guest.length) return remote
    const merged = [...new Set([...remote, ...guest])]
    await this.save(uid, merged)
    storageService.remove(GUEST_KEY)
    return merged
  },
}
