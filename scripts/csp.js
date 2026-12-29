// Compares the built page with the Content-Security-Policy in vercel.json.
// Used by check-csp.js (every build) and csp.test.js (npm test).
import { parseAst } from 'vite'

// ---- The policy ----

// The headers vercel.json gives a path. A later rule wins, as on Vercel.
export function headersFor(config, path) {
  const headers = {}
  for (const rule of config.headers) {
    if (!new RegExp(`^${rule.source}$`).test(path)) continue
    for (const { key, value } of rule.headers) headers[key.toLowerCase()] = value
  }
  return headers
}

export function parsePolicy(text) {
  const policy = new Map()
  for (const part of text.split(';')) {
    const [name, ...sources] = part.trim().split(/\s+/)
    // The browser ignores a repeated directive, so the first one counts.
    if (name && !policy.has(name.toLowerCase())) policy.set(name.toLowerCase(), sources)
  }
  return policy
}

// Where the browser looks when a directive is missing. base-uri has no fallback.
const FALLBACK = {
  'worker-src': ['child-src', 'script-src', 'default-src'],
  'frame-src': ['child-src', 'default-src'],
  'base-uri': [],
}

function sourcesFor(policy, directive) {
  for (const name of [directive, ...(FALLBACK[directive] ?? ['default-src'])]) {
    if (policy.has(name)) return policy.get(name)
  }
  return null // nothing limits it
}

