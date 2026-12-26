// Copy guard: these claims were on the site while the app does something else. They must not come back.
// Run: node --test tests/copy/site-beloften.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const GONE = [
  ['a DM limit per tier in a table that does not exist', /limiet per tier|limit per tier/i],
  ['a credit price per email action or per ad', /\b5 (credits per acti|créditos por acci)|\b10 (credits|créditos) (stati|está)/i],
  ['six networks as a reason to pick another tool', /zes netwerken wilt|publish to six networks/i],
  ['the client always approves', /jij het in je portaal hebt goedgekeurd|you have approved it in your portal|tú lo apruebes en tu portal/i],
  ['a new version after a rejected blog', /Clyde maakt een nieuwe versie|Clyde makes a new version/i],
  ['connecting always goes through a login on the platform', /inlog bij het platform zelf|logging in on the platform itself|standaard OAuth|standard OAuth|OAuth estándar/i],
  ['the pause button stops everything', /één knop alles voor een klant op pauze|pauses everything for a client|pausa todo para un cliente/i],
  ['the agency name everywhere instead of ours', /in plaats van die van FutureMarketingAI|instead of those of FutureMarketingAI/i],
]

for (const locale of ['nl', 'en', 'es']) {
  test(`${locale}: no claims the app does not keep`, () => {
    const text = read(`messages/${locale}.json`)
    for (const [what, pattern] of GONE) assert.doesNotMatch(text, pattern, what)
  })
}

test('the llms files name the networks that report numbers per post', () => {
  for (const file of ['public/llms.txt', 'public/llms-full.txt']) {
    const lines = read(file).split('\n').filter((l) => /performance per post|tracking per post/i.test(l))
    assert.ok(lines.length > 0, file)
    for (const line of lines) assert.match(line, /per post on Instagram, Threads, YouTube and X/, file)
  }
})
