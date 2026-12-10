/**
 * Imports
 */
// Apollo
import { FetchResult, useMutation } from '@apollo/client';

// Components
import { CheckIcon } from '@heroicons/react/20/solid';
import LinkDefault from '@/components/LinkDefault';

// Constants
import { UPDATE_WISHLIST, MUTATION_NAME_UPDATE_WISHLIST } from '@/constants/GraphQLQueries';
import { PRIORITY_COLORS, priorityLabel } from '@/constants/priorities';

// Redux
import { useDispatch, useSelector } from 'react-redux';
import { openDeleteConfirmationModal, openEditItemModal } from '@/redux/features/modalSlice';
import { removeWishlist } from '@/redux/features/wishlistSlice';
import { showToast } from '@/redux/features/toastSlice';

// Types
import type { WishlistType } from '@/types/WishlistType';
import type { updateWishlistMutationType } from '@/types/WishlistMutationType';
import type { AppDispatch, RootState } from '@/redux/store';

// Utils
import formatMoney from '@/utils/formatMoney';
import stringToValidURL from '@/utils/stringToValidURL';

function PriorityPill({ priority }: { priority: number }) {
  return (
    <span className="inline-block rounded-full px-2 py-0.5 text-xs" style={{ backgroundColor: PRIORITY_COLORS[priority] ?? PRIORITY_COLORS[3] }}>
      {priorityLabel(priority)}<span className="sr-only"> priority</span>
    </span>
  );
}

function CircularProgressBar({ percentage, label }: { percentage: number; label: string }) {
  const pct = Math.min(100, Math.max(0, percentage));
  const size = 56;
  const half = size / 2;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI * 2;
  const dash = (pct * circumference) / 100;
  const color = pct === 100 ? '#5CD66A' : '#1C1C1C';
  const circle = { cx: half, cy: half, strokeWidth, r: radius, fill: 'none', strokeLinecap: 'round' as const };

  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label} className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle {...circle} stroke="#94A3B8" />
        {pct > 0 && (
          <circle {...circle} stroke={color} style={{ transformOrigin: `${half}px ${half}px`, strokeDasharray: `${dash} ${circumference - dash}`, transition: 'stroke-dasharray 200ms ease-out' }} className="-rotate-90" />
        )}
      </svg>
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-mono font-bold text-xs tabular-nums">{pct}%</span>
    </div>
  );
}

export default function WishlistItem({ wishlist }: { wishlist: WishlistType }) {
  const dispatch = useDispatch<AppDispatch>();
  const isOnDemo = useSelector((state: RootState) => state.wishlistReducer.isOnDemo);
  const [updateWishlist] = useMutation<updateWishlistMutationType>(UPDATE_WISHLIST);

  const { id, itemName, itemLink, itemDescription, priority = 3, targetAmount, currentAmount = 0 } = wishlist;
  const percentage = targetAmount > 0 ? Math.min(100, Math.floor((currentAmount / targetAmount) * 100)) : 100;
  const isFunded = targetAmount > 0 ? currentAmount >= targetAmount : true;
  const url = itemLink ? stringToValidURL(itemLink) : null;

  async function onBoughtClick() {
    if (!isOnDemo) {
      try {
        const result: FetchResult<updateWishlistMutationType> = await updateWishlist({
          variables: { id, itemName, itemLink, itemDescription, priority, targetAmount, isComplete: true },
        });
        if (!result.data) throw new Error('no data');
        dispatch(removeWishlist(result.data[MUTATION_NAME_UPDATE_WISHLIST].id));
      } catch {
        dispatch(showToast({ message: `Couldn't mark “${itemName}” as bought. Try again.` }));
        return;
      }
    } else {
      dispatch(removeWishlist(id));
    }
    dispatch(showToast({ message: `Marked “${itemName}” as bought.`, restoreItem: wishlist }));
  }

  return (
    <li className="rounded-2xl border border-black bg-white">
      <article className="p-4 flex flex-col gap-3">
        <div className="flex gap-4 justify-between items-start">
          <div className="flex flex-col gap-1 min-w-0">
            <h3 className="font-black break-words">{itemName}</h3>
            <p className="font-mono text-sm tabular-nums">
              <span className="font-bold">{formatMoney(currentAmount)}</span>
              <span className="text-black/65"> of {formatMoney(targetAmount)}</span>
            </p>
            <div className="mt-1"><PriorityPill priority={priority} /></div>
          </div>

          {isFunded ? (
            <button
              type="button"
              aria-label={`Mark ${itemName} as bought`}
              title="Fully funded. Mark as bought"
              onClick={onBoughtClick}
              className="shrink-0 size-14 rounded-full bg-funded grid place-items-center transition-transform duration-150 ease-out hover:scale-105 active:scale-95"
            >
              <CheckIcon className="size-8" aria-hidden="true" />
            </button>
          ) : (
            <CircularProgressBar percentage={percentage} label={`${itemName}: ${percentage}% funded`} />
          )}
        </div>

        {itemDescription && <p className="text-sm text-black/65 break-words -mt-1">{itemDescription}</p>}

        <div className="flex items-center justify-between gap-4 text-xs border-t border-black/15 pt-2">
          <div>
            {url && <LinkDefault linkText="View item ↗" url={url} isExternal={true} ariaLabel={`View item: ${itemName} (opens in a new tab)`} />}
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label={`Edit ${itemName}`} onClick={() => dispatch(openEditItemModal(wishlist))} className="min-h-11 md:min-h-8 px-3 rounded-lg border border-black bg-white font-bold transition-colors duration-150 hover:bg-black hover:text-white">Edit</button>
            <button type="button" aria-label={`Delete ${itemName}`} onClick={() => dispatch(openDeleteConfirmationModal(wishlist))} className="min-h-11 md:min-h-8 px-3 rounded-lg border border-danger text-danger bg-white font-bold transition-colors duration-150 hover:bg-danger hover:text-white">Delete</button>
          </div>
        </div>
      </article>
    </li>
  );
}
