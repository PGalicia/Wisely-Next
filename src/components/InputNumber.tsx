/**
 * Imports
 */
// Components
import InputDefault from '@/components/InputDefault';

// React
import { UseFormRegisterReturn } from 'react-hook-form';

interface InputNumberProps<T extends string> {
  label: string;
  placeholder?: string;
  hint?: string;
  isErrorShowing?: boolean;
  errorMessage?: string;
  isRequired?: boolean;
  extraClasses?: string;
  register?: UseFormRegisterReturn<T>;
}

// Money and percentages: a text field with a decimal keypad (type=number drops "1." and allows "e").
export default function InputNumber<T extends string>(props: InputNumberProps<T>) {
  return <InputDefault {...props} inputMode="decimal" />;
}
