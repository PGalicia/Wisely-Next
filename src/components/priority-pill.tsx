import { PRIORITY_LABELS, type Priority } from '@/lib/types'
import { cn } from '@/lib/utils'

/** Text label plus a 5-step meter, so priority reads without relying on the bars alone. */
export function PriorityPill({ priority, className }: { priority: Priority; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-sm font-semibold text-ink whitespace-nowrap', className)}>
      <span aria-hidden="true" className="flex items-end gap-[2px]">
        {[1, 2, 3, 4, 5].map(step => (
          <span
            key={step}
            className={cn('w-[3px] rounded-full', step <= priority ? 'bg-ink-deep' : 'bg-[#c4c9c0]')}
            style={{ height: 4 + step * 2 }}
          />
        ))}
      </span>
      <span>
        <span className="sr-only">Priority: </span>
        {PRIORITY_LABELS[priority]}
      </span>
    </span>
  )
}
