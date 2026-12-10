/** Money is stored in integer cents to avoid floating-point drift. */
export type Cents = number

export type Priority = 1 | 2 | 3 | 4 | 5

export const PRIORITY_LABELS: Record<Priority, string> = {
  1: 'Low',
  2: 'Moderately low',
  3: 'Medium',
  4: 'Moderately high',
  5: 'High',
}

export const PRIORITIES: Priority[] = [5, 4, 3, 2, 1]

export interface Item {
  id: string
  name: string
  price: Cents
  link?: string
  description?: string
  priority: Priority
  createdAt: number
}

export interface Budget {
  /** The amount the user entered. */
  amount: Cents
  /** Share of the amount to spend, 1–100. */
  percent: number
  /** amount × percent, rounded to cents. This is the money that gets allocated. */
  value: Cents
}

export interface WishlistData {
  budget: Budget
  items: Item[]
}

export interface AllocatedItem extends Item {
  saved: Cents
  /** Whole percent funded, 0–100. Only 100 when fully funded. */
  percent: number
  funded: boolean
}
