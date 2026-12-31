import { AlertCircleIcon, Loader2Icon, LogInIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Logo } from './logo'
import { pill, pillSm, tertiary } from './styles'

interface SignInScreenProps {
  /** checking: Auth0 is restoring a session. redirecting: on the way to Auth0's sign-in page. */
  status: 'checking' | 'signedOut' | 'redirecting' | 'misconfigured'
  /** A sign-in that just failed, in words the user can act on. */
  error?: string
  /** Settings missing from the environment (misconfigured only). */
  missing?: string[]
  onSignIn?: () => void
}

export function SignInScreen({ status, error, missing = [], onSignIn }: SignInScreenProps) {
  const busy = status === 'checking' || status === 'redirecting'
  return (
    <>
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 md:px-6">
          <Logo />
          <Button asChild variant="outline" className={cn(pillSm, tertiary)}>
            <a href="/demo">Try the demo</a>
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] px-4 pt-6 pb-16 md:px-6 md:pt-8">
        <h1 className="text-[28px] leading-[34px] font-black tracking-[-0.02em] text-ink md:text-[32px] md:leading-[38px]">
          Your savings wishlist
        </h1>
        <section aria-labelledby="sign-in-heading" className="mt-6 max-w-[560px] rounded-[24px] bg-card p-6 md:p-8">
          {status === 'misconfigured' ? (
            <div role="alert">
              <h2 id="sign-in-heading" className="text-2xl leading-8 font-semibold tracking-[-0.02em] text-ink">
                Sign-in isn’t set up yet
              </h2>
              <p className="mt-2 text-base leading-6 text-body">
                This copy of Wisely stores your list on a server, but it can’t sign you in until these settings are added to{' '}
                <code className="rounded bg-sage px-1 text-[15px]">.env.local</code>:
              </p>
              <ul className="mt-3 list-disc pl-5 text-base leading-6 text-ink">
                {missing.map(m => (
                  <li key={m}>
                    <code className="text-[15px]">{m}</code>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-base leading-6 text-body">Then restart the dev server.</p>
            </div>
          ) : (
            <>
              <h2 id="sign-in-heading" className="text-2xl leading-8 font-semibold tracking-[-0.02em] text-ink">
                Sign in to see your wishlist
              </h2>
              <p className="mt-2 text-base leading-6 text-body">
                Your list and budget are kept on your Wisely server. Sign in with the account that owns them.
              </p>
              {error && (
                <p role="alert" className="mt-4 flex gap-2 text-[15px] leading-6 font-semibold text-negative-deep">
                  <AlertCircleIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                  {error}
                </p>
              )}
              <Button className={cn(pill, 'mt-6 w-full sm:w-auto')} onClick={onSignIn} disabled={busy} aria-busy={busy || undefined}>
                {busy ? <Loader2Icon aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <LogInIcon aria-hidden="true" />}
                {status === 'checking' ? 'Checking your sign-in…' : status === 'redirecting' ? 'Opening sign-in…' : 'Sign in'}
              </Button>
              <p role="status" className="sr-only">
                {status === 'checking' ? 'Checking your sign-in' : status === 'redirecting' ? 'Opening the sign-in page' : ''}
              </p>
            </>
          )}
        </section>
      </main>
    </>
  )
}
