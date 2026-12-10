/**
 * Imports
 */
// Components
import LabelDefault from '@/components/LabelDefault';
import { ChevronDownIcon } from '@heroicons/react/16/solid';

// React
import { UseFormRegisterReturn } from 'react-hook-form';
import { useId } from 'react';

// Types
import type { OptionType } from '@/types/OptionType';

// Utils
import { FIELD_CLASSES } from '@/utils/getInputErrorClasses';

interface SelectPriorityProps<T extends string> {
  label: string;
  options: OptionType[];
  isRequired?: boolean;
  extraClasses?: string;
  register?: UseFormRegisterReturn<T>;
}

export default function SelectPriority<T extends string>({
  label,
  options,
  register,
  isRequired = false,
  extraClasses = '',
}: SelectPriorityProps<T>) {
  const selectId = useId();

  return (
    <div className={extraClasses}>
      <LabelDefault id={selectId} name={label} isRequired={isRequired} />
      <div className="relative">
        <select id={selectId} className={`${FIELD_CLASSES} border-fieldBorder appearance-none pr-9`} {...register}>
          {options.map(({ label: optionLabel, value }) => (
            <option key={value} value={value}>{optionLabel}</option>
          ))}
        </select>
        <ChevronDownIcon className="size-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
      </div>
    </div>
  );
}
