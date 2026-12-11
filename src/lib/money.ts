import type { Cents } from './types'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export const formatMoney = (c: Cents) => usd.format(c / 100)

/** Parse "1,099.5" / "$12" into cents. Returns null if not a valid amount with up to 2 decimals. */
export function parseMoney(input: string): Cents | null {
  const s = input.trim().replace(/^\$/, '').replace(/,/g, '')
  if (!/^\d+(\.\d{1,2})?$/.test(s) && !/^\.\d{1,2}$/.test(s)) return null
  const [whole, frac = ''] = s.split('.')
  return Number(whole || '0') * 100 + Number((frac + '00').slice(0, 2))
}

export const centsToInput = (c: Cents) => (c / 100).toFixed(2)

export function computeBudget(amount: Cents, percent: number): Cents {
  return Math.round((amount * percent) / 100)
}
