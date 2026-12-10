/**
 * Imports
 */
// Components
import LinkLike from '@/components/utility/LinkLike';

/**
 * Props typing
 */
interface LinkDefaultProps {
  linkText: string;
  url: string;
  isExternal?: boolean;
  ariaLabel?: string;
}

export default function LinkDefault({ linkText, url, isExternal = false, ariaLabel }: LinkDefaultProps) {
  const linkProperties: { [key: string]: unknown } = { href: url };
  if (isExternal) {
    linkProperties.target = '_blank';
    linkProperties.rel = 'noopener noreferrer';
  }
  if (ariaLabel) linkProperties['aria-label'] = ariaLabel;

  return <LinkLike tag="a" text={linkText} extraProperties={linkProperties} />;
}
