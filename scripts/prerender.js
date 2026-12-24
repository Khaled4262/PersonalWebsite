// Runs after `vite build`: renders the page to HTML and puts it inside #root in
// dist/index.html, so the content is there before (or without) JavaScript.
// src/main.jsx then hydrates that same HTML.
import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

const FILE = new URL('../dist/index.html', import.meta.url)
const EMPTY_ROOT = '<div id="root"></div>'

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx')
  const html = renderToString(createElement(App))
  // The CSP blocks inline styles, so a style attribute here would be dropped by the browser.
  if (/\sstyle="/.test(html)) throw new Error('The prerendered HTML has a style attribute; use cssVars() instead.')

  const page = await readFile(FILE, 'utf8')
  if (!page.includes(EMPTY_ROOT)) throw new Error(`${EMPTY_ROOT} not found in dist/index.html`)
  await writeFile(FILE, page.replace(EMPTY_ROOT, () => `<div id="root">${html}</div>`))
  console.log(`prerendered dist/index.html (${(html.length / 1024).toFixed(1)} kB of content)`)
} finally {
  await vite.close()
}
