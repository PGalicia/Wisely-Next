import type { WishlistData } from './types'

const t = Date.UTC(2026, 0, 1)

export const SEED: WishlistData = {
  budget: { amount: 10000, percent: 100, value: 10000 },
  items: [
    { id: 'seed-1', name: 'Multi purpose cake scraper', price: 1199, priority: 5, createdAt: t, link: 'https://www.target.com/p/oxo-stainless-steel-multi-purpose-scraper-and-chopper/-/A-76341863' },
    { id: 'seed-2', name: 'Macbook Air 13"', price: 109900, priority: 4, createdAt: t + 1, link: 'https://www.apple.com/shop/buy-mac/macbook-air', description: 'Color: Midnight, 256GB' },
    { id: 'seed-3', name: 'Charizard 151 Pokemon card', price: 9999, priority: 3, createdAt: t + 2, link: 'https://www.tcgplayer.com/product/517045' },
    { id: 'seed-4', name: 'Dune: Imperium board game', price: 5999, priority: 3, createdAt: t + 3, description: 'Buy at local board game shop' },
    { id: 'seed-5', name: 'Black Myth Wukong', price: 5999, priority: 1, createdAt: t + 4, link: 'https://store.steampowered.com/app/2358720/Black_Myth_Wukong/', description: 'Need to wait for a sale' },
  ],
}
