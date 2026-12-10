/**
 * Imports
 */
// Components
import { PlusIcon } from '@heroicons/react/16/solid';

interface ButtonAddProps {
  buttonText: string;
  onClick: () => void;
}

// Primary action, placed in the Wishlist header (it used to float over the list on phones).
export default function ButtonAdd({ buttonText, onClick }: ButtonAddProps) {
  return (
    <button
      type="button"
      className="shrink-0 min-h-11 bg-purpleAccent font-bold px-4 rounded-xl flex gap-2 items-center transition-colors duration-150 hover:text-purpleAccent hover:bg-black active:scale-[0.98]"
      onClick={onClick}
    >
      <PlusIcon className="size-5" aria-hidden="true" />
      <span>{buttonText}</span>
    </button>
  );
}
