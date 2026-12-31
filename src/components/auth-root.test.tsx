// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

type AuthState = { isLoading: boolean; isAuthenticated: boolean; user?: { sub: string; name?: string; email?: string } }
let auth: AuthState
let rerender: () => void = () => {}

vi.mock('@auth0/auth0-react', async () => {
  const { useReducer } = await import('react')
  return {
    Auth0Provider: ({ children }: { children: React.ReactNode }) => children,
    useAuth0: () => {
      const [, force] = useReducer((n: number) => n + 1, 0)
      rerender = force
      return {
        ...auth,
        error: undefined,
        getAccessTokenSilently: vi.fn(),
        loginWithRedirect: vi.fn(),
        loginWithPopup: vi.fn(),
        logout: vi.fn(),
      }
    },
    GenericError: class extends Error {},
    MissingRefreshTokenError: class extends Error {},
    PopupCancelledError: class extends Error {},
    PopupOpenError: class extends Error {},
  }
})

// Stands in for the app: counts mounts, so a remount (which loses unsaved changes) shows up.
const mounts = vi.fn()
function FakeApp({ account }: { account: { name: string } }) {
  useEffect(() => void mounts(), [])
  return <p>App for {account.name}</p>
}
vi.mock('@/App', () => ({ default: FakeApp }))

const { AuthRoot } = await import('./auth-root')
const settings = { domain: 'tenant.example.auth0.com', clientId: 'client', audience: 'https://wisely-api' }
const setAuth = (next: AuthState) => act(() => { auth = next; rerender() })

afterEach(() => { cleanup(); mounts.mockClear() })

describe('AuthGate', () => {
  test('signed out: shows the sign-in screen, not the app', () => {
    auth = { isLoading: false, isAuthenticated: false }
    render(<AuthRoot apiUrl="http://127.0.0.1:5001" auth={settings} />)
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy()
    expect(mounts).not.toHaveBeenCalled()
  })

  test('the app stays mounted when the SDK reports signed out or loading mid-session', () => {
    auth = { isLoading: false, isAuthenticated: true, user: { sub: 'google-oauth2|1', name: 'Pat' } }
    render(<AuthRoot apiUrl="http://127.0.0.1:5001" auth={settings} />)
    expect(screen.getByText('App for Pat')).toBeTruthy()

    // A token request failed and the SDK found no user in storage.
    setAuth({ isLoading: false, isAuthenticated: false, user: undefined })
    expect(screen.getByText('App for Pat')).toBeTruthy()

    // "Sign in again" opened the popup.
    setAuth({ isLoading: true, isAuthenticated: false, user: undefined })
    expect(screen.getByText('App for Pat')).toBeTruthy()

    // The popup finished.
    setAuth({ isLoading: false, isAuthenticated: true, user: { sub: 'google-oauth2|1', name: 'Pat' } })
    expect(screen.getByText('App for Pat')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull()
    expect(mounts).toHaveBeenCalledTimes(1)
  })
})
