import {
  addDoc,
  collection,
  doc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase'

/**
 * Firestore data model (security rules in firestore.rules allow access only to own docs):
 *
 * goals/{goalId}
 *   userId: string, title: string, targetAmount: number, horizonYears: number,
 *   riskTolerance: 'Conservative'|'Balanced'|'Aggressive',
 *   allocatedAmount: number   // sum of allocations.totalValue, kept in sync atomically
 *   createdAt: number (ms)
 *
 * allocations/{allocationId}           // links Asset (fake API) ⇄ Goal (Firestore)
 *   userId, goalId, assetId, ticker, name, sector, riskLevel, dividendYield,
 *   shares: number, purchasePrice: number, totalValue: number, createdAt: number
 */
const goalsCol = collection(db, 'goals')
const allocCol = collection(db, 'allocations')

const withId = (d) => ({ id: d.id, ...d.data() })
const byNewest = (a, b) => (b.createdAt || 0) - (a.createdAt || 0)

export const goalsService = {
  async list(userId) {
    const snap = await getDocs(query(goalsCol, where('userId', '==', userId)))
    return snap.docs.map(withId).sort(byNewest)
  },

  async create(userId, data) {
    const goal = { ...data, userId, allocatedAmount: 0, createdAt: Date.now() }
    const ref = await addDoc(goalsCol, { ...goal, updatedAt: serverTimestamp() })
    return { id: ref.id, ...goal }
  },

  async update(goalId, data) {
    await updateDoc(doc(db, 'goals', goalId), { ...data, updatedAt: serverTimestamp() })
    return { id: goalId, ...data }
  },

  /** Deletes the goal together with all of its allocations in one batch. */
  async remove(userId, goalId) {
    const snap = await getDocs(query(allocCol, where('userId', '==', userId), where('goalId', '==', goalId)))
    const batch = writeBatch(db)
    snap.docs.forEach((d) => batch.delete(d.ref))
    batch.delete(doc(db, 'goals', goalId))
    await batch.commit()
    return snap.docs.map((d) => d.id)
  },
}

export const allocationsService = {
  async list(userId) {
    const snap = await getDocs(query(allocCol, where('userId', '==', userId)))
    return snap.docs.map(withId).sort(byNewest)
  },

  /** Buys `shares` of an asset into a goal and bumps goal.allocatedAmount atomically. */
  async create(userId, { goal, asset, shares }) {
    const totalValue = +(shares * asset.price).toFixed(2)
    const allocation = {
      userId,
      goalId: goal.id,
      assetId: asset.id,
      ticker: asset.ticker,
      name: asset.name,
      sector: asset.sector,
      riskLevel: asset.riskLevel,
      dividendYield: asset.dividendYield,
      shares,
      purchasePrice: asset.price,
      totalValue,
      createdAt: Date.now(),
    }
    const ref = doc(allocCol)
    const batch = writeBatch(db)
    batch.set(ref, allocation)
    batch.update(doc(db, 'goals', goal.id), { allocatedAmount: increment(totalValue) })
    await batch.commit()
    return { id: ref.id, ...allocation }
  },

  async remove(allocation) {
    const batch = writeBatch(db)
    batch.delete(doc(db, 'allocations', allocation.id))
    batch.update(doc(db, 'goals', allocation.goalId), { allocatedAmount: increment(-allocation.totalValue) })
    await batch.commit()
  },

  /**
   * Applies a rebalance plan: [{ allocation, shares }] — new share counts.
   * All allocation docs and the goal total change in one atomic batch.
   */
  async applyPlan(goalId, plan) {
    const batch = writeBatch(db)
    let delta = 0
    const updated = plan.map(({ allocation, shares }) => {
      const totalValue = +(shares * allocation.purchasePrice).toFixed(2)
      delta += totalValue - allocation.totalValue
      batch.update(doc(db, 'allocations', allocation.id), { shares, totalValue })
      return { ...allocation, shares, totalValue }
    })
    batch.update(doc(db, 'goals', goalId), { allocatedAmount: increment(+delta.toFixed(2)) })
    await batch.commit()
    return { updated, delta }
  },
}
