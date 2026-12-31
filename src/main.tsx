import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { pickRoot } from './lib/dev-state.ts'
import { Page } from './page.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page root={pickRoot()} />
  </StrictMode>,
)
