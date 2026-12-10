/**
 * Imports
 */
// Apollo
import { FetchResult, useMutation } from '@apollo/client';

// Components
import ModalDefault from '@/components/ModalDefault';
import ButtonDefault from '@/components/ButtonDefault';

// Constants
import { REMOVE_WISHLIST, MUTATION_NAME_DELETE_WISHLIST } from '@/constants/GraphQLQueries';

// React
import { useId, useState } from 'react';

// Redux
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/redux/store';
import { closeDeleteConfirmationModal } from '@/redux/features/modalSlice';
import { removeWishlist } from '@/redux/features/wishlistSlice';
import { showToast } from '@/redux/features/toastSlice';

type removeWishlistMutationType = { [MUTATION_NAME_DELETE_WISHLIST]: { id: string } };

export default function ModalDeleteConfirmation() {
  const dispatch = useDispatch<AppDispatch>();
  const [removeWishlistMutation] = useMutation<removeWishlistMutationType>(REMOVE_WISHLIST);
  const targetWishlist = useSelector((state: RootState) => state.modalReducer.targetWishlist);
  const isOnDemo = useSelector((state: RootState) => state.wishlistReducer.isOnDemo);
  const descriptionId = useId();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  function onCloseClick() {
    dispatch(closeDeleteConfirmationModal());
  }

  async function onConfirmClick() {
    const name = targetWishlist.itemName;
    if (isOnDemo) {
      dispatch(removeWishlist(targetWishlist.id));
    } else {
      setIsDeleting(true);
      setError('');
      try {
        const result: FetchResult<removeWishlistMutationType> = await removeWishlistMutation({ variables: { id: targetWishlist.id } });
        if (result.data) dispatch(removeWishlist(result.data[MUTATION_NAME_DELETE_WISHLIST].id));
      } catch {
        setIsDeleting(false);
        setError("Couldn't delete the item. Try again.");
        return;
      }
    }
    dispatch(showToast({ message: `Deleted “${name}”.` }));
    onCloseClick();
  }

  return (
    <ModalDefault onCloseClick={onCloseClick} modalTitle="Delete item?" role="alertdialog" describedById={descriptionId}>
      <div className="px-5 pb-5 flex flex-col gap-6">
        <p id={descriptionId} className="break-words">
          <span className="font-bold">{targetWishlist.itemName}</span> will be removed from your wishlist. This can&apos;t be undone.
        </p>
        {error && <p role="alert" className="text-danger font-medium">{error}</p>}
        <div className="flex flex-col-reverse md:flex-row md:justify-end gap-2" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <ButtonDefault buttonText="Cancel" onClick={onCloseClick} isSecondary={true} />
          <ButtonDefault buttonText="Delete" onClick={onConfirmClick} isDanger={true} isLoading={isDeleting} />
        </div>
      </div>
    </ModalDefault>
  );
}
