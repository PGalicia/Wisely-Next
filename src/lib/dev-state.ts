import { readAuthSettings, type Account, type AuthSettings } from './account'
import { AuthProblemError, isDemoPath, localRepository, memoryRepository, SESSION_EXPIRED, type WishlistRepository } from './repository'
import { SEED } from './seed'
import type { Item, Priority, WishlistData } from './types'
import { memoryBackupStore, type BackupStore } from './unsaved-backup'

/** What the page renders. */
export type Root =
  | { kind: 'app'; repo: WishlistRepository; account?: Account; backupStore?: BackupStore }
  | { kind: 'auth'; apiUrl: string; auth: AuthSettings }
  | { kind: 'signedOut' }
  | { kind: 'misconfigured'; missing: string[] }

/** /demo: sample data in memory, never signed in. Otherwise the API (behind Auth0) when VITE_API_URL is set, else localStorage. */
function savedRoot(): Root {
  if (isDemoPath()) return { kind: 'app', repo: memoryRepository(SEED) }
  const apiUrl = import.meta.env.VITE_API_URL?.trim()
  if (!apiUrl) return { kind: 'app', repo: localRepository }
  const auth = readAuthSettings(import.meta.env)
  return 'missing' in auth ? { kind: 'misconfigured', missing: auth.missing } : { kind: 'auth', apiUrl, auth }
}

/**
 * Development-only state hook: ?uiState=empty|loading|error|worst renders that state with fixture
 * data, and signedOut|signedIn|sessionExpired|forbidden|unsaved preview the sign-in screens.
 * Fixtures live in memory and never touch saved data or Auth0. Stripped from production builds
 * by the import.meta.env.DEV check.
 */
export function pickRoot(): Root {
  const saved = savedRoot()
  if (!import.meta.env.DEV) return saved
  const state = new URLSearchParams(location.search).get('uiState')
  // With an account, a preview stands in for the API, so it reports server storage like the real thing.
  const app = (repo: WishlistRepository, account?: Account, backupStore?: BackupStore): Root => ({
    kind: 'app',
    repo: account ? { ...repo, storage: 'server' } : repo,
    account,
    backupStore,
  })
  switch (state) {
    case 'empty':
      return app(memoryRepository({ budget: { amount: 10000, percent: 100, value: 10000 }, items: [] }))
    case 'loading':
      return app(memoryRepository(emptyData(), { load: 'hang' }))
    case 'error':
      return app(memoryRepository(emptyData(), { load: 'fail' }))
    case 'worst':
      return app(memoryRepository(worstData()), fixtureAccount('Christopher Alexander Montgomery-Wellington III', 'christopher.alexander.montgomery-wellington@example-company.com'))
    case 'signedOut':
      return { kind: 'signedOut' }
    case 'signedIn':
      return app(memoryRepository(SEED), fixtureAccount(), memoryBackupStore())
    case 'sessionExpired':
      return sessionExpiredFixture()
    case 'forbidden':
      return app(
        { ...memoryRepository(SEED), load: () => Promise.reject(new AuthProblemError('forbidden', 'This account isn’t allowed to use this Wisely server.')) },
        fixtureAccount('Sam Lee', 'sam@example.com'),
        memoryBackupStore(),
      )
    case 'unsaved': {
      const kept = structuredClone(SEED)
      kept.items.push({ id: 'kept-1', name: 'Pour-over coffee kettle', price: 4500, priority: 4, createdAt: Date.UTC(2026, 0, 2) })
      return app(memoryRepository(SEED), fixtureAccount(), memoryBackupStore({ data: kept, savedAt: Date.now() - 25 * 60_000 }))
    }
    default:
      return saved
  }
}

function fixtureAccount(name = 'Patrick Example', email = 'patrick@example.com', signInAgain = async () => {}): Account {
  return {
    id: 'auth0|fixture',
    name,
    email,
    signOut: () => location.assign('/?uiState=signedOut'),
    signInAgain,
  }
}

/** Saves fail as if the sign-in expired, until "Sign in again" succeeds. */
function sessionExpiredFixture(): Root {
  let signedIn = false
  const base = memoryRepository(SEED)
  const repo: WishlistRepository = {
    ...base,
    save: data => (signedIn ? base.save(data) : Promise.reject(new AuthProblemError('session', SESSION_EXPIRED))),
  }
  const account = fixtureAccount(undefined, undefined, async () => {
    await new Promise(r => setTimeout(r, 400))
    signedIn = true
  })
  return { kind: 'app', repo: { ...repo, storage: 'server' }, account, backupStore: memoryBackupStore() }
}

const emptyData = (): WishlistData => ({ budget: { amount: 0, percent: 100, value: 0 }, items: [] })

function worstData(): WishlistData {
  const base = Date.UTC(2025, 0, 1)
  const mk = (i: number, name: string, price: number, priority: Priority, extra: Partial<Item> = {}): Item => ({
    id: `w-${i}`, name, price, priority, createdAt: base + i, ...extra,
  })
  const items: Item[] = [
    mk(1, 'A'.repeat(120), 123456789, 5, { link: 'https://example.com/' + 'very-long-path-segment-'.repeat(8), description: 'x'.repeat(100) }),
    mk(2, 'Christopher Alexander Montgomery-Wellington III limited edition fountain pen', 249999, 5),
    mk(3, '王秀英的生日礼物 茶具套装', 8800, 4, { description: 'عائشة اقترحت هذا المتجر 🍵' }),
    mk(4, 'Tiny 🎈 thing', 1, 4),
    mk(5, 'Pocket-size umbrella', 1599, 3, { link: 'example.com/x' }),
    mk(6, 'Noise-cancelling headphones', 34999, 3, { description: 'Wait for a sale; compare three models first before buying anything' }),
    mk(7, 'Plant', 2, 2),
    ...Array.from({ length: 40 }, (_, k) => mk(10 + k, `Wishlist filler item number ${k + 1}`, 1000 + k * 137, ((k % 5) + 1) as Priority)),
  ]
  return { budget: { amount: 123456789, percent: 37, value: Math.round(123456789 * 0.37) }, items }
}
