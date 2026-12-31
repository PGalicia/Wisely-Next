/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Wisely API, e.g. http://127.0.0.1:5001. When unset, the list stays in localStorage. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
