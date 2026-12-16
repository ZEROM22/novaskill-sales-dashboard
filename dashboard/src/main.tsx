import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource/golos-text/400.css'
import '@fontsource/golos-text/500.css'
import '@fontsource/golos-text/600.css'
import '@fontsource/unbounded/500.css'
import '@fontsource/unbounded/700.css'
import './styles.css'
import App from './App.tsx'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// The production index.html holds prerendered markup (scripts/prerender.mjs); the dev server does not.
if (container.hasChildNodes()) hydrateRoot(container, app)
else createRoot(container).render(app)
