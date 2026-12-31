// `npm test`: the CSP check on small fixtures, then the built page in Chrome
// with the headers from vercel.json. Nothing leaves the computer: Google Fonts
// and Chess.com are answered by the fixtures below. Needs Chrome installed
// (or CHROME_PATH set to a Chrome or Chromium).
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { after, before, describe, test } from 'node:test'
import puppeteer from 'puppeteer-core'
import { checkBuild, headersFor, parsePolicy } from './csp.js'

const SITE = 'https://khaledaltamimi.com'
const DIST = new URL('../dist/', import.meta.url)
const headers = headersFor(JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8')), '/')
const policy = parsePolicy(headers['content-security-policy'])

describe('the build check', () => {
  const check = (path, content) => checkBuild({ files: { [path]: content }, policy, site: SITE })

  const allowed = {
    'own script': ['/index.html', '<script type="module" src="/assets/index.js"></script>'],
    'Google Fonts': ['/index.html', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope&amp;display=swap">'],
    'font file': ['/a.css', '@font-face { font-family: X; src: url(https://fonts.gstatic.com/x.woff2) }'],
    'data image': ['/a.css', '.a { background: url("data:image/svg+xml,%3Csvg/%3E") }'],
    'links elsewhere': ['/index.html', '<a href="https://github.com/x">x</a>'],
    'JSON-LD': ['/index.html', '<script type="application/ld+json">{}</script>'],
    'Chess.com': ['/a.js', 'const u = `https://api.chess.com/pub/player/x/stats`; function f() { fetch(u, {}) }'],
    'own file': ['/a.js', 'fetch("/sounds/capture.mp3")'],
  }
  for (const [name, [path, content]] of Object.entries(allowed)) {
    test(`allows: ${name}`, () => assert.deepEqual(check(path, content), []))
  }

  const blocked = {
    'other script': ['script-src', '/index.html', '<script async src="https://evil.example/a.js"></script>'],
    'lookalike host': ['script-src', '/index.html', '<script src="https://khaledaltamimi.com.evil.example/a.js"></script>'],
    'inline script': ['script-src', '/index.html', '<script>alert(1)</script>'],
    'event handler': ['script-src', '/index.html', '<img src="/a.png" onerror="alert(1)">'],
    'style attribute': ['style-src', '/index.html', '<p style="color:red">x</p>'],
    'other image': ['img-src', '/index.html', '<img src="https://evil.example/a.png">'],
    'other frame': ['frame-src', '/index.html', '<iframe src="https://evil.example/"></iframe>'],
    'other font': ['font-src', '/a.css', '@font-face { src: url(https://evil.example/x.woff2) }'],
    'other fetch': ['connect-src', '/a.js', 'fetch("https://evil.example/collect")'],
    'fetch through a constant': ['connect-src', '/a.js', 'const a = "https://evil.example/", b = a; window.fetch(b)'],
    'address built while running': ['connect-src', '/a.js', 'fetch("https://" + host)'],
    'beacon': ['connect-src', '/a.js', 'navigator.sendBeacon("https://evil.example/", "x")'],
    'socket': ['connect-src', '/a.js', 'new WebSocket("wss://evil.example/")'],
    'worker': ['worker-src', '/a.js', 'new Worker("/worker.js")'],
    'imported script': ['script-src', '/a.js', 'import("https://evil.example/a.js")'],
  }
  for (const [name, [directive, path, content]] of Object.entries(blocked)) {
    test(`blocks: ${name}`, () => {
      const problems = check(path, content)
      assert.equal(problems.length, 1)
      assert.match(problems[0], new RegExp(`: ${directive} blocks `))
    })
  }
})

describe('the built page in Chrome', () => {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4' }
  const CORS = { 'access-control-allow-origin': '*' }
  const FONTS = ['Unbounded', 'Manrope', 'Space Mono']
    .map((family, i) => `@font-face { font-family: "${family}"; font-weight: 400 900; src: url(https://fonts.gstatic.com/s/${i}.woff2) format("woff2"); }`)
    .join('\n')
  const chessUp = { status: 200, headers: CORS, contentType: 'application/json', body: JSON.stringify({ chess_rapid: { last: { rating: 1234 } } }) }

  const visitsUp = { status: 200, contentType: 'application/json', body: '{"visits":1205}' }

  // Every outside address the page is expected to use. The page may ask for
  // nothing else, even where the policy would let it.
  const OUTSIDE = ['https://api.chess.com', 'https://fonts.googleapis.com', 'https://fonts.gstatic.com']

  let browser
  before(async () => {
    const where = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }
    browser = await puppeteer.launch({
      ...where,
      // No address resolves, so a request the fixtures miss can't get out.
      args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : [])],
    })
  })
  after(() => browser?.close())

  // Opens the page and uses it: flips the card, hovers the Chess.com button and
  // opens each project. chess: the answer to the rating request, or null for no
  // connection. visits: the answer to the visit count. change(path, text): alters a built file on its way to the browser.
  async function visit({ chess = chessUp, visits = visitsUp, change = (path, text) => text } = {}) {
    const page = await browser.newPage()
    const seen = { page, outside: new Set(), counting: [], violations: [], errors: [] }
    page.on('pageerror', (e) => seen.errors.push(e.message))
    await page.exposeFunction('reportViolation', (v) => seen.violations.push(v))
    await page.evaluateOnNewDocument(() => {
      document.addEventListener('securitypolicyviolation', (e) => window.reportViolation(`${e.effectiveDirective} ${e.blockedURI}`))
    })
    await page.setRequestInterception(true)
    page.on('request', async (request) => {
      const url = new URL(request.url())
      if (url.protocol === 'data:') return request.continue()
      if (url.origin !== SITE) {
        seen.outside.add(url.origin)
        if (url.origin === 'https://fonts.googleapis.com') return request.respond({ headers: CORS, contentType: 'text/css', body: FONTS })
        if (url.origin === 'https://fonts.gstatic.com') return request.respond({ status: 404, headers: CORS })
        if (url.origin === 'https://api.chess.com' && chess) return request.respond(chess)
        return request.abort('connectionfailed')
      }
      if (url.pathname === '/api/visits') {
        seen.counting.push(request.method())
        return request.respond({ ...visits, headers })
      }
      const path = url.pathname === '/' ? '/index.html' : url.pathname
      try {
        const file = await readFile(new URL(`.${path}`, DIST))
        const type = TYPES[extname(path)]
        const body = /\.(html|css|js)$/.test(path) ? change(path, file.toString()) : file
        await request.respond({ headers, contentType: type, body })
      } catch {
        await request.respond({ status: 404, headers })
      }
    })

    const rating = page.waitForRequest((r) => r.url().startsWith('https://api.chess.com/'), { timeout: 15000 })
    await page.goto(SITE, { waitUntil: 'load' })
    await rating
    await page.click('.id-front .flip-btn')
    await page.waitForSelector('.id-card.is-flipped')
    // Until the card has finished turning, a click could land on something else.
    await page.$eval('.id-card', (card) => Promise.allSettled(card.getAnimations().map((a) => a.finished)))
    await page.hover('.chess-link')
    for (const id of await page.$$eval('.project-dialog', (all) => all.map((d) => d.id))) {
      await page.$eval(`#${id}`, (d) => d.showModal())
      await page.waitForFunction((i) => [...document.querySelectorAll(`#${i} img`)].every((img) => !img.checkVisibility() || img.complete), {}, id)
      // Closed, and faded out: until then it still covers the page.
      await page.$eval(`#${id}`, (d) => {
        d.close()
        return Promise.allSettled(d.getAnimations({ subtree: true }).map((a) => a.finished))
      })
    }
    return seen
  }

  const chessLink = (page) => page.$eval('.chess-link', (a) => ({ href: a.href, label: a.getAttribute('aria-label') }))

  test('makes only the expected requests, and the policy allows them all', async () => {
    const { page, outside, violations, errors } = await visit()
    assert.deepEqual(violations, [])
    assert.deepEqual(errors, [])
    assert.deepEqual([...outside].sort(), OUTSIDE)
    await page.waitForSelector('.chess-link[aria-label="Chess.com, rapid rating 1234"]')
    await page.close()
  })

  test('shows the visits, and counts a reload only once', async () => {
    const { page, counting } = await visit()
    const shown = () => page.waitForSelector('.id-visits').then((el) => el.$$eval('.visually-hidden', (all) => all.map((n) => n.textContent)))
    assert.deepEqual(await shown(), ['1', '205'])
    await page.reload()
    assert.deepEqual(await shown(), ['1', '205'])
    assert.deepEqual(counting, ['POST', 'GET'])
    await page.close()
  })

  test('leaves the visits out when they are unavailable', async () => {
    const { page, violations, errors } = await visit({ visits: { status: 503, contentType: 'application/json', body: '{}' } })
    assert.deepEqual(violations, [])
    assert.deepEqual(errors, [])
    assert.equal(await page.$('.id-visits'), null)
    assert.notEqual(await page.$('.id-time'), null)
    await page.close()
  })

  test('plays the reel in the popup and in Cinema view', async () => {
    const { page, violations, errors } = await visit()
    const state = () => page.$eval('.reel video', (v) => ({ at: v.currentTime, paused: v.paused, muted: v.muted, controls: v.controls }))
    const until = (cinema) => page.waitForFunction((c) => document.querySelector('.reel video').controls === c, {}, cinema)
    await page.evaluate(() => document.querySelector('.prism-row').click())
    await page.waitForFunction(() => {
      const v = document.querySelector('.reel video')
      return !v.paused && v.currentTime > 0.2
    })
    const popup = await state()
    assert.deepEqual({ ...popup, at: 0 }, { at: 0, paused: false, muted: true, controls: false })

    await page.click('.reel-link')
    await until(true)
    const cinema = await state()
    assert.deepEqual({ ...cinema, at: 0 }, { at: 0, paused: false, muted: false, controls: true })
    assert.ok(cinema.at >= popup.at, 'plays on instead of restarting')

    await page.keyboard.press('Escape')
    await until(false)
    const back = await state()
    assert.deepEqual({ ...back, at: 0 }, { at: 0, paused: false, muted: true, controls: false })
    assert.ok(back.at >= cinema.at, 'plays on instead of restarting')
    assert.equal(await page.$eval('#project-gitwall', (d) => d.open), true)
    assert.equal(await page.evaluate(() => document.activeElement.className), 'reel-link')

    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.querySelector('.reel video').paused)
    assert.deepEqual(violations, [])
    assert.deepEqual(errors, [])
    await page.close()
  })

  const down = {
    'has no connection': null,
    'answers with an error': { status: 503, headers: CORS, body: 'down' },
    'answers with something else': { status: 200, headers: CORS, contentType: 'text/html', body: '<h1>Maintenance</h1>' },
  }
  for (const [how, chess] of Object.entries(down)) {
    test(`still works when Chess.com ${how}`, async () => {
      const { page, violations, errors } = await visit({ chess })
      assert.deepEqual(violations, [])
      assert.deepEqual(errors, [])
      assert.equal(await page.$eval('h1', (h) => h.textContent.trim()), 'Khaled Al Tamimi')
      assert.equal(await page.$$eval('.prism-row', (rows) => rows.length > 0), true)
      assert.deepEqual(await chessLink(page), { href: 'https://www.chess.com/member/jblxtreme', label: 'Chess.com' })
      // A real click still opens the profile in a new tab.
      const popup = new Promise((resolve) => page.once('popup', resolve))
      await page.click('.chess-link')
      const tab = await popup
      await tab.close()
      await page.close()
    })
  }

  test('the browser blocks an unapproved script', async () => {
    const { page, outside, violations } = await visit({
      change: (path, text) => (path === '/index.html' ? text.replace('</head>', '<script src="https://evil.example/a.js"></script></head>') : text),
    })
    assert.deepEqual(violations, ['script-src-elem https://evil.example/a.js'])
    assert.equal(outside.has('https://evil.example'), false)
    await page.close()
  })

  test('the browser blocks an unapproved connection', async () => {
    const { page, outside, violations } = await visit({
      change: (path, text) => (path.endsWith('.js') ? `${text}\nfetch("https://evil.example/collect").catch(() => {})` : text),
    })
    assert.deepEqual(violations, ['connect-src https://evil.example/collect'])
    assert.equal(outside.has('https://evil.example'), false)
    await page.close()
  })
})
