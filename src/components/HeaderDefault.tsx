/**
 * Imports
 */
// Components
import LinkDefault from '@/components/LinkDefault';

// Next
import { headers } from 'next/headers';

export default async function HeaderDefault() {
  // Get pathName
  const headersData = await headers();
  const pathname = headersData.get('x-pathname');

  // Show the proper link in the header based on the current page you are on
  function determineLink() {
    if (pathname === '/') return <LinkDefault linkText="Log out" url="/api/auth/logout" />;
    if (pathname === '/demo') return <LinkDefault linkText="Log in" url="/login" />;
    return <LinkDefault linkText="Log in" url="/api/auth/login" />;
  }

  if (pathname === '/login') return null;

  return (
    <header className="flex justify-between items-center px-5 pt-4">
      <p className="text-3xl font-black">Wisely <span aria-hidden="true">💰</span></p>
      {determineLink()}
    </header>
  );
}
