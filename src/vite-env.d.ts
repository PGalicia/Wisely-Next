/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Wisely API, e.g. http://127.0.0.1:5001. When unset, the list stays in localStorage and nobody signs in. */
  readonly VITE_API_URL?: string
  /** Auth0 tenant domain, e.g. your-tenant.us.auth0.com. Required with VITE_API_URL. */
  readonly VITE_AUTH0_DOMAIN?: string
  /** Client ID of the Auth0 Single Page Application. Required with VITE_API_URL. */
  readonly VITE_AUTH0_CLIENT_ID?: string
  /** Identifier of the Auth0 API, the access token's audience (https://wisely-api). Required with VITE_API_URL. */
  readonly VITE_AUTH0_AUDIENCE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
