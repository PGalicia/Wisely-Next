'use client';
/**
 * Imports
 */
// Components
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import BalanceDefault from '@/components/BalanceDefault';
import ButtonAdd from '@/components/ButtonAdd';
import ButtonDefault from '@/components/ButtonDefault';
import ModalCollection from '@/components/ModalCollection';
import Toast from '@/components/Toast';
import WishlistItem from '@/components/WishlistItem';

// Redux
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/redux/store';
import { openAddItemModal } from '@/redux/features/modalSlice';

// Types
import type { WishlistType } from '@/types/WishlistType';

interface WishlistScreenProps {
  status: 'loading' | 'error' | 'ready';
  onRetry?: () => void;
}

function SkeletonCard() {
  return (
    <li className="rounded-2xl border border-black bg-white p-4 flex justify-between gap-4">
      <div className="flex flex-col gap-2 w-2/3">
        <div className="h-4 rounded bg-black/10 u-skeleton w-3/4" />
        <div className="h-3 rounded bg-black/10 u-skeleton w-1/3" />
        <div className="h-5 rounded-full bg-black/10 u-skeleton w-20 mt-1" />
      </div>
      <div className="size-14 rounded-full bg-black/10 u-skeleton" />
    </li>
  );
}

// The one screen shared by the demo and the signed-in home page.
export default function WishlistScreen({ status, onRetry }: WishlistScreenProps) {
  const dispatch = useDispatch<AppDispatch>();
  const wishlists = useSelector((state: RootState) => state.wishlistReducer.wishlists);
  const budget = useSelector((state: RootState) => state.wishlistReducer.budget);
  const fundedCount = wishlists.filter(w => (w.currentAmount ?? 0) >= w.targetAmount).length;

  function onAddNewItemClick() {
    dispatch(openAddItemModal());
  }

  return (
    <main className="px-5 pt-6 pb-28">
      {status === 'ready' && <BalanceDefault balance={Math.max(budget, 0)} fundedCount={fundedCount} itemCount={wishlists.length} />}
      {status === 'loading' && <div aria-hidden="true" className="h-[124px] rounded-2xl mb-8 bg-budget/40 u-skeleton" />}
      {status === 'error' && (
        <section aria-label="Available budget" className="h-[124px] p-4 rounded-2xl mb-8 bg-budget/40">
          <p className="text-sm uppercase font-mono">Available budget</p>
          <p className="font-bold text-2xl mt-2">Budget unavailable</p>
        </section>
      )}

      <div className="flex justify-between items-center gap-4 mb-4">
        <div className="flex items-baseline gap-2 min-w-0">
          <h1 className="uppercase font-mono font-black text-xl">Wishlist</h1>
          {status === 'ready' && wishlists.length > 0 && (
            <span className="text-sm text-black/65 font-mono tabular-nums">{wishlists.length} {wishlists.length === 1 ? 'item' : 'items'}</span>
          )}
        </div>
        {status === 'ready' && wishlists.length > 0 && <ButtonAdd buttonText="Add item" onClick={onAddNewItemClick} />}
      </div>

      {status === 'loading' && (
        <>
          <p className="sr-only">Loading your wishlist…</p>
          <ul aria-busy="true" aria-label="Loading your wishlist" className="flex flex-col gap-4">
            <SkeletonCard /><SkeletonCard /><SkeletonCard />
          </ul>
        </>
      )}

      {status === 'error' && (
        <div role="alert" className="rounded-2xl border border-black border-l-8 border-l-danger bg-white p-4 flex flex-col items-start gap-4">
          <div className="flex gap-2 items-start">
            <ExclamationTriangleIcon className="size-6 text-danger shrink-0 mt-0.5" aria-hidden="true" />
            <div>
            <h2 className="font-black text-lg">Couldn&apos;t load your wishlist</h2>
            <p className="text-black/65">Something went wrong reaching Wisely. Your items are safe; try again in a moment.</p>
            </div>
          </div>
          {onRetry && <ButtonDefault buttonText="Retry" onClick={onRetry} />}
        </div>
      )}

      {status === 'ready' && wishlists.length === 0 && (
        <div className="rounded-2xl border border-dashed border-black bg-white p-4 flex flex-col items-start gap-3">
          <h2 className="font-black text-lg">Your wishlist is empty</h2>
          <p className="text-black/65">Add the things you&apos;re saving for and Wisely will split your budget across them, highest priority first.</p>
          <ButtonAdd buttonText="Add your first item" onClick={onAddNewItemClick} />
        </div>
      )}

      {status === 'ready' && wishlists.length > 0 && (
        <ul className="flex flex-col gap-4">
          {wishlists.map((wishlist: WishlistType) => <WishlistItem key={wishlist.id} wishlist={wishlist} />)}
        </ul>
      )}

      <ModalCollection />
      <Toast />
    </main>
  );
}
