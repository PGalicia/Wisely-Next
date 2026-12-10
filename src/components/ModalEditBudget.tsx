/**
 * Imports
 */
// Components
import ModalDefault from '@/components/ModalDefault';
import ButtonDefault from '@/components/ButtonDefault';
import InputNumber from '@/components/InputNumber';

// React
import { useForm } from 'react-hook-form';

// Redux
import { AppDispatch, RootState } from '@/redux/store';
import { useDispatch, useSelector } from 'react-redux';
import { closeEditBudgetModal } from '@/redux/features/modalSlice';
import { setBudget } from '@/redux/features/wishlistSlice';
import { showToast } from '@/redux/features/toastSlice';

// Utils
import formatMoney from '@/utils/formatMoney';

// Zod
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  budget: z.string()
    .refine(value => /^[0-9]+(\.[0-9]{1,2})?$/.test(value.replace(/[$,]/g, '')), {
      message: 'Enter an amount like 250 or 250.50.',
    }),
  percentage: z.string()
    .refine(value => /^[1-9][0-9]*$/.test(value), { message: 'Enter a whole number from 1 to 100.' })
    .refine(value => { const n = parseInt(value, 10); return n >= 1 && n <= 100; }, { message: 'Enter a whole number from 1 to 100.' }),
});
type EditBudgetFormInputs = z.infer<typeof schema>;

export default function ModalEditBudget() {
  const budget = useSelector((state: RootState) => state.wishlistReducer.budget);
  const dispatch = useDispatch<AppDispatch>();

  const { register, handleSubmit, formState: { errors } } = useForm<EditBudgetFormInputs>({
    defaultValues: { budget: Math.max(budget, 0).toString(), percentage: '100' },
    resolver: zodResolver(schema),
    reValidateMode: 'onBlur',
  });

  function onCloseClick() {
    dispatch(closeEditBudgetModal());
  }

  function onEditBudgetSubmit(data: EditBudgetFormInputs) {
    const amount = Number(data.budget.replace(/[$,]/g, ''));
    const next = Number((amount * (Number(data.percentage) / 100)).toFixed(2));
    dispatch(setBudget(next));
    dispatch(showToast({ message: `Budget set to ${formatMoney(next)}.` }));
    onCloseClick();
  }

  return (
    <ModalDefault modalTitle="Set budget" onCloseClick={onCloseClick}>
      <form className="flex flex-col gap-4 px-5 pb-5" onSubmit={handleSubmit(onEditBudgetSubmit)} noValidate>
        <InputNumber
          label="Budget ($)"
          register={register('budget')}
          isRequired={true}
          hint="Your spending money."
          isErrorShowing={!!errors.budget}
          errorMessage={errors.budget?.message}
        />

        <InputNumber
          label="Percent to spend (%)"
          register={register('percentage')}
          isRequired={true}
          hint="Wisely splits this share of the budget across your items."
          isErrorShowing={!!errors.percentage}
          errorMessage={errors.percentage?.message}
        />

        <div className="pt-2 flex flex-col-reverse md:flex-row md:justify-end gap-2" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <ButtonDefault buttonText="Cancel" onClick={onCloseClick} isSecondary={true} />
          <ButtonDefault buttonText="Save budget" type="submit" />
        </div>
      </form>
    </ModalDefault>
  );
}
