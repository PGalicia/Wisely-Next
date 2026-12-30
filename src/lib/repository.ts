import type { WishlistData } from './types'

/**
 * The only place the app reads or writes data: localStorage, the Wisely API
 * (when VITE_API_URL is set), or memory for the demo and fixtures.
 */
export interface WishlistRepository {
  /** Where the list is kept, shown in the header. */
  readonly storage: 'browser' | 'server' | 'memory'
  load(): Promise<WishlistData>
  /** Replaces the whole stored list. Rejects with a message the user can read. */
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
  storage: 'browser',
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
    storage: 'memory',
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

const API_TIMEOUT_MS = 15_000

interface ApiIssue {
  path: string
  message: string
}

/** Turns the API's first validation issue into a sentence, naming the item it is about. */
function describeIssue(issue: ApiIssue | undefined, data: WishlistData): string {
  if (!issue) return 'The server didn’t accept your list.'
  const [section, index, field] = issue.path.split('.')
  if (section === 'items' && index !== undefined) {
    const name = data.items[Number(index)]?.name
    const subject = name ? `“${name.length > 40 ? `${name.slice(0, 38)}…` : name}”` : `Item ${Number(index) + 1}`
    return `The server didn’t accept ${subject}${field ? ` (${field})` : ''}: ${issue.message}.`
  }
  return `The server didn’t accept your ${section === 'budget' ? 'budget' : 'list'}: ${issue.message}.`
}

/**
 * Stores the list with the Wisely API (PGalicia/Wisely-Express): GET /data loads it and
 * PUT /data replaces it. Money is integer cents on both sides.
 */
export function apiRepository(baseUrl: string): WishlistRepository {
  const url = `${baseUrl.replace(/\/+$/, '')}/data`

  async function request(init: RequestInit): Promise<Response> {
    try {
      return await fetch(url, { ...init, cache: 'no-store', signal: AbortSignal.timeout(API_TIMEOUT_MS) })
    } catch (e) {
      if (e instanceof DOMException && e.name === 'TimeoutError') throw new Error('The Wisely server took too long to answer.')
      throw new Error('Couldn’t reach the Wisely server. Check that it’s running.')
    }
  }

  return {
    storage: 'server',
    async load() {
      const res = await request({ method: 'GET', headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(`The Wisely server couldn’t load your list (error ${res.status}).`)
      const body: unknown = await res.json().catch(() => null)
      if (!isData(body) || !body.items.every(isItem)) throw new Error('The Wisely server sent a list this app can’t read.')
      return body
    },
    async save(data) {
      const res = await request({
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) return
      if (res.status === 400) {
        const body = (await res.json().catch(() => null)) as { issues?: ApiIssue[] } | null
        throw new Error(describeIssue(body?.issues?.[0], data))
      }
      throw new Error(`The Wisely server couldn’t save your list (error ${res.status}).`)
    },
  }
}
