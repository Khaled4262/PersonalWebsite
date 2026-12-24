import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// The build puts the page's HTML in #root (scripts/prerender.js); in dev it is empty.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
