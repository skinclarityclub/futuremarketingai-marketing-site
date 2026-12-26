// An unsubscribe at Resend reaches newsletter_consents, and a new confirmation link restarts the 30 days.
// Why: the privacy text ties how long we keep the proof of consent to the moment somebody unsubscribes.
// Run: node --test tests/api/newsletter-unsubscribe.test.mjs
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const SECRET = Buffer.from('test-secret').toString('base64')
process.env.RESEND_WEBHOOK_SECRET = `whsec_${SECRET}`

let rows
let dbDown

/** The table as real rows; the client only knows the calls these two routes make. */
const supabaseAdmin = {
  from(table) {
    assert.equal(table, 'newsletter_consents')
    let hit = [...rows]
    let patch = null
    const q = {
      select: () => q,
      update: (p) => ((patch = p), q),
      in: (col, values) => ((hit = hit.filter((r) => values.includes(r[col]))), q),
      eq: (col, value) => ((hit = hit.filter((r) => r[col] === value)), q),
      neq: (col, value) => ((hit = hit.filter((r) => r[col] !== value)), q),
      maybeSingle: async () => ({ data: hit[0] ?? null, error: null }),
      then: (resolve) => {
        if (dbDown) return resolve({ error: { message: 'db down' } })
        for (const r of hit) Object.assign(r, patch)
        return resolve({ error: null })
      },
    }
    return q
  },
}

const fakes = {
  '@/lib/supabase-admin': { supabaseAdmin },
  '@/lib/telegram-alert': { sendCriticalAlert: async () => {} },
  '@/lib/ratelimit': { newsletterResendRateLimit: { limit: async () => ({ success: true }) } },
  resend: { Resend: class { emails = { send: async () => ({ error: null }) } } },
}

/** The real route file, with only its outside world replaced. */
function loadRoute(path) {
  const source = readFileSync(new URL(`../../src/app/api/${path}/route.ts`, import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  })
  const loaded = { exports: {} }
  new Function('require', 'module', 'exports', outputText)((id) => fakes[id] ?? require(id), loaded, loaded.exports)
  return loaded.exports.POST
}
const webhook = loadRoute('webhooks/resend')
const resendConfirm = loadRoute('newsletter/resend-confirm')

async function contactUpdated(data) {
  const body = JSON.stringify({
    type: 'contact.updated',
    created_at: new Date().toISOString(),
    data: { id: 'c1', audience_id: 'list-1', segment_ids: ['list-1'], email: 'Lezer@Example.com', ...data },
  })
  const timestamp = String(Math.floor(Date.now() / 1000))
  const signature = crypto.createHmac('sha256', Buffer.from(SECRET, 'base64')).update(`m1.${timestamp}.${body}`).digest('base64')
  const headers = { 'svix-id': 'm1', 'svix-timestamp': timestamp, 'svix-signature': `v1,${signature}` }
  return webhook(new Request('http://localhost/api/webhooks/resend', { method: 'POST', body, headers }))
}

beforeEach(() => {
  dbDown = false
  rows = [
    { id: 1, email: 'lezer@example.com', status: 'confirmed', created_at: '2026-01-01T00:00:00.000Z' },
    { id: 2, email: 'ander@example.com', status: 'confirmed', created_at: '2026-01-01T00:00:00.000Z' },
  ]
})

test('an unsubscribe marks that reader, with the moment, and nobody else', async () => {
  const before = Date.now()
  assert.equal((await contactUpdated({ unsubscribed: true })).status, 200)
  assert.equal(rows[0].status, 'unsubscribed')
  assert.ok(Date.parse(rows[0].unsubscribed_at) >= before)
  assert.equal(rows[1].status, 'confirmed')
})

test('the update that follows a confirmation changes nothing', async () => {
  assert.equal((await contactUpdated({ unsubscribed: false })).status, 200)
  assert.equal(rows[0].status, 'confirmed')
})

test('an unsubscribe that can not be stored is refused, so Resend sends it again', async (t) => {
  t.mock.method(console, 'error', () => {})
  dbDown = true
  assert.equal((await contactUpdated({ unsubscribed: true })).status, 500)
})

test('a new confirmation link on day 29 restarts the 30 days', async () => {
  const day29 = new Date(Date.now() - 29 * 86_400_000).toISOString()
  rows = [{ id: 3, email: 'laat@example.com', status: 'pending', token: 'old', created_at: day29 }]
  const res = await resendConfirm(
    new Request('http://localhost/api/newsletter/resend-confirm', { method: 'POST', body: JSON.stringify({ email: 'laat@example.com', locale: 'nl' }) }),
  )
  assert.equal(res.status, 200)
  assert.notEqual(rows[0].token, 'old')
  assert.ok(Date.now() - Date.parse(rows[0].created_at) < 60_000)
})
