import type { AllocatedItem, Cents, Item } from './types'

/** Highest priority first; within a priority, the more expensive item first; then oldest first. */
export function compareItems(a: Item, b: Item) {
  return b.priority - a.priority || b.price - a.price || a.createdAt - b.createdAt
}

/** Walk the sorted list; each item takes min(price, money left). */
export function allocate(items: Item[], budget: Cents): AllocatedItem[] {
  let left = Math.max(0, budget)
  return [...items].sort(compareItems).map(item => {
    const saved = Math.min(item.price, left)
    left -= saved
    const funded = saved >= item.price
    let percent = item.price > 0 ? Math.round((saved / item.price) * 100) : 100
    if (!funded && percent === 100) percent = 99
    if (saved > 0 && percent === 0) percent = 1
    return { ...item, saved, percent, funded }
  })
}

export function summarize(allocated: AllocatedItem[], budget: Cents) {
  const allocatedTotal = allocated.reduce((s, i) => s + i.saved, 0)
  const wanted = allocated.reduce((s, i) => s + i.price, 0)
  return {
    allocatedTotal,
    leftOver: Math.max(0, budget - allocatedTotal),
    shortfall: Math.max(0, wanted - allocatedTotal),
    fundedCount: allocated.filter(i => i.funded).length,
    count: allocated.length,
  }
}
