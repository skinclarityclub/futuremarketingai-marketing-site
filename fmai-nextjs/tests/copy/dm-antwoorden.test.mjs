// Copy guard: every DM answer Clyde writes himself waits for approval, so the site never says he can answer on his own.
// Run: node --test tests/copy/dm-antwoorden.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const ALONE = /zelf (laten )?antwoorden|antwoordt? zelf|answers? (on his own|by himself)|respond[ae]r? solo/i

for (const [locale, approve] of [['nl', /keurt het goed/], ['en', /approve it/], ['es', /la apruebas/]]) {
  test(`${locale}: the lead qualifier page says that his DM answers wait for approval`, () => {
    const page = JSON.parse(read(`messages/${locale}.json`))['skills-lead-qualifier']
    assert.match(page.features.feature3.body, approve)
    assert.doesNotMatch(JSON.stringify(page), ALONE)
  })
}

test('llms-full.txt carries the same English sentence as the page', () => {
  const line = read('public/llms-full.txt').split('\n').find((l) => l.startsWith('From post to lead.'))
  assert.ok(line.includes(JSON.parse(read('messages/en.json'))['skills-lead-qualifier'].features.feature3.body))
  assert.doesNotMatch(line, /other DMs get an answer/)
})
