import { useCallback, useEffect, useRef, useState } from 'react'
import { isWishlistData } from './repository'
import type { WishlistData } from './types'

/** Changes that didn't reach the server, kept in this browser so a sign-in or a reload can't lose them. */
export interface UnsavedBackup {
  data: WishlistData
  /** When the changes were last kept, in milliseconds since the epoch. */
  savedAt: number
}

export interface BackupStore {
  read(): UnsavedBackup | null
  write(backup: UnsavedBackup): void
  clear(): void
}

/** One backup per signed-in user, in localStorage. */
export function localBackupStore(userId: string): BackupStore {
  const key = `wisely:unsaved:${userId}`
  return {
    read() {
      try {
        const b = JSON.parse(localStorage.getItem(key) ?? 'null') as UnsavedBackup | null
        return b && typeof b.savedAt === 'number' && isWishlistData(b.data) ? b : null
      } catch {
        return null
      }
    },
    write(backup) {
      try {
        localStorage.setItem(key, JSON.stringify(backup))
      } catch {
        // Storage full or blocked: the changes are still on the page, and leaving it asks first.
      }
    },
    clear: () => localStorage.removeItem(key),
  }
}

/** For development previews: never touches real storage. */
export function memoryBackupStore(initial: UnsavedBackup | null = null): BackupStore {
  let backup = initial ? structuredClone(initial) : null
  return {
    read: () => (backup ? structuredClone(backup) : null),
    write: b => void (backup = structuredClone(b)),
    clear: () => void (backup = null),
  }
}

interface WishlistLike {
  data: WishlistData | null
  saveState: { status: 'saved' | 'saving' | 'error' }
  hasUnsavedChanges: () => boolean
  replaceAll: (data: WishlistData) => () => void
}

/**
 * Keeps unsaved changes in the backup store while saves fail and when the page is left mid-save
 * (a sign-in redirect, a reload, a closed tab), and offers a backup found from an earlier visit.
 */
export function useUnsavedBackup(store: BackupStore | undefined, w: WishlistLike) {
  const [pending, setPending] = useState<UnsavedBackup | null>(() => store?.read() ?? null)
  const sawSave = useRef(false)
  const { data, saveState, hasUnsavedChanges } = w

  useEffect(() => {
    if (!store || !data) return
    if (saveState.status === 'error') store.write({ data, savedAt: Date.now() })
    if (saveState.status === 'saving') sawSave.current = true
    // A save went through: nothing is unsaved any more. An older backup still waiting for a decision stays.
    if (saveState.status === 'saved' && sawSave.current && !pending) {
      sawSave.current = false
      store.clear()
    }
  }, [store, data, saveState.status, pending])

  useEffect(() => {
    if (!store) return
    const keep = () => {
      if (data && hasUnsavedChanges()) store.write({ data, savedAt: Date.now() })
    }
    window.addEventListener('pagehide', keep)
    return () => window.removeEventListener('pagehide', keep)
  }, [store, data, hasUnsavedChanges])

  const restore = useCallback(() => {
    if (!pending) return undefined
    setPending(null)
    return w.replaceAll(pending.data)
  }, [pending, w])

  const discard = useCallback(() => {
    store?.clear()
    setPending(null)
  }, [store])

  return { pending, restore, discard }
}
