import { PencilIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatMoney } from '@/lib/money'
import type { Budget } from '@/lib/types'
import { cn } from '@/lib/utils'
import { pill } from './styles'

interface Summary {
  allocatedTotal: number
  leftOver: number
  shortfall: number
  fundedCount: number
  count: number
}

interface Props {
  budget: Budget | null
  summary: Summary
  loading: boolean
  failed: boolean
  onEditBudget: () => void
}

export function BudgetPanel({ budget, summary, loading, failed, onEditBudget }: Props) {
  const pending = loading && !failed
  return (
    <section aria-labelledby="budget-heading" className="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-6">
      {/* card-feature-dark: ink surface, Wise-green figure */}
      <div className="flex flex-col justify-between gap-5 rounded-[24px] bg-ink p-6 text-sage">
        <div>
          <h2 id="budget-heading" className="text-sm leading-5 font-semibold text-sage">
            Spending budget
          </h2>
          {failed ? (
            <>
              <p className="mt-1 text-[40px] leading-[48px] font-black text-sage/60">—</p>
              <p className="text-sm leading-5 text-sage">Unavailable until your wishlist loads.</p>
            </>
          ) : pending || !budget ? (
            <div aria-hidden="true" className="mt-2 grid gap-2">
              <Skeleton className="h-10 w-44 rounded-xl bg-white/15" />
              <Skeleton className="h-5 w-32 rounded-md bg-white/10" />
            </div>
          ) : (
            <>
              <p className="tabular mt-1 text-[40px] leading-[48px] font-black tracking-[-0.02em] text-primary [overflow-wrap:anywhere]">
                {formatMoney(budget.value)}
              </p>
              <p className="tabular text-sm leading-5 text-sage">
                Spending {budget.percent}% of {formatMoney(budget.amount)}
              </p>
            </>
          )}
        </div>
        <Button
          variant="secondary"
          className={cn(pill, 'self-start bg-sage text-ink hover:bg-white')}
          onClick={onEditBudget}
          disabled={loading || failed || !budget}
        >
          <PencilIcon aria-hidden="true" />
          Edit budget
        </Button>
      </div>

      <div className="rounded-[24px] bg-card p-6">
        <h2 className="text-sm leading-5 font-semibold text-ink">Where it goes</h2>
        <AllocationBar summary={summary} show={!loading && !failed} />
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4">
          <Stat label="Allocated" loading={pending} failed={failed} value={formatMoney(summary.allocatedTotal)} />
          <Stat label="Left over" loading={pending} failed={failed} value={formatMoney(summary.leftOver)} />
          <Stat label="Still needed" loading={pending} failed={failed} value={formatMoney(summary.shortfall)} />
          <Stat
            label="Fully funded"
            loading={pending} failed={failed}
            value={
              <>
                {summary.fundedCount}
                <span className="text-base font-semibold text-body"> of {summary.count}</span>
              </>
            }
          />
        </dl>
        {!loading && budget && budget.value === 0 && summary.count > 0 && (
          <p className="mt-4 text-sm leading-5 text-body">Your budget is $0, so nothing is funded yet. Edit the budget to start.</p>
        )}
      </div>
    </section>
  )
}

function AllocationBar({ summary, show }: { summary: Summary; show: boolean }) {
  const wanted = summary.allocatedTotal + summary.shortfall
  const pct = wanted > 0 ? Math.min(100, (summary.allocatedTotal / wanted) * 100) : 0
  return (
    <div className="mt-3">
      <p className="tabular text-sm leading-5 text-body">
        {show ? (
          wanted > 0 ? (
            <>
              <span className="font-semibold text-ink">{formatMoney(summary.allocatedTotal)}</span> of the {formatMoney(wanted)} your wishlist costs is covered
            </>
          ) : (
            'Add items to see how your budget covers them.'
          )
        ) : (
          '\u00a0'
        )}
      </p>
      <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-sage">
        <div className="h-full rounded-full bg-ink-deep" style={{ width: `${show ? pct : 0}%` }} />
      </div>
    </div>
  )
}

function Stat({ label, value, loading, failed }: { label: string; value: React.ReactNode; loading: boolean; failed: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] leading-5 text-body">{label}</dt>
      <dd className="tabular mt-0.5 text-xl leading-7 font-semibold tracking-[-0.01em] text-ink [overflow-wrap:anywhere]">
        {failed ? <span className="text-body">—</span> : loading ? <Skeleton aria-hidden="true" className="mt-1 h-6 w-20 rounded-md bg-sage" /> : value}
      </dd>
    </div>
  )
}
