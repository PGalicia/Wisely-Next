import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { AppHeader } from '@/components/app-header'
import { BudgetDialog } from '@/components/budget-dialog'
import { BudgetPanel } from '@/components/budget-panel'
import { ItemDialog } from '@/components/item-dialog'
import { Wishlist } from '@/components/wishlist'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { pickRepository } from '@/lib/dev-state'
import { isDemoPath, parseBackup, toBackup } from '@/lib/repository'
import { formatMoney } from '@/lib/money'
import type { AllocatedItem, Item } from '@/lib/types'
import { useWishlist } from '@/lib/use-wishlist'

const shortName = (n: string) => (n.length > 40 ? `${n.slice(0, 38)}…` : n)

export default function App() {
  const repo = useMemo(() => pickRepository(), [])
  const w = useWishlist(repo)
  const [itemDialog, setItemDialog] = useState<{ open: boolean; item: Item | null }>({ open: false, item: null })
  const [budgetOpen, setBudgetOpen] = useState(false)

  const loading = w.status !== 'ready'
  const demo = useMemo(() => isDemoPath(), [])

  // A failed save stays on screen until a save succeeds; edits stay on the page meanwhile.
  const { saveState, retrySave } = w
  const saveFailed = useRef(false)
  useEffect(() => {
    if (saveState.status === 'error') {
      saveFailed.current = true
      toast.error('Couldn’t save your changes', {
        id: 'save-error',
        description: `${saveState.message} Your changes are still on this page; keep it open and retry.`,
        duration: Infinity,
        action: { label: 'Retry', onClick: retrySave },
      })
    } else if (saveState.status === 'saved' && saveFailed.current) {
      saveFailed.current = false
      toast.dismiss('save-error')
      toast('Your changes are saved')
    }
  }, [saveState, retrySave])

  function handleExport() {
    if (!w.data) return
    const url = URL.createObjectURL(new Blob([toBackup(w.data)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `wisely-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast('Exported your list', { description: 'Keep the file somewhere safe; Import restores it.' })
  }

  async function handleImport(file: File) {
    try {
      const data = parseBackup(await file.text())
      const undo = w.replaceAll(data)
      toast(`Imported ${data.items.length} ${data.items.length === 1 ? 'item' : 'items'}`, {
        description: 'Your previous list was replaced.',
        action: { label: 'Undo', onClick: () => undo() },
        duration: 10000,
      })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Couldn’t read that file.')
    }
  }

  function handleDelete(item: AllocatedItem) {
    const undo = w.removeItem(item.id)
    toast(`Deleted “${shortName(item.name)}”`, {
      action: { label: 'Undo', onClick: () => undo() },
      duration: 8000,
    })
  }

  function handleBought(item: AllocatedItem) {
    const undo = w.removeItem(item.id)
    toast(`Marked “${shortName(item.name)}” as bought`, {
      description: 'It’s off your wishlist. Your budget now funds the next items.',
      action: { label: 'Undo', onClick: () => undo() },
      duration: 8000,
    })
  }

  return (
    <TooltipProvider delayDuration={300}>
      <AppHeader
        demo={demo}
        storage={repo.storage}
        saveState={saveState}
        onRetrySave={retrySave}
        onExport={w.status === 'ready' && !demo ? handleExport : undefined}
        onImportFile={w.status === 'ready' && !demo ? f => void handleImport(f) : undefined}
      />
      <main className="mx-auto max-w-[1200px] px-4 pt-6 pb-16 md:px-6 md:pt-8">
        <div className="mb-6">
          <h1 className="text-[28px] leading-[34px] font-black tracking-[-0.02em] text-ink md:text-[32px] md:leading-[38px]">
            {demo ? 'Try Wisely with sample items' : 'Your savings wishlist'}
          </h1>
          <p className="mt-2 max-w-[60ch] text-base leading-6 text-body">
            Your budget is split across your items, highest priority first. Fully funded items are ready to buy.
          </p>
        </div>

        <div className="grid gap-4 md:gap-6">
          <BudgetPanel
            budget={w.data?.budget ?? null}
            summary={w.summary}
            loading={loading}
            failed={w.status === 'error'}
            onEditBudget={() => setBudgetOpen(true)}
          />
          <Wishlist
            status={w.status}
            showSkeleton={w.showSkeleton}
            error={w.error}
            items={w.allocated}
            fundedCount={w.summary.fundedCount}
            onAdd={() => setItemDialog({ open: true, item: null })}
            onRetry={w.reload}
            onEdit={item => setItemDialog({ open: true, item })}
            onDelete={handleDelete}
            onBought={handleBought}
          />
        </div>
      </main>

      {w.data && (
        <>
          <ItemDialog
            open={itemDialog.open}
            onOpenChange={open => setItemDialog(s => ({ ...s, open }))}
            item={itemDialog.item}
            items={w.data.items}
            budget={w.data.budget.value}
            onSubmit={fields => {
              if (itemDialog.item) {
                w.updateItem(itemDialog.item.id, fields)
                toast(`Saved changes to “${shortName(fields.name)}”`)
              } else {
                w.addItem(fields)
                toast(`Added “${shortName(fields.name)}”`)
              }
              setItemDialog(s => ({ ...s, open: false }))
            }}
          />
          <BudgetDialog
            open={budgetOpen}
            onOpenChange={setBudgetOpen}
            budget={w.data.budget}
            onSubmit={b => {
              w.setBudget(b)
              setBudgetOpen(false)
              toast(`Budget set to ${formatMoney(b.value)}`)
            }}
          />
        </>
      )}
      <Toaster position="bottom-center" />
    </TooltipProvider>
  )
}
