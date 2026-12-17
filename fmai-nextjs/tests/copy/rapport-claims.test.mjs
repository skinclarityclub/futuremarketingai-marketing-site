// Copy guard: no client-facing monthly report and no WhatsApp PDF for the weekly report.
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
