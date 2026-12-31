import { apiRepository, isDemoPath, localRepository, memoryRepository, type WishlistRepository } from './repository'
import { SEED } from './seed'
import type { Item, Priority, WishlistData } from './types'

/** /demo always uses sample data in memory. Otherwise the API when VITE_API_URL is set, else localStorage. */
function savedRepository(): WishlistRepository {
  if (isDemoPath()) return memoryRepository(SEED)
  const apiUrl = import.meta.env.VITE_API_URL?.trim()
  return apiUrl ? apiRepository(apiUrl) : localRepository
}

/**
 * Development-only state hook: ?uiState=empty|loading|error|worst renders that state
 * with fixture data. Stripped from production builds by the import.meta.env.DEV check.
 */
export function pickRepository(): WishlistRepository {
  const saved = savedRepository()
  if (!import.meta.env.DEV) return saved
  const state = new URLSearchParams(location.search).get('uiState')
  switch (state) {
    case 'empty':
      return memoryRepository({ budget: { amount: 10000, percent: 100, value: 10000 }, items: [] })
    case 'loading':
      return memoryRepository(emptyData(), { load: 'hang' })
    case 'error':
      return memoryRepository(emptyData(), { load: 'fail' })
    case 'worst':
      return memoryRepository(worstData())
    default:
      return saved
  }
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
