import { ChevronDownIcon } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { allocate } from '@/lib/allocation'
import { centsToInput, formatMoney, parseMoney } from '@/lib/money'
import { PRIORITIES, PRIORITY_LABELS, type Item } from '@/lib/types'
import { cn } from '@/lib/utils'
import { DESCRIPTION_MAX, validateItem, type ItemDraft, type ItemErrors } from '@/lib/validation'
import { describedBy, Field, inputClass } from './field'
import { pill, tertiary } from './styles'

type ItemFields = Omit<Item, 'id' | 'createdAt'>

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The item being edited, or null to add a new one. */
  item: Item | null
  items: Item[]
  budget: number
  onSubmit: (fields: ItemFields) => void
}

const emptyDraft: ItemDraft = { name: '', price: '', link: '', description: '', priority: '3' }

const toDraft = (i: Item | null): ItemDraft =>
  i
    ? { name: i.name, price: centsToInput(i.price), link: i.link ?? '', description: i.description ?? '', priority: String(i.priority) }
    : emptyDraft

const ORDER: (keyof ItemDraft)[] = ['name', 'price', 'priority', 'link', 'description']

export function ItemDialog({ open, onOpenChange, item, items, budget, onSubmit }: Props) {
  const [draft, setDraft] = useState<ItemDraft>(toDraft(item))
  const [errors, setErrors] = useState<ItemErrors>({})
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (open) {
      setDraft(toDraft(item))
      setErrors({})
    }
  }, [open, item])

  const set = (k: keyof ItemDraft) => (e: { target: { value: string } }) => {
    const v = e.target.value
    setDraft(d => ({ ...d, [k]: v }))
    // Clear a field's error as soon as it is fixed; new errors only appear on blur or submit.
    if (errors[k]) {
      const next = validateItem({ ...draft, [k]: v }).errors[k]
      if (!next) setErrors(er => ({ ...er, [k]: undefined }))
    }
  }

  const blur = (k: keyof ItemDraft) => () => {
    const touched = draft[k] !== emptyDraft[k] || errors[k]
    if (!touched) return
    setErrors(er => ({ ...er, [k]: validateItem(draft).errors[k] }))
  }

  // Live preview: what this item would get with the current budget.
  const preview = useMemo(() => {
    const price = parseMoney(draft.price)
    if (!price || price <= 0) return null
    const priority = Number(draft.priority) as Item['priority']
    const others = items.filter(i => i.id !== item?.id)
    const probe: Item = { id: '__probe', name: draft.name, price, priority, createdAt: item?.createdAt ?? Number.MAX_SAFE_INTEGER }
    const result = allocate([...others, probe], budget)
    const mine = result.find(i => i.id === '__probe')!
    return { ...mine, position: result.indexOf(mine) + 1, total: result.length }
  }, [draft.price, draft.priority, draft.name, items, item, budget])

  function submit(e: FormEvent) {
    e.preventDefault()
    const { errors: errs, value } = validateItem(draft)
    setErrors(errs)
    if (!value) {
      const first = ORDER.find(k => errs[k])
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    onSubmit(value)
  }

  const editing = !!item
  const descLen = draft.description.length

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-[24px] p-0 sm:max-w-[520px]">
        <form ref={formRef} onSubmit={submit} noValidate>
          <DialogHeader className="px-6 pt-6 pb-2">
            <DialogTitle className="text-2xl leading-8 font-semibold tracking-[-0.02em]">
              {editing ? 'Edit item' : 'Add an item'}
            </DialogTitle>
            <DialogDescription className="text-sm leading-5 text-body">
              Wisely funds items in priority order, then by price.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-5 px-6 pt-4 pb-6">
            <Field id="item-name" label="Name" error={errors.name}>
              <Input
                id="item-name"
                name="name"
                autoComplete="off"
                value={draft.name}
                onChange={set('name')}
                onBlur={blur('name')}
                placeholder="e.g. Espresso grinder"
                aria-invalid={!!errors.name}
                aria-describedby={describedBy('item-name', errors.name)}
                className={inputClass}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="item-price" label="Price" error={errors.price}>
                <div className="relative">
                  <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base text-body">
                    $
                  </span>
                  <Input
                    id="item-price"
                    name="price"
                    inputMode="decimal"
                    autoComplete="off"
                    value={draft.price}
                    onChange={set('price')}
                    onBlur={blur('price')}
                    placeholder="0.00"
                    aria-invalid={!!errors.price}
                    aria-describedby={describedBy('item-price', errors.price)}
                    className={cn(inputClass, 'tabular pl-8')}
                  />
                </div>
              </Field>

              <Field id="item-priority" label="Priority" error={errors.priority}>
                <div className="relative">
                  <select
                    id="item-priority"
                    name="priority"
                    value={draft.priority}
                    onChange={set('priority')}
                    aria-invalid={!!errors.priority}
                    className={cn(
                      'w-full appearance-none border outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                      inputClass,
                      'pr-10',
                    )}
                  >
                    {PRIORITIES.map(p => (
                      <option key={p} value={p}>
                        {PRIORITY_LABELS[p]}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink" />
                </div>
              </Field>
            </div>

            <Field id="item-link" label="Product link" optional hint="Opens in a new tab from your list." error={errors.link}>
              <Input
                id="item-link"
                name="link"
                type="text"
                inputMode="url"
                autoComplete="url"
                autoCapitalize="none"
                spellCheck={false}
                value={draft.link}
                onChange={set('link')}
                onBlur={blur('link')}
                placeholder="example.com/product"
                aria-invalid={!!errors.link}
                aria-describedby={describedBy('item-link', errors.link, true)}
                className={inputClass}
              />
            </Field>

            <Field
              id="item-description"
              label="Note"
              optional
              error={errors.description}
              counter={
                <span className={cn('tabular text-[13px] leading-5', descLen > DESCRIPTION_MAX ? 'font-semibold text-negative-deep' : 'text-body')} aria-live="polite">
                  {descLen}/{DESCRIPTION_MAX}
                </span>
              }
            >
              <textarea
                id="item-description"
                name="description"
                rows={2}
                value={draft.description}
                onChange={set('description')}
                onBlur={blur('description')}
                placeholder="Color, size, where to buy"
                aria-invalid={!!errors.description}
                aria-describedby={describedBy('item-description', errors.description)}
                className={cn(
                  'w-full resize-none border py-3 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  inputClass,
                  'h-auto md:h-auto',
                )}
              />
            </Field>

            <p className="rounded-2xl bg-sage px-4 py-3 text-sm leading-5 text-ink" aria-live="polite">
              {preview ? (
                preview.funded ? (
                  <>
                    <strong className="font-semibold">Fully funded</strong> at {formatMoney(preview.saved)}. It would be #{preview.position} of {preview.total} on your list.
                  </>
                ) : (
                  <>
                    Would get <strong className="tabular font-semibold">{formatMoney(preview.saved)}</strong> of {formatMoney(preview.price)} ({preview.percent}%), #{preview.position} of {preview.total} on your list.
                  </>
                )
              ) : (
                'Enter a price to see how much of your budget this item would get.'
              )}
            </p>
          </div>

          <DialogFooter className="sticky bottom-0 z-10 mx-0 mb-0 rounded-b-[24px] border-t bg-card px-6 py-4">
            <Button type="button" variant="outline" className={cn(pill, tertiary)} onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className={pill}>
              {editing ? 'Save changes' : 'Add item'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
