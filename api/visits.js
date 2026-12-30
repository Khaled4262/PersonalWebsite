// The visit counter on the identity card's back, run by Vercel at /api/visits.
// POST adds one and answers with the total; GET only answers with the total.
// All it stores is that one number, in the Upstash Redis database connected to
// the project in Vercel (Storage), which also sets the two KV_ variables below.
const KEY = 'visits'
const TIMEOUT_MS = 4000
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|screenshot/i

const answer = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

async function redis(...command) {
  const { KV_REST_API_URL: url, KV_REST_API_TOKEN: token } = process.env
  if (!url || !token) throw new Error('no database is connected (KV_REST_API_URL, KV_REST_API_TOKEN)')
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`the database answered ${response.status}`)
  return (await response.json()).result
}

// Real visits only: the live site (not Vercel's previews of a branch), opened
// from its own page, by something that doesn't say it is a bot.
function counts(request) {
  const from = request.headers.get('sec-fetch-site')
  return process.env.VERCEL_ENV === 'production'
    && (!from || from === 'same-origin')
    && !BOT.test(request.headers.get('user-agent') ?? '')
}

async function total(...command) {
  try {
    const visits = Number((await redis(...command)) ?? 0)
    if (!Number.isSafeInteger(visits)) throw new Error('the stored count is not a number')
    return answer(200, { visits })
  } catch (error) {
    console.error(`visits: ${error.message}`)
    return answer(503, { error: 'The visit count is unavailable.' })
  }
}

export const GET = () => total('GET', KEY)
export const POST = (request) => (counts(request) ? total('INCR', KEY) : GET())
