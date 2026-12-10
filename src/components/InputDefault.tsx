/**
 * Imports
 */
// Components
import LabelDefault from '@/components/LabelDefault';
import InputError from '@/components/InputError';

// React
import { useId } from 'react';
import { UseFormRegisterReturn } from 'react-hook-form';

// Utils
import getInputErrorClasses, { FIELD_CLASSES } from '@/utils/getInputErrorClasses';

interface InputDefaultProps<T extends string> {
  label: string;
  inputType?: 'text' | 'url',
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  placeholder?: string;
  autoComplete?: string;
  hint?: string;
  isErrorShowing?: boolean;
  errorMessage?: string;
  isRequired?: boolean;
  extraClasses?: string;
  register?: UseFormRegisterReturn<T>;
}

export default function InputDefault<T extends string>({
  label,
  inputType = 'text',
  inputMode,
  placeholder,
  autoComplete = 'off',
  hint,
  isErrorShowing = false,
  errorMessage = '',
  isRequired = false,
  extraClasses = '',
  register
}: InputDefaultProps<T>) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const describedBy = [hint ? hintId : '', isErrorShowing ? errorId : ''].filter(Boolean).join(' ') || undefined;

  return (
    <div className={extraClasses}>
      <LabelDefault id={inputId} name={label} isRequired={isRequired} />
      {hint && <p id={hintId} className="text-xs text-black/65 mb-1">{hint}</p>}

      <input
        type={inputType}
        id={inputId}
        inputMode={inputMode}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={isErrorShowing || undefined}
        aria-describedby={describedBy}
        aria-required={isRequired || undefined}
        className={`${FIELD_CLASSES} ${getInputErrorClasses(isErrorShowing)}`}
        {...register}
      />

      {isErrorShowing && <InputError id={errorId} message={errorMessage} />}
    </div>
  );
}
