/**
 * Props typing
 */
interface ButtonDefaultProps {
  buttonText: string;
  onClick?: () => void;
  extraClasses?: string;
  isSecondary?: boolean;
  isDanger?: boolean;
  isDisabled?: boolean;
  isLoading?: boolean;
  type?: 'button' | 'submit';
  extraProperties?: React.ButtonHTMLAttributes<HTMLButtonElement>;
}

export default function ButtonDefault({
  buttonText,
  onClick,
  isSecondary = false,
  isDanger = false,
  isDisabled = false,
  isLoading = false,
  type = 'button',
  extraClasses = '',
  extraProperties = {},
}: ButtonDefaultProps) {
  const base = 'min-h-11 px-4 py-2 rounded-xl font-bold text-center border-2 transition-colors duration-150 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600 disabled:border-gray-300';
  const look = isDanger
    ? 'bg-danger border-danger text-white hover:bg-white hover:text-danger'
    : isSecondary
      ? 'bg-white border-lightGray text-lightGray hover:bg-lightGray hover:text-white'
      : 'bg-lightGray border-lightGray text-white hover:bg-white hover:text-lightGray';

  return (
    <button
      type={type}
      className={`${base} ${look} ${extraClasses}`}
      disabled={isDisabled || isLoading}
      aria-busy={isLoading || undefined}
      onClick={onClick}
      {...extraProperties}
    >
      {isLoading ? 'Saving…' : buttonText}
    </button>
  );
}
