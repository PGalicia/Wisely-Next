import { useRef } from 'react'
import { AlertCircleIcon, DownloadIcon, EllipsisIcon, RotateCwIcon, UploadIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { WishlistRepository } from '@/lib/repository'
import type { SaveState } from '@/lib/save-queue'
import { cn } from '@/lib/utils'
import { pillSm, tertiary } from './styles'

interface AppHeaderProps {
  demo: boolean
  storage: WishlistRepository['storage']
  saveState: SaveState
  onRetrySave: () => void
  /** Backup actions; absent while the list is still loading. */
  onExport?: () => void
  onImportFile?: (file: File) => void
}

function SaveStatus({ storage, saveState, onRetrySave }: Pick<AppHeaderProps, 'storage' | 'saveState' | 'onRetrySave'>) {
  if (saveState.status === 'error') {
    return (
      <div className="flex items-center gap-2">
        <p role="status" className="inline-flex items-center gap-1.5 text-sm leading-5 font-semibold text-negative-deep">
          <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0" />
          <span className="max-sm:sr-only">
            Changes not saved<span className="sr-only">: {saveState.message}</span>
          </span>
        </p>
        <Button variant="outline" className={cn(pillSm, tertiary)} onClick={onRetrySave}>
          <RotateCwIcon aria-hidden="true" /> Retry
        </Button>
      </div>
    )
  }
  const text =
    saveState.status === 'saving' ? 'Saving…' : storage === 'server' ? 'Saved to your Wisely server' : 'Saved in this browser'
  return (
    <p role="status" className="hidden text-sm leading-5 text-body sm:block">
      {text}
    </p>
  )
}

export function AppHeader({ demo, storage, saveState, onRetrySave, onExport, onImportFile }: AppHeaderProps) {
  const fileRef = useRef<HTMLInputElement>(null)

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 md:px-6">
        <a href="/" className="inline-flex items-center gap-2.5 rounded-lg text-ink">
          <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="9" fill="#0e0f0c" />
            <path d="M8 11l3.2 10h1.6L16 13.5 19.2 21h1.6L24 11" fill="none" stroke="#9fe870" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-xl leading-7 font-black tracking-[-0.02em]">Wisely</span>
        </a>

        {demo ? (
          <div className="flex items-center gap-3">
            <p className="hidden text-sm leading-5 text-body sm:block">Demo: changes reset when you reload</p>
            <Button asChild variant="outline" className={cn(pillSm, tertiary)}>
              <a href="/">Use your own list</a>
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <SaveStatus storage={storage} saveState={saveState} onRetrySave={onRetrySave} />
            {onExport && onImportFile && (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className={cn(pillSm, tertiary)}>
                      <EllipsisIcon aria-hidden="true" /> Backup
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-52 rounded-xl p-1.5">
                    <DropdownMenuItem className="min-h-11 rounded-lg text-[15px]" onSelect={onExport}>
                      <DownloadIcon aria-hidden="true" /> Export list (.json)
                    </DropdownMenuItem>
                    <DropdownMenuItem className="min-h-11 rounded-lg text-[15px]" onSelect={() => fileRef.current?.click()}>
                      <UploadIcon aria-hidden="true" /> Import list…
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json,.json"
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={e => {
                    const file = e.target.files?.[0]
                    e.target.value = ''
                    if (file) onImportFile(file)
                  }}
                />
              </>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
