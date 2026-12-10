export type UiState = 'empty' | 'loading' | 'error' | 'worst' | null;

/** Development-only: ?uiState=empty|loading|error|worst forces a screen state for review. Never active in production. */
export function readUiState(): UiState {
  if (process.env.NODE_ENV !== 'development' || typeof window === 'undefined') return null;
  const v = new URLSearchParams(window.location.search).get('uiState');
  return v === 'empty' || v === 'loading' || v === 'error' || v === 'worst' ? v : null;
}
