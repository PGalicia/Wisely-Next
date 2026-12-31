/** The signed-in user, as the app needs them. Absent in localStorage mode and on /demo. */
export interface Account {
  /** Auth0 user id (the token's `sub`). */
  id: string
  name: string
  email?: string
  signOut(): void
  /**
   * Signs in again without leaving the page, so unsaved changes stay put. Call it straight from a
   * click: it opens a popup, which browsers only allow during one.
   */
  signInAgain(): Promise<void>
}

export interface AuthSettings {
  domain: string
  clientId: string
  audience: string
}

/** Reads the Auth0 settings, or names the ones that are missing. */
export function readAuthSettings(env: Record<string, string | undefined>): AuthSettings | { missing: string[] } {
  const names = { domain: 'VITE_AUTH0_DOMAIN', clientId: 'VITE_AUTH0_CLIENT_ID', audience: 'VITE_AUTH0_AUDIENCE' } as const
  const values = Object.fromEntries(Object.entries(names).map(([k, name]) => [k, env[name]?.trim() ?? '']))
  const missing = Object.entries(names).filter(([k]) => !values[k]).map(([, name]) => name)
  return missing.length ? { missing } : (values as unknown as AuthSettings)
}