function sourceMatches(source, url, self) {
  if (source === "'self'") return url.origin === self.origin
  if (source === '*') return /^(https?|wss?):$/.test(url.protocol)
  if (/^[a-z][a-z\d+.-]*:$/i.test(source)) return url.protocol === source.toLowerCase()

  const host = /^(?:([a-z][a-z\d+.-]*):\/\/)?(\*|(?:\*\.)?[^/:*']+)(?::(\d+|\*))?(\/.*)?$/i.exec(source)
  if (!host) return false // 'none', a nonce, a hash or another keyword
  const [, scheme, name, port, path] = host
  const protocol = scheme ? `${scheme.toLowerCase()}:` : self.protocol
  if (url.protocol !== protocol && !(protocol === 'http:' && url.protocol === 'https:')) return false
  if (name.startsWith('*.') ? !url.hostname.endsWith(name.slice(1).toLowerCase()) : name !== '*' && url.hostname !== name.toLowerCase()) return false
  if (port !== '*' && (port ?? '') !== url.port && !(port === '443' && url.port === '')) return false
  if (!path || path === '/') return true
  return path.endsWith('/') ? url.pathname.startsWith(path) : url.pathname === path
}

export function allows(policy, directive, address, site) {
  const sources = sourcesFor(policy, directive)
  if (!sources) return true
  const self = new URL(site)
  const url = new URL(address, self)
  if (policy.has('upgrade-insecure-requests') && url.protocol === 'http:') url.protocol = 'https:'
  return sources.some((source) => sourceMatches(source, url, self))
}

// 'unsafe-inline' stops counting once a nonce or a hash is listed.
function allowsInline(policy, directive) {
  const sources = sourcesFor(policy, directive)
  return !sources || (sources.includes("'unsafe-inline'") && !sources.some((s) => /^'(nonce|sha\d+)-/.test(s)))
}

// ---- What the page asks for ----
// Each is { directive, url } or { directive, inline }, plus `from`.

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

const PRELOAD = { script: 'script-src', style: 'style-src', font: 'font-src', image: 'img-src', fetch: 'connect-src', audio: 'media-src', video: 'media-src', worker: 'worker-src' }
const SRC = { script: 'script-src', img: 'img-src', iframe: 'frame-src', embed: 'object-src', audio: 'media-src', video: 'media-src', source: 'media-src', track: 'media-src', input: 'img-src' }

function linkDirective({ rel = '', as }) {
  const rels = rel.toLowerCase().split(/\s+/)
  if (rels.includes('stylesheet')) return 'style-src'
  if (rels.includes('modulepreload')) return 'script-src'
  if (rels.includes('preload')) return PRELOAD[as] ?? 'default-src'
  if (rels.includes('manifest')) return 'manifest-src'
  if (rels.some((r) => /icon$/.test(r))) return 'img-src'
  return null // preconnect, canonical...: the policy doesn't cover these
}

export function htmlRequests(html) {
  const found = []
  const add = (directive, url, from) => url !== undefined && found.push({ directive, url, from })
  const inline = (directive, what, from) => found.push({ directive, inline: what, from })

  // Comments, and tags with their attributes. Script and style also take their text.
  const tags = /<!--[\s\S]*?-->|<(script|style)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>([\s\S]*?)<\/\1\s*>|<([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi
  for (const [whole, rawName, rawAttrs, text, plainName, plainAttrs] of html.matchAll(tags)) {
    const tag = (rawName ?? plainName)?.toLowerCase()
    if (!tag) continue
    const attrs = {}
    for (const [, key, a, b, c] of (rawAttrs ?? plainAttrs).matchAll(/([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
      attrs[key.toLowerCase()] ??= decode(a ?? b ?? c ?? '')
    }
    const from = whole.slice(0, 100)

    if (SRC[tag]) add(SRC[tag], attrs.src, from)
    if (tag === 'link' && linkDirective(attrs)) add(linkDirective(attrs), attrs.href, from)
    if (tag === 'object') add('object-src', attrs.data, from)
    if (tag === 'base') add('base-uri', attrs.href, from)
    if (tag === 'video') add('img-src', attrs.poster, from)
    if (tag === 'image' || tag === 'use') add('img-src', attrs.href ?? attrs['xlink:href'], from)
    for (const candidate of (attrs.srcset ?? attrs.imagesrcset ?? '').split(/,\s+/)) {
      if (candidate.trim()) add('img-src', candidate.trim().split(/\s+/)[0], from)
    }

    // A script of another type (JSON-LD, say) is data and never runs.
    const runs = !attrs.type || /^(module|importmap|speculationrules|(text|application)\/(java|ecma)script)$/i.test(attrs.type)
    if (tag === 'script' && attrs.src === undefined && runs) inline('script-src', 'an inline script', from)
    if (tag === 'style') {
      inline('style-src', 'a <style> element', from)
      found.push(...cssRequests(text))
    }
    if (attrs.style !== undefined) inline('style-src', 'a style attribute', from)
    const handler = Object.keys(attrs).find((key) => /^on[a-z]+$/.test(key))
    if (handler) inline('script-src', `an ${handler} attribute`, from)
    if (/^\s*javascript:/i.test(attrs.href ?? '')) inline('script-src', 'a javascript: link', from)
  }
  return found
}

export function cssRequests(css) {
  const found = []
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const [from, a, b] of text.matchAll(/@import\s*(?:url\(\s*)?(?:["']([^"']+)["']|([^\s"');]+))/gi)) {
    found.push({ directive: 'style-src', url: a ?? b, from })
  }
  const add = (part, directive) => {
    for (const [from, a, b, c] of part.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s"')]+))\s*\)/gi)) {
      found.push({ directive, url: a ?? b ?? c, from: from.slice(0, 100) })
    }
  }
  const faces = /@font-face\s*\{[^}]*\}/gi
  for (const [face] of text.matchAll(faces)) add(face, 'font-src')
  add(text.replace(faces, '').replace(/@import[^;]*;/gi, ''), 'img-src')
  return found
}

// The connections, workers and imports the bundle makes: fetch(URL), new
// WebSocket(URL)... where URL is a string or a constant holding one. An address
// put together while running can't be read here, so it is reported too.
export function jsRequests(code) {
  const found = []
  const program = parseAst(code)

  const constants = new Map()
  for (const node of program.body) {
    const declaration = node.type === 'ExportNamedDeclaration' ? node.declaration : node
    if (declaration?.type !== 'VariableDeclaration') continue
    for (const { id, init } of declaration.declarations) if (init && id.type === 'Identifier') constants.set(id.name, init)
  }
  const text = (node, depth = 0) => {
    if (node?.type === 'Literal' && typeof node.value === 'string') return node.value
    if (node?.type === 'TemplateLiteral' && !node.expressions.length) return node.quasis[0].value.cooked
    if (node?.type === 'Identifier' && constants.has(node.name) && depth < 5) return text(constants.get(node.name), depth + 1)
    return null
  }
  const nameOf = (node) => (node.type === 'Identifier' ? node.name : node.type === 'MemberExpression' && !node.computed ? node.property.name : null)

  const add = (directive, address, node) => {
    const from = code.slice(node.start, node.start + 100)
    const url = text(address)
    found.push(url === null ? { directive, unknown: true, from } : { directive, url, from })
  }
  const visit = (node) => {
    if (Array.isArray(node)) return node.forEach(visit)
    if (!node || typeof node.type !== 'string') return
    if (node.type === 'ImportExpression') add('script-src', node.source, node)
    if (node.type === 'ImportDeclaration') add('script-src', node.source, node)
    if (node.type === 'CallExpression') {
      const name = nameOf(node.callee)
      const [first, second] = node.arguments
      if (name === 'fetch' || name === 'sendBeacon') add('connect-src', first, node)
      if (name === 'open' && /^(GET|POST|PUT|PATCH|DELETE|HEAD)$/i.test(text(first) ?? '')) add('connect-src', second, node)
    }
    if (node.type === 'NewExpression') {
      const name = nameOf(node.callee)
      if (name === 'WebSocket' || name === 'EventSource') add('connect-src', node.arguments[0], node)
      if (name === 'Worker' || name === 'SharedWorker') add('worker-src', node.arguments[0], node)
    }
    for (const key in node) if (typeof node[key] === 'object') visit(node[key])
  }
  visit(program)
  return found
}

// ---- The comparison ----

// files: { path: text } of the built HTML, CSS and JS. Returns one line per problem.
export function checkBuild({ files, policy, site }) {
  const problems = []
  for (const [path, content] of Object.entries(files)) {
    const read = path.endsWith('.html') ? htmlRequests : path.endsWith('.css') ? cssRequests : jsRequests
    for (const { directive, url, inline, unknown, from } of read(content)) {
      // Addresses in a stylesheet or a script's imports start from that file.
      const address = url !== undefined && new URL(url, new URL(path, site)).href
      const problem = inline
        ? !allowsInline(policy, directive) && inline
        : unknown
          ? 'an address the check cannot read; pass the full URL as a constant'
          : !allows(policy, directive, address, site) && address
      if (problem) problems.push(`${path}: ${directive} blocks ${problem}\n    ${from}`)
    }
  }
  return problems
}
