import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { centsToInput, computeBudget, formatMoney, parseMoney } from '@/lib/money'
import type { Budget } from '@/lib/types'
import { cn } from '@/lib/utils'
import { describedBy, Field, inputClass } from './field'
import { pill, tertiary } from './styles'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  budget: Budget
  onSubmit: (b: Budget) => void
}

type Errors = { amount?: string; percent?: string }

function validate(amount: string, percent: string) {
  const errors: Errors = {}
  const a = parseMoney(amount)
  if (!amount.trim()) errors.amount = 'Enter the amount you have.'
  else if (a === null) errors.amount = 'Enter a number with up to 2 decimals, like 250.00.'
  const p = Number(percent)
  if (!percent.trim()) errors.percent = 'Enter a percentage from 1 to 100.'
  else if (!/^\d{1,3}$/.test(percent.trim()) || p < 1 || p > 100) errors.percent = 'Use a whole number from 1 to 100.'
  return { errors, a, p }
}

export function BudgetDialog({ open, onOpenChange, budget, onSubmit }: Props) {
  const [amount, setAmount] = useState(centsToInput(budget.amount))
  const [percent, setPercent] = useState(String(budget.percent))
  const [errors, setErrors] = useState<Errors>({})
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (open) {
      setAmount(centsToInput(budget.amount))
      setPercent(String(budget.percent))
      setErrors({})
    }
  }, [open, budget])

  const v = validate(amount, percent)
  const previewValue = !v.errors.amount && !v.errors.percent && v.a !== null ? computeBudget(v.a, v.p) : null

  function submit(e: FormEvent) {
    e.preventDefault()
    setErrors(v.errors)
    if (v.errors.amount || v.errors.percent || v.a === null) {
      formRef.current?.querySelector<HTMLElement>(v.errors.amount ? '[name=amount]' : '[name=percent]')?.focus()
      return
    }
    onSubmit({ amount: v.a, percent: v.p, value: computeBudget(v.a, v.p) })
  }

  const onBlur = (k: keyof Errors) => () => setErrors(er => ({ ...er, [k]: v.errors[k] }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-[24px] p-0 sm:max-w-[440px]">
        <form ref={formRef} onSubmit={submit} noValidate>
          <DialogHeader className="px-6 pt-6 pb-2">
            <DialogTitle className="text-2xl leading-8 font-semibold tracking-[-0.02em]">Set your budget</DialogTitle>
            <DialogDescription className="text-sm leading-5 text-body">
              Enter the money you have, and how much of it you want to spend on your wishlist.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-5 px-6 pt-4 pb-6">
            <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-4">
              <Field id="budget-amount" label="Amount" error={errors.amount}>
                <div className="relative">
                  <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base text-body">
                    $
                  </span>
                  <Input
                    id="budget-amount"
                    name="amount"
                    inputMode="decimal"
                    autoComplete="off"
                    value={amount}
                    onChange={e => {
                      setAmount(e.target.value)
                      if (errors.amount && !validate(e.target.value, percent).errors.amount) setErrors(er => ({ ...er, amount: undefined }))
                    }}
                    onBlur={onBlur('amount')}
                    aria-invalid={!!errors.amount}
                    aria-describedby={describedBy('budget-amount', errors.amount)}
                    className={cn(inputClass, 'tabular pl-8')}
                  />
                </div>
              </Field>
              <Field id="budget-percent" label="Spend" error={errors.percent}>
                <div className="relative">
                  <Input
                    id="budget-percent"
                    name="percent"
                    inputMode="numeric"
                    autoComplete="off"
                    value={percent}
                    onChange={e => {
                      setPercent(e.target.value)
                      if (errors.percent && !validate(amount, e.target.value).errors.percent) setErrors(er => ({ ...er, percent: undefined }))
                    }}
                    onBlur={onBlur('percent')}
                    aria-invalid={!!errors.percent}
                    aria-describedby={describedBy('budget-percent', errors.percent)}
                    className={cn(inputClass, 'tabular pr-9')}
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-base text-body">
                    %
                  </span>
                </div>
              </Field>
            </div>
            <div className="flex items-baseline justify-between gap-4 rounded-2xl bg-ink px-5 py-4 text-sage" aria-live="polite">
              <span className="text-sm font-semibold">Your budget</span>
              <span className="tabular text-2xl leading-8 font-black text-primary">
                {previewValue !== null ? formatMoney(previewValue) : '—'}
              </span>
            </div>
          </div>
          <DialogFooter className="sticky bottom-0 z-10 mx-0 mb-0 rounded-b-[24px] border-t bg-card px-6 py-4">
            <Button type="button" variant="outline" className={cn(pill, tertiary)} onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className={pill}>
              Save budget
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
