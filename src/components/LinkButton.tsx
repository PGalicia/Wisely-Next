/**
 * Imports
 */
// Components
import LinkLike from '@/components/utility/LinkLike';

/**
 * Props Typing
 */
interface LinkButtonProps {
  text: string,
  onClick: () => void,
  ariaLabel?: string,
  isDanger?: boolean,
}

export default function LinkButton({ text, onClick, ariaLabel, isDanger = false }: LinkButtonProps) {
  return <LinkLike tag="button" text={text} isDanger={isDanger} extraProperties={{ onClick, 'aria-label': ariaLabel }} />;
}
