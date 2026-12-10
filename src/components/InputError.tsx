/**
 * Imports
 */
// Components
import { ExclamationTriangleIcon } from '@heroicons/react/16/solid';

interface InputErrorProps {
  id: string;
  message?: string;
}

export default function InputError({ id, message = '' }: InputErrorProps) {
  return (
    <p id={id} className="text-xs mt-1 text-danger flex items-start gap-1">
      <ExclamationTriangleIcon className="size-3 mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message || 'This field is required.'}</span>
    </p>
  );
}
