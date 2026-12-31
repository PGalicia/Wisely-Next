import { useCallback, useMemo, useState } from 'react'
import {
  Auth0Provider,
  GenericError,
  MissingRefreshTokenError,
  PopupCancelledError,
  PopupOpenError,
  useAuth0,
  type AppState,
} from '@auth0/auth0-react'
import App from '@/App'
import { SignInScreen } from '@/components/sign-in-screen'
import type { Account, AuthSettings } from '@/lib/account'
import { apiRepository, AuthProblemError, SESSION_EXPIRED } from '@/lib/repository'
import { localBackupStore } from '@/lib/unsaved-backup'

/** Auth0 errors that mean the session is over and the user has to sign in again. */
const SESSION_OVER = new Set(['login_required', 'consent_required', 'interaction_required', 'invalid_grant', 'missing_refresh_token', 'mfa_required'])

function tokenError(e: unknown): Error {
  if (e instanceof MissingRefreshTokenError || (e instanceof GenericError && SESSION_OVER.has(e.error))) {
    return new AuthProblemError('session', SESSION_EXPIRED)
  }
  return new Error('Couldn’t reach Auth0 to check your sign-in. Check your connection.')
}

function describeAuthError(e: Error): string {
  if (e instanceof GenericError && e.error === 'access_denied') return 'Sign-in was cancelled or refused. Try again.'
  return `Sign-in didn’t work: ${e.message}`
}

/** API mode: everything except /demo needs a signed-in owner. */
export function AuthRoot({ apiUrl, auth }: { apiUrl: string; auth: AuthSettings }) {
  return (
    <Auth0Provider
      domain={auth.domain}
      clientId={auth.clientId}
      authorizationParams={{ audience: auth.audience, redirect_uri: window.location.origin }}
      // Rotating refresh tokens, kept across reloads. Auth0 revokes the whole family if one is reused.
      useRefreshTokens
      cacheLocation="localstorage"
      onRedirectCallback={(state?: AppState) => window.history.replaceState({}, document.title, state?.returnTo ?? '/')}
    >
      <AuthGate apiUrl={apiUrl} />
    </Auth0Provider>
  )
}

function AuthGate({ apiUrl }: { apiUrl: string }) {
  const { isLoading, isAuthenticated, error, user, getAccessTokenSilently, loginWithRedirect, loginWithPopup, logout } = useAuth0()
  const [redirecting, setRedirecting] = useState(false)

  const repo = useMemo(
    () =>
      apiRepository(apiUrl, async () => {
        let token: string | undefined
        try {
          token = await getAccessTokenSilently()
        } catch (e) {
          throw tokenError(e)
        }
        if (!token) throw new AuthProblemError('session', SESSION_EXPIRED)
        return token
      }),
    [apiUrl, getAccessTokenSilently],
  )

  const signInAgain = useCallback(async () => {
    try {
      await loginWithPopup() // opens the popup before its first await, so the click still counts
    } catch (e) {
      if (e instanceof PopupOpenError) {
        // Popups blocked: sign in on Auth0's page. The unsaved changes wait in this browser's backup.
        await loginWithRedirect({ appState: { returnTo: window.location.pathname } })
        return
      }
      if (e instanceof PopupCancelledError) throw new Error('The sign-in window was closed before you finished.')
      throw e
    }
  }, [loginWithPopup, loginWithRedirect])

  // The last user the app was shown for. The SDK reports "signed out" when a token request fails
  // and "loading" while the sign-in popup is open; swapping the app for the sign-in screen then
  // would throw away unsaved changes. So once shown, the app stays until the user signs out
  // (which leaves the page), and a lost session goes through "Sign in again" instead.
  const [knownUser, setKnownUser] = useState<{ sub: string; name?: string; email?: string } | null>(null)
  if (user?.sub && (user.sub !== knownUser?.sub || user.name !== knownUser?.name || user.email !== knownUser?.email)) {
    setKnownUser({ sub: user.sub, name: user.name, email: user.email })
  }

  const userId = knownUser?.sub
  const account = useMemo<Account | null>(
    () =>
      knownUser
        ? {
            id: knownUser.sub,
            name: knownUser.name || knownUser.email || 'Your account',
            email: knownUser.email,
            signOut: () => void logout({ logoutParams: { returnTo: window.location.origin } }),
            signInAgain,
          }
        : null,
    [knownUser, logout, signInAgain],
  )
  const backupStore = useMemo(() => (userId ? localBackupStore(userId) : undefined), [userId])

  if (account) return <App repo={repo} account={account} backupStore={backupStore} />
  if (isLoading) return <SignInScreen status="checking" />
  if (!isAuthenticated) {
    return (
      <SignInScreen
        status={redirecting ? 'redirecting' : 'signedOut'}
        error={error ? describeAuthError(error) : undefined}
        onSignIn={() => {
          setRedirecting(true)
          loginWithRedirect().catch(() => setRedirecting(false))
        }}
      />
    )
  }
  // Signed in, but the user's details haven't arrived yet (the next render has them).
  return <SignInScreen status="checking" />
}
