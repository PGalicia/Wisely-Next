import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { allocate, summarize } from './allocation'
import type { WishlistRepository } from './repository'
import type { Budget, Item, WishlistData } from './types'

type Status = 'loading' | 'error' | 'ready'

export function useWishlist(repo: WishlistRepository) {
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<WishlistData | null>(null)
  const [showSkeleton, setShowSkeleton] = useState(false)
  const loadId = useRef(0)

  const load = useCallback(() => {
    const id = ++loadId.current
    setStatus('loading')
    setError(null)
    // Only show skeletons if loading takes longer than ~150ms, to avoid a flash.
    setShowSkeleton(false)
    const timer = setTimeout(() => setShowSkeleton(true), 150)
    repo
      .load()
      .then(d => {
        if (id !== loadId.current) return
        setData(d)
        setStatus('ready')
      })
      .catch((e: unknown) => {
        if (id !== loadId.current) return
        setError(e instanceof Error ? e.message : 'Something went wrong.')
        setStatus('error')
      })
      .finally(() => clearTimeout(timer))
  }, [repo])

  useEffect(() => {
    load()
  }, [load])

  const commit = useCallback(
    (update: (d: WishlistData) => WishlistData) => {
      setData(prev => {
        if (!prev) return prev
        const next = update(prev)
        void repo.save(next)
        return next
      })
    },
    [repo],
  )

  const setBudget = useCallback((budget: Budget) => commit(d => ({ ...d, budget })), [commit])

  const addItem = useCallback(
    (fields: Omit<Item, 'id' | 'createdAt'>) => {
      const item: Item = { ...fields, id: crypto.randomUUID(), createdAt: Date.now() }
      commit(d => ({ ...d, items: [...d.items, item] }))
      return item
    },
    [commit],
  )

  const updateItem = useCallback(
    (id: string, fields: Omit<Item, 'id' | 'createdAt'>) =>
      commit(d => ({ ...d, items: d.items.map(i => (i.id === id ? { ...i, ...fields, link: fields.link, description: fields.description } : i)) })),
    [commit],
  )

  /** Removes an item and returns a function that puts it back. */
  const removeItem = useCallback(
    (id: string) => {
      let removed: Item | undefined
      commit(d => {
        removed = d.items.find(i => i.id === id)
        return { ...d, items: d.items.filter(i => i.id !== id) }
      })
      return () => {
        if (removed) {
          const item = removed
          commit(d => (d.items.some(i => i.id === item.id) ? d : { ...d, items: [...d.items, item] }))
        }
      }
    },
    [commit],
  )

  /** Replaces the whole list and budget (import); returns a function that restores the previous data. */
  const replaceAll = useCallback(
    (next: WishlistData) => {
      let before: WishlistData | null = null
      commit(d => { before = d; return next })
      return () => { const prev = before; if (prev) commit(() => prev) }
    },
    [commit],
  )

  const allocated = useMemo(() => (data ? allocate(data.items, data.budget.value) : []), [data])
  const summary = useMemo(() => summarize(allocated, data?.budget.value ?? 0), [allocated, data])

  return { status, error, showSkeleton, data, allocated, summary, reload: load, setBudget, addItem, updateItem, removeItem, replaceAll }
}
