// `npm test`: the visit counter's function (api/visits.js) with a stand-in database.
import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'
import { GET, POST } from '../api/visits.js'

let stored, commands, reply
beforeEach(() => {
  Object.assign(process.env, { VERCEL_ENV: 'production', KV_REST_API_URL: 'https://db.example', KV_REST_API_TOKEN: 'secret' })
  stored = null
  commands = []
  reply = null
  mock.method(console, 'error', () => {})
  mock.method(globalThis, 'fetch', async (url, { headers, body }) => {
    assert.equal(url, 'https://db.example')
    assert.equal(headers.Authorization, 'Bearer secret')
    const command = JSON.parse(body)
    commands.push(command)
    if (reply) return reply()
    if (command[0] === 'INCR') stored = String(Number(stored) + 1)
    return Response.json({ result: command[0] === 'INCR' ? Number(stored) : stored })
  })
})
afterEach(() => mock.restoreAll())

const visit = (headers = {}) => POST(new Request('https://khaledaltamimi.com/api/visits', { method: 'POST', headers }))

test('POST adds one, GET only reads', async () => {
  assert.deepEqual(await (await GET()).json(), { visits: 0 })
  assert.deepEqual(await (await visit({ 'sec-fetch-site': 'same-origin' })).json(), { visits: 1 })
  assert.deepEqual(await (await visit()).json(), { visits: 2 })
  const read = await GET()
  assert.equal(read.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await read.json(), { visits: 2 })
  assert.deepEqual(commands, [['GET', 'visits'], ['INCR', 'visits'], ['INCR', 'visits'], ['GET', 'visits']])
})

test('previews, other sites and bots only read', async () => {
  stored = '7'
  assert.deepEqual(await (await visit({ 'sec-fetch-site': 'cross-site' })).json(), { visits: 7 })
  assert.deepEqual(await (await visit({ 'user-agent': 'Googlebot/2.1' })).json(), { visits: 7 })
  process.env.VERCEL_ENV = 'preview'
  assert.deepEqual(await (await visit()).json(), { visits: 7 })
  assert.equal(stored, '7')
})

test('answers 503 without a working database, and does not leak why', async () => {
  const fails = async () => {
    const response = await visit()
    assert.equal(response.status, 503)
    assert.deepEqual(await response.json(), { error: 'The visit count is unavailable.' })
  }
  reply = () => new Response('no', { status: 401 })
  await fails()
  reply = () => Response.json({ result: 'abc' })
  await fails()
  reply = () => { throw new Error('offline') }
  await fails()
  delete process.env.KV_REST_API_URL
  await fails()
})
