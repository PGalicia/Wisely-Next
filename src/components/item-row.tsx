import { CheckIcon, ExternalLinkIcon, MoreHorizontalIcon, PencilIcon, ShoppingBagIcon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { formatMoney } from '@/lib/money'
import type { AllocatedItem } from '@/lib/types'
import { cn } from '@/lib/utils'
import { PriorityPill } from './priority-pill'
import { iconBtn, pillSm, tertiary } from './styles'

interface Props {
  item: AllocatedItem
  onEdit: (item: AllocatedItem) => void
  onDelete: (item: AllocatedItem) => void
  onBought: (item: AllocatedItem) => void
}

export function ItemRow({ item, onEdit, onDelete, onBought }: Props) {
  const nameId = `item-${item.id}-name`
  return (
    <li
      aria-labelledby={nameId}
      data-funded={item.funded || undefined}
      className={cn(
        'grid min-h-[72px] items-start gap-x-3 gap-y-3 px-4 py-4 md:px-6',
        '[grid-template-areas:"name_actions""prio_amount""bar_bar"] grid-cols-[minmax(0,1fr)_auto]',
        'xl:[grid-template-areas:"prio_name_bar_amount_actions"] xl:grid-cols-[128px_minmax(0,1fr)_200px_184px_216px] xl:items-center xl:gap-x-6 xl:py-3.5',
        'transition-colors hover:bg-[#f6f7f5]',
      )}
    >
      <div className="[grid-area:name] min-w-0">
        <h3 id={nameId} title={item.name} className="line-clamp-2 text-base leading-6 font-semibold text-ink [overflow-wrap:anywhere]">
          {item.name}
        </h3>
        {(item.description || item.link) && (
          <p className="mt-1 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-5 text-body">
            {item.description && (
              <span title={item.description} className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">
                {item.description}
              </span>
            )}
            {item.link && (
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-6 items-center gap-1 rounded-sm font-semibold whitespace-nowrap text-ink-deep underline decoration-1 underline-offset-[3px] hover:decoration-2"
              >
                Product page
                <ExternalLinkIcon aria-hidden="true" className="size-3.5" />
                <span className="sr-only">{` for ${item.name} (opens in a new tab)`}</span>
              </a>
            )}
          </p>
        )}
      </div>

      <div className="[grid-area:prio] self-center">
        <PriorityPill priority={item.priority} />
      </div>

      <div className="[grid-area:bar] flex min-w-0 items-center gap-3">
        <Progress
          value={item.percent}
          aria-label={`${item.name}: funded`}
          aria-valuetext={`${item.percent}% funded`}
          className="h-2 flex-1 bg-sage [&_[data-slot=progress-indicator]]:rounded-full [&_[data-slot=progress-indicator]]:bg-ink-deep"
        />
        {item.funded ? (
          <>
            <span className="inline-flex w-[84px] shrink-0 items-center justify-center gap-1 rounded-full bg-green-pale px-2.5 py-0.5 text-[13px] leading-5 font-semibold text-positive-deep">
              <CheckIcon aria-hidden="true" className="size-3.5" />
              Funded
            </span>
            <BoughtButton item={item} onBought={onBought} className="xl:hidden" />
          </>
        ) : (
          <span className="tabular w-[84px] shrink-0 text-right text-sm font-semibold text-ink">{item.percent}%</span>
        )}
      </div>

      <div className="[grid-area:amount] tabular flex flex-wrap justify-end gap-x-1 self-center text-right text-sm leading-5">
        <span className="font-semibold whitespace-nowrap text-ink">{formatMoney(item.saved)}</span>
        <span className="whitespace-nowrap text-body">of {formatMoney(item.price)}</span>
      </div>

      <div className="[grid-area:actions] flex items-center justify-end gap-1">
        {item.funded && <BoughtButton item={item} onBought={onBought} className="hidden xl:inline-flex" />}

        {/* Tablet and up: visible icon buttons */}
        <span className="hidden items-center gap-1 xl:inline-flex">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" className={iconBtn} aria-label={`Edit ${item.name}`} onClick={() => onEdit(item)}>
                <PencilIcon aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Edit</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className={cn(iconBtn, 'text-negative-deep hover:bg-[#fbe9ea] hover:text-negative-deep')}
                aria-label={`Delete ${item.name}`}
                onClick={() => onDelete(item)}
              >
                <Trash2Icon aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete</TooltipContent>
          </Tooltip>
        </span>

        {/* Phones and tablets: one menu */}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className={cn(iconBtn, 'xl:hidden')} aria-label={`More actions for ${item.name}`}>
              <MoreHorizontalIcon aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44 rounded-xl p-1.5">
            <DropdownMenuItem className="min-h-11 rounded-lg text-[15px]" onSelect={() => onEdit(item)}>
              <PencilIcon aria-hidden="true" /> Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" className="min-h-11 rounded-lg text-[15px]" onSelect={() => onDelete(item)}>
              <Trash2Icon aria-hidden="true" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  )
}

function BoughtButton({ item, onBought, className }: Pick<Props, 'item' | 'onBought'> & { className?: string }) {
  return (
    <Button
      variant="outline"
      className={cn(pillSm, tertiary, 'px-3.5', className)}
      aria-label={`Mark bought: ${item.name}`}
      onClick={() => onBought(item)}
    >
      <ShoppingBagIcon aria-hidden="true" />
      Mark bought
    </Button>
  )
}
