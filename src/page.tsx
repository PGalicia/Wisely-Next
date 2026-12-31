import App from './App.tsx'
import { AuthRoot } from './components/auth-root.tsx'
import { SignInScreen } from './components/sign-in-screen.tsx'
import type { Root } from './lib/dev-state.ts'

/** Renders what pickRoot chose: the app, the Auth0-guarded app, or a sign-in screen. */
export function Page({ root }: { root: Root }) {
  switch (root.kind) {
    case 'app':
      return <App repo={root.repo} account={root.account} backupStore={root.backupStore} />
    case 'auth':
      return <AuthRoot apiUrl={root.apiUrl} auth={root.auth} />
    case 'misconfigured':
      return <SignInScreen status="misconfigured" missing={root.missing} />
    case 'signedOut':
      // Development preview only: "Sign in" moves on to the signed-in preview.
      return <SignInScreen status="signedOut" onSignIn={() => location.assign('/?uiState=signedIn')} />
  }
}
