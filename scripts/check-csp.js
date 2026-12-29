// Runs last in `npm run build`: stops the build if dist/ has a script, style,
// image, font or connection that the CSP in vercel.json would block.
import { readFile, readdir } from 'node:fs/promises'
import { checkBuild, headersFor, parsePolicy } from './csp.js'

const ROOT = new URL('../', import.meta.url)
const DIST = new URL('dist/', ROOT)

const config = JSON.parse(await readFile(new URL('vercel.json', ROOT), 'utf8'))
const policy = parsePolicy(headersFor(config, '/')['content-security-policy'] ?? '')
if (!policy.size) throw new Error('vercel.json has no Content-Security-Policy for the page')

const files = {}
for (const name of await readdir(DIST, { recursive: true })) {
  const path = name.replaceAll('\\', '/')
  if (/\.(html|css|js)$/.test(path)) files[`/${path}`] = await readFile(new URL(path, DIST), 'utf8')
}

const problems = checkBuild({ files, policy, site: 'https://khaledaltamimi.com' })
if (problems.length) {
  console.error(`The build does not match the CSP in vercel.json:\n${problems.map((p) => `  ${p}`).join('\n')}`)
  process.exit(1)
}
console.log(`checked ${Object.keys(files).length} built files against the CSP`)
