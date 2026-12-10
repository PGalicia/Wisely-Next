/**
 * Imports
 */
// Apollo
import { FetchResult, useMutation } from '@apollo/client';

// Components
import ButtonDefault from '@/components/ButtonDefault';
import InputNumber from '@/components/InputNumber';
import InputDefault from '@/components/InputDefault';
import ModalDefault from '@/components/ModalDefault';
import SelectPriority from '@/components/SelectPriority';
import TextAreaDefault from '@/components/TextAreaDefault';

// Constants
import {
  ADD_WISHLIST,
  MUTATION_NAME_CREATE_WISHLIST,
  UPDATE_WISHLIST,
  MUTATION_NAME_UPDATE_WISHLIST
} from '@/constants/GraphQLQueries';
import { DEFAULT_PRIORITY, PRIORITY_OPTIONS } from '@/constants/priorities';

// React
import { useState } from 'react';
import { useForm } from 'react-hook-form';

// Redux
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/redux/store';
import { closeAddItemModal } from '@/redux/features/modalSlice';
import { addWishlist, updateWishlist } from '@/redux/features/wishlistSlice';
import { showToast } from '@/redux/features/toastSlice';

// Types
import type { updateWishlistMutationType, createWishlistMutationType } from '@/types/WishlistMutationType';

// Utils
import stringToValidURL from '@/utils/stringToValidURL';

// Zod
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

/**
 * Form type
 */
const noOuterSpaces = (field: string) => (value: string) => !/^\s|\s$/.test(value) || `${field} can't start or end with a space.`;

const schema = z.object({
  name: z.string()
    .min(1, { message: 'Enter a name for the item.' })
    .min(5, { message: 'Use at least 5 characters for the name.' })
    .refine(value => noOuterSpaces('The name')(value) === true, { message: "The name can't start or end with a space." }),
  price: z.string()
    .refine(value => /^[0-9]+(\.[0-9]{1,2})?$/.test(value.replace(/[$,]/g, '')), {
      message: 'Enter the price as a number, like 59.99.',
    }),
  url: z.string()
    .trim()
    .refine(value => value === '' || /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(value) || /^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}(\/.*)?$/.test(value), {
      message: 'Enter a web address, like example.com/item.',
    })
    .optional(),
  priority: z.number().min(1).max(5),
  description: z.string()
    .refine(value => !/^\s|\s$/.test(value), { message: "The description can't start or end with a space." })
    .optional(),
});
type AddEditWishlistFormInputs = z.infer<typeof schema>;

export default function ModalAddEditItem() {
  const target = useSelector((state: RootState) => state.modalReducer.targetWishlist);
  const isOnDemo = useSelector((state: RootState) => state.wishlistReducer.isOnDemo);
  const isOnEditMode = !!target.id;
  const dispatch = useDispatch<AppDispatch>();
  const [submitError, setSubmitError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AddEditWishlistFormInputs>({
    defaultValues: {
      name: target.itemName || '',
      price: target.targetAmount?.toString() ?? '',
      url: target.itemLink || '',
      priority: target.priority ?? DEFAULT_PRIORITY,
      description: target.itemDescription || '',
    },
    resolver: zodResolver(schema),
    mode: 'onSubmit',
    reValidateMode: 'onBlur',
  });

  const [createWishlistMutation] = useMutation<createWishlistMutationType>(ADD_WISHLIST);
  const [updateWishlistMutation] = useMutation<updateWishlistMutationType>(UPDATE_WISHLIST);

  function onCloseClick() {
    dispatch(closeAddItemModal());
  }

  async function onFormSubmit(data: AddEditWishlistFormInputs) {
    setSubmitError('');
    const vars = {
      itemName: data.name,
      itemLink: stringToValidURL(data.url || '') && data.url ? stringToValidURL(data.url) as string : '',
      itemDescription: data.description || '',
      priority: data.priority,
      targetAmount: parseFloat(data.price.replace(/[$,]/g, '')),
    };

    try {
      if (isOnDemo) {
        if (isOnEditMode) dispatch(updateWishlist({ id: target.id, ...vars }));
        else dispatch(addWishlist({ id: Date.now().toString(), ...vars, currentAmount: 0 }));
      } else if (isOnEditMode) {
        const result: FetchResult<updateWishlistMutationType> = await updateWishlistMutation({ variables: { id: target.id, isComplete: false, ...vars } });
        if (result.data) dispatch(updateWishlist(result.data[MUTATION_NAME_UPDATE_WISHLIST]));
      } else {
        const result: FetchResult<createWishlistMutationType> = await createWishlistMutation({ variables: vars });
        if (result.data) dispatch(addWishlist({ ...result.data[MUTATION_NAME_CREATE_WISHLIST], currentAmount: 0 }));
      }
      dispatch(showToast({ message: isOnEditMode ? `Saved changes to “${vars.itemName}”.` : `Added “${vars.itemName}”.` }));
      onCloseClick();
    } catch {
      // Keep the dialog and the user's input; say what failed
      setSubmitError(`Couldn't ${isOnEditMode ? 'save your changes' : 'add the item'}. Check your connection and try again.`);
    }
  }

  return (
    <ModalDefault onCloseClick={onCloseClick} isFull={true} modalTitle={isOnEditMode ? 'Edit item' : 'Add an item'}>
      <form className="px-5 flex flex-col gap-4 pb-28 md:pb-5" onSubmit={handleSubmit(onFormSubmit)} noValidate>
        <InputDefault
          label="Name"
          register={register('name')}
          isRequired={true}
          placeholder="e.g. Noise-cancelling headphones"
          isErrorShowing={!!errors.name}
          errorMessage={errors.name?.message}
        />

        <InputNumber
          label="Target price ($)"
          register={register('price')}
          isRequired={true}
          placeholder="e.g. 59.99"
          isErrorShowing={!!errors.price}
          errorMessage={errors.price?.message}
        />

        <InputDefault
          label="Item link"
          inputMode="url"
          placeholder="e.g. example.com/item"
          hint="Optional. Where to buy it."
          register={register('url')}
          isErrorShowing={!!errors.url}
          errorMessage={errors.url?.message}
        />

        <SelectPriority label="Priority" options={PRIORITY_OPTIONS} register={register('priority', { valueAsNumber: true })} />

        <TextAreaDefault
          label="Description"
          register={register('description')}
          initialLength={target.itemDescription?.length ?? 0}
          isErrorShowing={!!errors.description}
          errorMessage={errors.description?.message}
        />

        {submitError && <p role="alert" className="text-danger font-medium">{submitError}</p>}

        <div className="fixed md:static inset-x-0 bottom-0 p-4 md:p-0 bg-offWhite border-t md:border-t-0 border-black flex flex-col-reverse md:flex-row md:justify-end gap-2" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
          <ButtonDefault buttonText="Cancel" isSecondary={true} onClick={onCloseClick} extraClasses="md:w-auto" />
          <ButtonDefault type="submit" buttonText={isOnEditMode ? 'Save changes' : 'Add item'} isLoading={isSubmitting} extraClasses="md:w-auto" />
        </div>
      </form>
    </ModalDefault>
  );
}
