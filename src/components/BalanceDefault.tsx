/**
 * Imports
 */
// Components
import { PencilSquareIcon } from '@heroicons/react/24/outline';

// Redux
import { AppDispatch } from '@/redux/store';
import { useDispatch } from 'react-redux';
import { openEditBudgetModal } from '@/redux/features/modalSlice';

// Utils
import { formatBudget } from '@/utils/formatMoney';

interface BalanceDefaultProps {
  balance: number;
  fundedCount: number;
  itemCount: number;
}

export default function BalanceDefault({ balance, fundedCount, itemCount }: BalanceDefaultProps) {
  const dispatch = useDispatch<AppDispatch>();

  return (
    <section aria-labelledby="budget-heading" className="p-4 rounded-2xl mb-8 bg-budget flex justify-between items-start gap-4">
      <div className="min-w-0">
        <h2 id="budget-heading" className="text-sm uppercase font-mono">Available budget</h2>
        <p className={`font-bold tabular-nums [overflow-wrap:anywhere] ${formatBudget(balance).length > 9 ? 'text-3xl sm:text-5xl' : 'text-4xl sm:text-5xl'}`}>{formatBudget(balance)}</p>
        <p className="text-sm mt-1">
          {itemCount > 0
            ? `Covers ${fundedCount} of ${itemCount} ${itemCount === 1 ? 'item' : 'items'} in full`
            : 'Add items to see what it covers'}
        </p>
      </div>

      <button
        type="button"
        aria-label="Edit budget"
        title="Edit budget"
        data-focus-fallback
        className="shrink-0 size-11 grid place-items-center border border-black bg-white rounded-md transition-colors duration-150 hover:bg-white/60"
        onClick={() => dispatch(openEditBudgetModal())}
      >
        <PencilSquareIcon className="size-5" aria-hidden="true" />
      </button>
    </section>
  );
}
