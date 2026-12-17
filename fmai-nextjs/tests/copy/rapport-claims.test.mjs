// Copy guard: no client-facing monthly report (also not in the price copy and the bot/LLM texts) and no WhatsApp PDF for the weekly report.
// Why: per client only the weekly report exists, shown in the app; it is not sent as a PDF over WhatsApp.
// Run: node --test tests/copy/rapport-claims.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const load = (locale) =>
  JSON.parse(readFileSync(new URL(`../../messages/${locale}.json`, import.meta.url), 'utf8'))

const get = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj)

for (const locale of ['nl', 'en', 'es']) {
  const m = load(locale)

  test(`${locale}: skills overview does not promise a monthly report per client`, () => {
    for (const path of ['skills-index.measure.sub', 'skills-index.tools.rows.reporting.clyde']) {
      const text = get(m, path)
      assert.equal(typeof text, 'string', `${locale} ${path} is missing`)
      assert.doesNotMatch(text, /maand|month|mensual/i, `${locale} ${path}: ${text}`)
      assert.match(text, /week/i, `${locale} ${path} should still name the weekly report`)
    }
  })
}

for (const locale of ['nl', 'en']) {
  test(`${locale}: Sunday demo shows the weekly report in the app, not as a WhatsApp PDF`, () => {
    const s6 = get(load(locale), 'home.week.screens.s6')
    assert.ok(s6 && Object.keys(s6).length >= 11, `${locale} home.week.screens.s6 is missing or incomplete`)
    assert.match(`${s6.n5} ${s6.n7} ${s6.n10} ${s6.n11}`, /\bapp\b/i, `${locale} s6 should say the report is in the app`)
    for (const [key, text] of Object.entries(s6)) {
      assert.doesNotMatch(text, /pdf|whatsapp/i, `${locale} s6.${key}: ${text}`)
    }
  })
}

// Price copy: the monthly report (100 credits) is not delivered to any client, so it is not priced either.
// The SEO page keeps its monthly report on purpose: that one is real (skills-seo-geo.*).
const MONTHLY = /maandrapport|maandelijks\w*\s+(rapport|rapportage)|monthly\s+(\w+\s+){0,2}report|informe\s+(\w+\s+){0,3}mensual|reporte\s+mensual/i
// A full number: 1.350 or 1,350 but not 1,350,000 or 11,350.
const OLD_AMOUNT = /(?<![\d.,])1[.,\s]?350(?![\d]|[.,]\d)/
const NEW_AMOUNT = (locale) => (locale === 'en' ? /(?<![\d.,])1,250(?![\d]|[.,]\d)/ : /(?<![\d.,])1\.250(?![\d]|[.,]\d)/)
// In the bot and LLM files only the price lines count: the SEO sections there may name the real monthly SEO report.
const PRICE_LINE = /credit|créditos|\bEUR\b|SEO\/GEO[- ]check/i
const strings = (o, out = []) => {
  for (const v of Object.values(o)) {
    if (typeof v === 'string') out.push(v)
    else if (v && typeof v === 'object') strings(v, out)
  }
  return out
}

for (const locale of ['nl', 'en', 'es']) {
  test(`${locale}: price page does not price a monthly report and shows the corrected example month`, () => {
    const m = load(locale)
    for (const text of strings(m.pricing)) {
      assert.doesNotMatch(text, MONTHLY, `${locale} pricing: ${text}`)
      assert.doesNotMatch(text, OLD_AMOUNT, `${locale} pricing still has the old amount: ${text}`)
    }
    assert.match(m.pricing.month.guideline, NEW_AMOUNT(locale), `${locale} guideline should say about 1,250`)
  })
}

for (const file of [
  'src/lib/chatbot/knowledge/support-kb.ts',
  'src/lib/chatbot/knowledge/concierge-kb.ts',
  'public/llms.txt',
  'public/llms-full.txt',
]) {
  test(`${file}: no monthly report and no old example-month amount in the price answers`, () => {
    const text = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')
    for (const line of text.split(/\r?\n/).filter((l) => PRICE_LINE.test(l))) {
      assert.doesNotMatch(line, MONTHLY, line)
    }
    assert.doesNotMatch(text, OLD_AMOUNT)
  })
}

// The guard itself: what it must and must not catch.
test('guard regexes', () => {
  for (const bad of ['a monthly client performance report', 'monthly report', 'informe de rendimiento mensual', 'reporte mensual', 'maandelijkse rapportage', 'een maandrapport']) {
    assert.match(bad, MONTHLY, bad)
  }
  assert.doesNotMatch('A weekly report every Friday', MONTHLY)
  for (const bad of ['1.350', '1,350', '1350', 'ongeveer 1.350 van']) assert.match(bad, OLD_AMOUNT, bad)
  for (const ok of ['1,350,000 impressions', '11,350', '150 credits over three months']) assert.doesNotMatch(ok, OLD_AMOUNT, ok)
  assert.match('about 1,250 of', NEW_AMOUNT('en'))
  for (const bad of ['11,250', '1,250,000']) assert.doesNotMatch(bad, NEW_AMOUNT('en'), bad)
  for (const bad of ['11.250', '1.250.000']) assert.doesNotMatch(bad, NEW_AMOUNT('nl'), bad)
})
