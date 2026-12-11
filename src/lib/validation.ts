import { parseMoney } from './money'
import type { Priority } from './types'

export interface ItemDraft {
  name: string
  price: string
  link: string
  description: string
  priority: string
}

export type ItemErrors = Partial<Record<keyof ItemDraft, string>>

export const NAME_MIN = 5
export const DESCRIPTION_MAX = 100

/** Accepts "example.com/x" and turns it into https://example.com/x. Returns null when it isn't a web address. */
export function normalizeLink(raw: string): string | null {
  const s = raw.trim()
  if (!s) return ''
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`
  try {
    const u = new URL(withScheme)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
    if (!u.hostname.includes('.') || /\s/.test(s)) return null
    return u.href
  } catch {
    return null
  }
}

export function validateItem(d: ItemDraft) {
  const errors: ItemErrors = {}
  if (!d.name) errors.name = 'Enter a name.'
  else if (d.name !== d.name.trim()) errors.name = 'Remove the spaces at the start or end of the name.'
  else if (d.name.length < NAME_MIN) errors.name = `Use at least ${NAME_MIN} characters (${d.name.length} now).`

  const price = parseMoney(d.price)
  if (!d.price.trim()) errors.price = 'Enter the price.'
  else if (price === null) errors.price = 'Enter a number with up to 2 decimals, like 59.99.'
  else if (price <= 0) errors.price = 'The price must be more than $0.'

  const link = normalizeLink(d.link)
  if (link === null) errors.link = 'Enter a web address, like example.com/product.'

  if (d.description.length > DESCRIPTION_MAX) errors.description = `Keep it to ${DESCRIPTION_MAX} characters (${d.description.length} now).`

  const p = Number(d.priority)
  if (!(p >= 1 && p <= 5)) errors.priority = 'Choose a priority.'

  return {
    errors,
    value: Object.keys(errors).length
      ? null
      : {
          name: d.name,
          price: price as number,
          link: link || undefined,
          description: d.description.trim() || undefined,
          priority: p as Priority,
        },
  }
}
