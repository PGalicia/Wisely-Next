import type { WishlistData } from './types'

/**
 * The only place the app reads or writes data. Swap `localRepository` for an
 * API-backed implementation with the same shape to move storage to a server.
 */
export interface WishlistRepository {
  load(): Promise<WishlistData>
  save(data: WishlistData): Promise<void>
}

const KEY = 'wisely:v1'

function isData(x: unknown): x is WishlistData {
  const d = x as WishlistData
  return !!d && typeof d === 'object' && !!d.budget && typeof d.budget.value === 'number' && Array.isArray(d.items)
}

function isItem(x: unknown): boolean {
  const i = x as Record<string, unknown>
  return !!i && typeof i === 'object' && typeof i.id === 'string' && typeof i.name === 'string'
    && typeof i.price === 'number' && Number.isInteger(i.price) && i.price > 0
    && [1, 2, 3, 4, 5].includes(i.priority as number) && typeof i.createdAt === 'number'
}

/** The demo page: sample data in memory, never your saved list. */
export const isDemoPath = (path = location.pathname) => path.replace(/\/+$/, '') === '/demo'

/** Backup file contents (what "Export list" writes). */
export function toBackup(data: WishlistData): string {
  return JSON.stringify({ app: 'wisely', version: 1, exportedAt: new Date().toISOString(), data }, null, 2)
}

/** Reads a backup file; throws a message the user can act on. */
export function parseBackup(text: string): WishlistData {
  let parsed: unknown
  try { parsed = JSON.parse(text) } catch { throw new Error('That file isn’t a Wisely backup (it isn’t valid JSON).') }
  const data = (parsed as { data?: unknown })?.data ?? parsed
  if (!isData(data) || !data.items.every(isItem)) throw new Error('That file isn’t a Wisely backup, or it’s damaged.')
  return structuredClone(data)
}

export const localRepository: WishlistRepository = {
  async load() {
    const raw = localStorage.getItem(KEY)
    // First visit: an empty list (sample items live on /demo only)
    if (raw === null) return { budget: { amount: 0, percent: 100, value: 0 }, items: [] }
    const parsed: unknown = JSON.parse(raw)
    if (!isData(parsed)) throw new Error('Saved wishlist data is unreadable.')
    return parsed
  },
  async save(data) {
    localStorage.setItem(KEY, JSON.stringify(data))
  },
}

/** In-memory repository, used for fixtures. Never touches localStorage. */
export function memoryRepository(initial: WishlistData, opts: { load?: 'hang' | 'fail' } = {}): WishlistRepository {
  let data = structuredClone(initial)
  return {
    load: () =>
      opts.load === 'hang'
        ? new Promise<WishlistData>(() => {})
        : opts.load === 'fail'
          ? new Promise((_, reject) => setTimeout(() => reject(new Error('Could not reach your saved wishlist.')), 300))
          : Promise.resolve(structuredClone(data)),
    save: async next => {
      data = structuredClone(next)
    },
  }
}
