import { AlertCircleIcon, Loader2Icon, LogInIcon, LogOutIcon, PlusIcon, RotateCwIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { AuthProblem } from '@/lib/repository'
import type { AllocatedItem } from '@/lib/types'
import { cn } from '@/lib/utils'
import { ItemRow } from './item-row'
import { pill, tertiary } from './styles'

interface Props {
  status: 'loading' | 'error' | 'ready'
  showSkeleton: boolean
  error: string | null
  /** The load was turned away: the sign-in expired, or this account isn't the owner. */
  errorProblem?: AuthProblem | null
  /** Who is signed in, for the "wrong account" message. */
  accountName?: string
  signingIn?: boolean
  onSignInAgain?: () => void
  onSignOut?: () => void
  items: AllocatedItem[]
  fundedCount: number
  onAdd: () => void
  onRetry: () => void
  onEdit: (i: AllocatedItem) => void
  onDelete: (i: AllocatedItem) => void
  onBought: (i: AllocatedItem) => void
}

const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`

export function Wishlist(p: Props) {
  const ready = p.status === 'ready'
  return (
    <section aria-labelledby="wishlist-heading" className="overflow-hidden rounded-[24px] bg-card">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-4 pt-5 pb-4 md:px-6 md:pt-6">
        <div className="min-w-0">
          <h2 id="wishlist-heading" className="text-2xl leading-8 font-semibold tracking-[-0.02em] text-ink">
            Wishlist
          </h2>
          <p className="tabular text-sm leading-5 text-body" aria-live="polite">
            {ready ? `${plural(p.items.length, 'item', 'items')} · ${p.fundedCount} fully funded` : '\u00a0'}
          </p>
        </div>
        <Button className={pill} onClick={p.onAdd} disabled={!ready}>
          <PlusIcon aria-hidden="true" />
          Add item
        </Button>
      </div>

      {/* Column labels for the wide layout; each row also carries its own labels for screen readers. */}
      <div
        aria-hidden="true"
        className="hidden border-y border-border bg-sage/60 px-6 py-2.5 text-[13px] leading-5 font-semibold text-body xl:grid xl:grid-cols-[128px_minmax(0,1fr)_200px_184px_216px] xl:gap-x-6"
      >
        <span>Priority</span>
        <span>Item</span>
        <span>Funded</span>
        <span className="text-right">Saved</span>
        <span className="text-right">Actions</span>
      </div>

      {p.status === 'loading' && (
        <div aria-busy="true" aria-label="Loading your wishlist" className="divide-y divide-border border-t border-border xl:border-t-0">
          {p.showSkeleton &&
            Array.from({ length: 5 }, (_, i) => (
              <div
                key={i}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 px-4 py-4 md:px-6 xl:grid-cols-[128px_minmax(0,1fr)_200px_184px_216px] xl:items-center xl:gap-x-6 xl:py-3.5"
              >
                <Skeleton className="h-5 w-24 rounded-md bg-sage max-xl:hidden" />
                <div className="grid gap-2">
                  <Skeleton className="h-5 w-3/5 rounded-md bg-sage" />
                  <Skeleton className="h-4 w-2/5 rounded-md bg-sage" />
                </div>
                <Skeleton className="h-2 w-full rounded-full bg-sage max-xl:hidden" />
                <Skeleton className="ml-auto h-5 w-28 rounded-md bg-sage max-xl:hidden" />
                <Skeleton className="ml-auto size-9 rounded-full bg-sage" />
              </div>
            ))}
          <span className="sr-only">Loading your wishlist…</span>
        </div>
      )}

      {p.status === 'error' && (
        <div role="alert" className="border-t border-border px-4 py-12 text-center md:px-6 xl:border-t-0">
          <AlertCircleIcon aria-hidden="true" className="mx-auto size-8 text-negative-deep" />
          {p.errorProblem === 'forbidden' ? (
            <>
              <h3 className="mt-3 text-lg leading-7 font-semibold text-ink">This account can’t open this wishlist</h3>
              <p className="mx-auto mt-1 max-w-[46ch] text-sm leading-5 text-body">
                {p.accountName ? `You’re signed in as ${p.accountName}. ` : ''}Only the account that owns this Wisely server can see the list. Sign out, then sign in with that account.
              </p>
              <Button variant="outline" className={cn(pill, tertiary, 'mt-5')} onClick={p.onSignOut}>
                <LogOutIcon aria-hidden="true" />
                Sign out
              </Button>
            </>
          ) : p.errorProblem === 'session' ? (
            <>
              <h3 className="mt-3 text-lg leading-7 font-semibold text-ink">Your sign-in has expired</h3>
              <p className="mx-auto mt-1 max-w-[46ch] text-sm leading-5 text-body">
                Sign in again to load your wishlist. Nothing you saved has been changed.
              </p>
              <Button variant="outline" className={cn(pill, tertiary, 'mt-5')} onClick={p.onSignInAgain} disabled={p.signingIn} aria-busy={p.signingIn || undefined}>
                {p.signingIn ? <Loader2Icon aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <LogInIcon aria-hidden="true" />}
                {p.signingIn ? 'Signing in…' : 'Sign in again'}
              </Button>
            </>
          ) : (
            <>
              <h3 className="mt-3 text-lg leading-7 font-semibold text-ink">We couldn’t load your wishlist</h3>
              <p className="mx-auto mt-1 max-w-[46ch] text-sm leading-5 text-body">
                {p.error ?? 'Something went wrong.'} Nothing you saved has been changed. You can add and edit items again once it loads.
              </p>
              <Button variant="outline" className={cn(pill, tertiary, 'mt-5')} onClick={p.onRetry}>
                <RotateCwIcon aria-hidden="true" />
                Try again
              </Button>
            </>
          )}
        </div>
      )}

      {ready && p.items.length === 0 && (
        <div className="border-t border-border px-4 py-12 text-center md:px-6 xl:border-t-0">
          <h3 className="text-lg leading-7 font-semibold text-ink">No items on your wishlist yet</h3>
          <p className="mx-auto mt-1 max-w-[44ch] text-sm leading-5 text-body">
            Add something you’re saving for. Wisely shows how much of your budget it gets and how close you are.
          </p>
          <Button variant="outline" className={cn(pill, tertiary, 'mt-5')} onClick={p.onAdd}>
            <PlusIcon aria-hidden="true" />
            Add your first item
          </Button>
        </div>
      )}

      {ready && p.items.length > 0 && (
        <ol aria-label="Wishlist items, highest priority first" className="divide-y divide-border border-t border-border xl:border-t-0">
          {p.items.map(item => (
            <ItemRow key={item.id} item={item} onEdit={p.onEdit} onDelete={p.onDelete} onBought={p.onBought} />
          ))}
        </ol>
      )}
    </section>
  )
}
