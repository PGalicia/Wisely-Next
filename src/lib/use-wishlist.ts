import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { allocate, summarize } from './allocation'
import { authProblem, type AuthProblem, type WishlistRepository } from './repository'
import { createSaveQueue, type SaveState } from './save-queue'
import type { Budget, Item, WishlistData } from './types'

type Status = 'loading' | 'error' | 'ready'

export function useWishlist(repo: WishlistRepository) {
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<string | null>(null)
  const [errorProblem, setErrorProblem] = useState<AuthProblem | null>(null)
  const [data, setData] = useState<WishlistData | null>(null)
  const [showSkeleton, setShowSkeleton] = useState(false)
  const [saveState, setSaveState] = useState<SaveState>({ status: 'saved' })
  const loadId = useRef(0)
  /** The newest data, read synchronously by commit() so each change builds on the last. */
  const dataRef = useRef<WishlistData | null>(null)
  const saves = useMemo(() => createSaveQueue((d: WishlistData) => repo.save(d), setSaveState), [repo])

  const load = useCallback(() => {
    const id = ++loadId.current
    setStatus('loading')
    setError(null)
    setErrorProblem(null)
    // Only show skeletons if loading takes longer than ~150ms, to avoid a flash.
    setShowSkeleton(false)
    const timer = setTimeout(() => setShowSkeleton(true), 150)
    repo
      .load()
      .then(d => {
        if (id !== loadId.current) return
        dataRef.current = d
        setData(d)
        setStatus('ready')
      })
      .catch((e: unknown) => {
        if (id !== loadId.current) return
        setError(e instanceof Error ? e.message : 'Something went wrong.')
        setErrorProblem(authProblem(e))
        setStatus('error')
      })
      .finally(() => clearTimeout(timer))
  }, [repo])

  useEffect(() => {
    load()
  }, [load])

  // Computed outside a state updater: React may run updaters twice, which would save twice.
  const commit = useCallback(
    (update: (d: WishlistData) => WishlistData) => {
      const prev = dataRef.current
      if (!prev) return
      const next = update(prev)
      if (next === prev) return
      dataRef.current = next
      setData(next)
      saves.schedule(next)
    },
    [saves],
  )

  // Warn before leaving the page while a change is still unsaved.
  useEffect(() => {
    if (saveState.status === 'saved') return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saves.hasUnsavedChanges()) e.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [saveState.status, saves])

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

  return {
    status, error, errorProblem, showSkeleton, data, allocated, summary, reload: load,
    saveState, retrySave: saves.retry, hasUnsavedChanges: saves.hasUnsavedChanges,
    setBudget, addItem, updateItem, removeItem, replaceAll,
  }
}
