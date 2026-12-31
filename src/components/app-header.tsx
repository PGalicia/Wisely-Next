import { useRef } from 'react'
import { AlertCircleIcon, ChevronDownIcon, DownloadIcon, EllipsisIcon, Loader2Icon, LogInIcon, LogOutIcon, RotateCwIcon, UploadIcon, UserRoundIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { AuthProblem, WishlistRepository } from '@/lib/repository'
import type { SaveState } from '@/lib/save-queue'
import { cn } from '@/lib/utils'
import { Logo } from './logo'
import { pillSm, tertiary } from './styles'

interface HeaderAccount {
  name: string
  email?: string
  onSignOut: () => void
}

interface AppHeaderProps {
  demo: boolean
  storage: WishlistRepository['storage']
  /** False while the list loads or after it failed to load: there is nothing saved to report yet. */
  listReady: boolean
  saveState: SaveState
  /** Why the last save was turned away, when it was an auth problem. */
  saveProblem: AuthProblem | null
  onRetrySave: () => void
  onSignInAgain: () => void
  signingIn: boolean
  /** The signed-in user (API mode). Backup actions then live in the account menu. */
  account?: HeaderAccount
  /** Backup actions; absent while the list is still loading. */
  onExport?: () => void
  onImportFile?: (file: File) => void
}

const itemClass = 'min-h-11 rounded-lg text-[15px]'

function SaveStatus({
  storage,
  saveState,
  saveProblem,
  onRetrySave,
  onSignInAgain,
  signingIn,
}: Pick<AppHeaderProps, 'storage' | 'saveState' | 'saveProblem' | 'onRetrySave' | 'onSignInAgain' | 'signingIn'>) {
  if (saveState.status === 'error') {
    const label = saveProblem === 'session' ? 'Sign-in expired' : 'Changes not saved'
    return (
      <div className="flex items-center gap-2">
        <p role="status" className="inline-flex items-center gap-1.5 text-sm leading-5 font-semibold text-negative-deep">
          <AlertCircleIcon aria-hidden="true" className="size-4 shrink-0" />
          <span className="max-sm:sr-only">
            {label}
            <span className="sr-only">: {saveState.message} Your changes are not saved yet.</span>
          </span>
        </p>
        {saveProblem === 'session' ? (
          <Button variant="outline" className={cn(pillSm, tertiary)} onClick={onSignInAgain} disabled={signingIn} aria-busy={signingIn || undefined}>
            {signingIn ? <Loader2Icon aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <LogInIcon aria-hidden="true" />}
            {signingIn ? 'Signing in…' : 'Sign in again'}
          </Button>
        ) : saveProblem === null ? (
          <Button variant="outline" className={cn(pillSm, tertiary)} onClick={onRetrySave}>
            <RotateCwIcon aria-hidden="true" /> Retry
          </Button>
        ) : null}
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

export function AppHeader({ demo, storage, listReady, saveState, saveProblem, onRetrySave, onSignInAgain, signingIn, account, onExport, onImportFile }: AppHeaderProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const backup = onExport && onImportFile

  const backupItems = backup && (
    <>
      <DropdownMenuItem className={itemClass} onSelect={onExport}>
        <DownloadIcon aria-hidden="true" /> Export list (.json)
      </DropdownMenuItem>
      <DropdownMenuItem className={itemClass} onSelect={() => fileRef.current?.click()}>
        <UploadIcon aria-hidden="true" /> Import list…
      </DropdownMenuItem>
    </>
  )

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 md:px-6">
        <Logo />

        {demo ? (
          <div className="flex items-center gap-3">
            <p className="hidden text-sm leading-5 text-body sm:block">Demo: changes reset when you reload</p>
            <Button asChild variant="outline" className={cn(pillSm, tertiary)}>
              <a href="/">Use your own list</a>
            </Button>
          </div>
        ) : (
          <div className="flex min-w-0 items-center gap-3">
            {(listReady || saveState.status === 'error') && <SaveStatus
              storage={storage}
              saveState={saveState}
              saveProblem={saveProblem}
              onRetrySave={onRetrySave}
              onSignInAgain={onSignInAgain}
              signingIn={signingIn}
            />}
            {account ? (
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className={cn(pillSm, tertiary, 'min-w-0 pl-1.5 max-sm:pr-2.5')}>
                    <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-pale text-ink-deep md:size-7">
                      <UserRoundIcon className="size-4" />
                    </span>
                    {/* The visible name is the button's name; phones show only the icon but still announce it. */}
                    <span className="max-w-[16ch] truncate max-sm:sr-only">{account.name}</span>
                    <span className="sr-only">, account menu</span>
                    <ChevronDownIcon aria-hidden="true" className="size-4 shrink-0" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 max-w-[calc(100vw-2rem)] rounded-xl p-1.5">
                  <DropdownMenuLabel className="px-2 py-2 font-normal">
                    <span className="block truncate text-[15px] leading-6 font-semibold text-ink">{account.name}</span>
                    {account.email && <span className="block truncate text-sm leading-5 text-body">{account.email}</span>}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {backupItems}
                  {backupItems && <DropdownMenuSeparator />}
                  <DropdownMenuItem className={itemClass} onSelect={account.onSignOut}>
                    <LogOutIcon aria-hidden="true" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              backup && (
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className={cn(pillSm, tertiary)}>
                      <EllipsisIcon aria-hidden="true" /> Backup
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-52 rounded-xl p-1.5">
                    {backupItems}
                  </DropdownMenuContent>
                </DropdownMenu>
              )
            )}
            {onImportFile && (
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
            )}
          </div>
        )}
      </div>
    </header>
  )
}
