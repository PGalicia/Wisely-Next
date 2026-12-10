'use client';
/**
 * Imports
 */
// Apollo
import { useMutation } from '@apollo/client';

// Components
import { XMarkIcon } from '@heroicons/react/16/solid';

// Constants
import { UPDATE_WISHLIST } from '@/constants/GraphQLQueries';

// React
import { useEffect, useRef, useState } from 'react';

// Redux
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/redux/store';
import { hideToast, showToast } from '@/redux/features/toastSlice';
import { addWishlist } from '@/redux/features/wishlistSlice';

// Polite live region; stays 6s, pauses while hovered or focused, has Undo when an item can be restored.
export default function Toast() {
  const dispatch = useDispatch<AppDispatch>();
  const { message, restoreItem, key } = useSelector((state: RootState) => state.toastReducer);
  const isOnDemo = useSelector((state: RootState) => state.wishlistReducer.isOnDemo);
  const [updateWishlist] = useMutation(UPDATE_WISHLIST);
  const [isPaused, setIsPaused] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!message || isPaused) return;
    timer.current = setTimeout(() => dispatch(hideToast()), 6000);
    return () => clearTimeout(timer.current);
  }, [message, key, isPaused, dispatch]);

  async function onUndo() {
    if (!restoreItem) return;
    const item = restoreItem;
    if (!isOnDemo) {
      try {
        const { id, itemName, itemLink, itemDescription, priority, targetAmount } = item;
        await updateWishlist({ variables: { id, itemName, itemLink, itemDescription, priority, targetAmount, isComplete: false } });
      } catch {
        dispatch(showToast({ message: "Couldn't undo. Try again." }));
        return;
      }
    }
    dispatch(addWishlist(item));
    dispatch(showToast({ message: `“${item.itemName}” is back on your wishlist.` }));
  }

  return (
    <div aria-live="polite" role="status" className="fixed inset-x-0 bottom-0 z-[200] flex justify-center p-4 pointer-events-none" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
      {message && (
        <div
          key={key}
          className="pointer-events-auto u-slideUp max-w-[min(36rem,100%)] flex items-center gap-3 rounded-2xl bg-black text-white pl-4 pr-2 py-2 shadow-lg"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <p className="text-sm break-words min-w-0">{message}</p>
          {restoreItem && (
            <button type="button" onClick={onUndo} className="shrink-0 min-h-11 px-3 font-bold text-purpleAccent underline underline-offset-2 rounded-md hover:text-white">
              Undo
            </button>
          )}
          <button type="button" aria-label="Dismiss" onClick={() => dispatch(hideToast())} className="shrink-0 size-11 grid place-items-center rounded-md hover:bg-white/15">
            <XMarkIcon className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
