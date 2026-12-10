/**
 * Imports
 */
// Components
import LabelDefault from '@/components/LabelDefault';
import InputError from '@/components/InputError';

// React
import { useId, useState } from 'react';
import { UseFormRegisterReturn } from 'react-hook-form';

// Utils
import getInputErrorClasses, { FIELD_CLASSES } from '@/utils/getInputErrorClasses';

interface TextAreaDefaultProps<T extends string> {
  label: string;
  isErrorShowing?: boolean;
  errorMessage?: string;
  isRequired?: boolean;
  extraClasses?: string;
  maxLength?: number;
  initialLength?: number;
  register?: UseFormRegisterReturn<T>;
}

export default function TextAreaDefault<T extends string>({
  label,
  isErrorShowing = false,
  errorMessage = '',
  isRequired = false,
  extraClasses = '',
  maxLength = 100,
  initialLength = 0,
  register,
}: TextAreaDefaultProps<T>) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const countId = `${inputId}-count`;
  const [inputLength, setInputLength] = useState(initialLength);

  // Keep react-hook-form's onChange (it was being replaced, so the description never saved)
  function onTextAreaInputChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    setInputLength(event.target.value.length);
    register?.onChange(event);
  }

  return (
    <div className={extraClasses}>
      <div className="flex justify-between items-baseline gap-2">
        <LabelDefault id={inputId} name={label} isRequired={isRequired} />
        <span id={countId} className="text-xs text-black/65 font-mono tabular-nums">{inputLength}/{maxLength}</span>
      </div>

      <textarea
        id={inputId}
        maxLength={maxLength}
        aria-invalid={isErrorShowing || undefined}
        aria-describedby={[countId, isErrorShowing ? errorId : ''].filter(Boolean).join(' ')}
        className={`${FIELD_CLASSES} min-h-24 ${getInputErrorClasses(isErrorShowing)}`}
        {...register}
        onChange={onTextAreaInputChange}
      />

      {isErrorShowing && <InputError id={errorId} message={errorMessage} />}
    </div>
  );
}
