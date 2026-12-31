import { HistoryIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { pill, tertiary } from './styles'

const relative = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' })
const absolute = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

/** "25 minutes ago" within the last week, a date after that. */
function when(ms: number): string {
  const minutes = Math.round((ms - Date.now()) / 60_000)
  if (minutes > -1) return 'just now'
  if (minutes > -60) return relative.format(minutes, 'minute')
  if (minutes > -24 * 60) return relative.format(Math.round(minutes / 60), 'hour')
  if (minutes > -7 * 24 * 60) return relative.format(Math.round(minutes / 1440), 'day')
  return `on ${absolute.format(ms)}`
}

interface UnsavedNoticeProps {
  savedAt: number
  onRestore: () => void
  onDiscard: () => void
}

/** Offers changes that didn't reach the server last time, kept in this browser. */
export function UnsavedNotice({ savedAt, onRestore, onDiscard }: UnsavedNoticeProps) {
  return (
    <section aria-labelledby="unsaved-heading" className="rounded-[24px] bg-card p-4 md:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-1 gap-3">
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-warning text-warning-content">
            <HistoryIcon className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 id="unsaved-heading" className="text-lg leading-7 font-semibold text-ink">
              You have changes that weren’t saved
            </h2>
            <p className="text-[15px] leading-6 text-body">
              Kept in this browser <time dateTime={new Date(savedAt).toISOString()} title={absolute.format(savedAt)}>{when(savedAt)}</time>,
              when saving stopped. Restoring them replaces the list below.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row md:shrink-0">
          <Button className={pill} onClick={onRestore}>
            Restore changes
          </Button>
          <Button variant="outline" className={cn(pill, tertiary)} onClick={onDiscard}>
            Discard
          </Button>
        </div>
      </div>
    </section>
  )
}
