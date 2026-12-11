import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

/** DESIGN.md text-input: white, 1px ink border, 12px radius. 16px text everywhere so iOS never zooms. */
export const inputClass =
  'h-12 md:h-11 rounded-xl border-ink bg-card px-4 text-base md:text-base text-ink placeholder:text-body focus-visible:border-ink-deep focus-visible:ring-0 aria-invalid:border-destructive aria-invalid:ring-0'

interface FieldProps {
  id: string
  label: string
  optional?: boolean
  hint?: ReactNode
  error?: string
  counter?: ReactNode
  children: ReactNode
  className?: string
}

export function Field({ id, label, optional, hint, error, counter, children, className }: FieldProps) {
  return (
    <div className={cn('grid gap-2', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id} className="text-sm leading-5 font-semibold text-ink">
          {label}
          {optional && <span className="font-normal text-body">(optional)</span>}
        </Label>
        {counter}
      </div>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[13px] leading-5 text-body">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-[13px] leading-5 font-semibold text-negative-deep">
          {error}
        </p>
      )}
    </div>
  )
}

export const describedBy = (id: string, error?: string, hasHint?: boolean) =>
  error ? `${id}-error` : hasHint ? `${id}-hint` : undefined
