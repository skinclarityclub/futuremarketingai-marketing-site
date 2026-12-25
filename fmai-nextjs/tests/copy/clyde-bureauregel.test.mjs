// Guard: Clyde's instruction leaves "do agencies already work with Clyde?" open, in all three languages.
// Why: he often answered yes and that is not true. Daley chose this wording on 26 December 2026.
// Run: node --test tests/copy/clyde-bureauregel.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const rules = readFileSync(new URL('../../src/lib/chatbot/personas/clyde.ts', import.meta.url), 'utf8').split('\n')
const rule = rules.filter((line) => line.startsWith('- When they ask whether agencies already work with Clyde'))

test('there is exactly one rule for the question', () => assert.equal(rule.length, 1))

for (const [language, sentence] of [
  ['Dutch', 'Daar geef ik hier geen antwoord op. Je kunt wel zien hoe ik werk voor twee merken: SkinClarity Club en SalesLobe. Daar is FutureMarketingAI zelf het bureau.'],
  ['English', 'I do not answer that here. You can see how I work for two brands: SkinClarity Club and SalesLobe. There FutureMarketingAI itself is the agency.'],
  ['Spanish', 'Eso no lo respondo aquí. Sí puedes ver cómo trabajo para dos marcas: SkinClarity Club y SalesLobe. Ahí la agencia es la propia FutureMarketingAI.'],
]) {
  test(`${language}: the approved sentence is there word for word`, () => assert.ok(rule[0]?.includes(`${language}: "${sentence}"`)))
}

test('the rule forbids both a yes and a no', () => assert.match(rule[0] ?? '', /never say or suggest that agencies already work with Clyde or that none do/))
