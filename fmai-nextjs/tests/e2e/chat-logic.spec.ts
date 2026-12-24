import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import { limitState } from '../../src/lib/chatbot/message-limit'
import { classifyChatError } from '../../src/lib/chatbot/chat-error'
import { buildSystemMessages } from '../../src/lib/chatbot/prompt-builder'
import { clydePersona } from '../../src/lib/chatbot/personas'
import { getChatbotTiers } from '../../src/lib/chatbot/tool-data'
import { contactConfirmationTemplate } from '../../src/lib/email/contact-templates'

// Pure-logic spec (no browser, no API). Runs under any project; fast.
test('limitState', () => {
  expect(limitState(0)).toEqual({ remaining: 15, warn: false, atLimit: false })
  expect(limitState(12)).toEqual({ remaining: 3, warn: true, atLimit: false })
  expect(limitState(15)).toEqual({ remaining: 0, warn: false, atLimit: true })
  expect(limitState(40)).toEqual({ remaining: 0, warn: false, atLimit: true })
})

// The rule used to sit in a knowledge block that loads on English words: none of 7 wrong answers about spots had seen it.
test('the rule about introductory spots is always in the instructions', () => {
  const text = buildSystemMessages(clydePersona, { topics: [], knowledgeContent: '', estimatedTokens: 0 }, { language: 'es' })
    .map((m) => m.content)
    .join('\n')
  expect(text).toContain('never say or suggest how many are taken, free or left')
})

test('classifyChatError', () => {
  const now = 1_000_000
  expect(classifyChatError(undefined, now)).toBeNull()
  const body = JSON.stringify({
    error: 'Rate limit exceeded',
    limitType: 'ip',
    resetAt: now + 150_000,
  })
  expect(classifyChatError(new Error(body), now)).toEqual({ kind: 'rate-limit', minutes: 3 })
  expect(
    classifyChatError(new Error(JSON.stringify({ error: 'Rate limit exceeded' })), now)
  ).toEqual({ kind: 'rate-limit', minutes: 1 })
  expect(classifyChatError(new Error('Failed to fetch the chat response.'), now)).toEqual({
    kind: 'failed',
  })
  expect(classifyChatError(new Error('{"error":"Invalid JSON body"}'), now)).toEqual({
    kind: 'failed',
  })
  expect(
    classifyChatError(
      new Error('{"error":"Please don\'t share personal information like email"}'),
      now
    )
  ).toEqual({ kind: 'rejected', reason: 'personal' })
  expect(
    classifyChatError(new Error('{"error":"Message too long (max 2000 characters)"}'), now)
  ).toEqual({ kind: 'rejected', reason: 'too-long' })
  expect(classifyChatError(new Error('{"error":"Message cannot be empty"}'), now)).toEqual({
    kind: 'failed',
  })
})

// qualify_lead renders no card and states no score; the demo books the call in its own
// step, so the fit step must not chain book_call, nor point at a panel that no longer exists.
test('demo prompt: fit step states no score and does not chain book_call, no side panel', () => {
  const text = buildSystemMessages(
    clydePersona,
    { topics: [], knowledgeContent: '', estimatedTokens: 0 },
    { language: 'nl', demoMode: true }
  )
    .map((m) => m.content)
    .join('\n')
  expect(text).not.toMatch(/side panel/i)
  expect(text).toContain('qualify_lead')
  expect(text).toMatch(/never state a score/)
  expect(text).not.toMatch(/also call book_call/)
  expect(text).not.toMatch(/hot or warm/)
})

// With one Dutch example the buttons under 40 of 81 English test answers were Dutch (23 Dec 2026).
test('Clyde has an example of the buttons in every language', () => {
  const text = buildSystemMessages(clydePersona, { topics: [], knowledgeContent: '', estimatedTokens: 0 }, { language: 'en' })
    .map((m) => m.content)
    .join('\n')
  for (const chips of ['Calculate my ROI | Show the case study | Book a call', 'Calcular mi ROI | Ver el caso de estudio | Reservar una llamada', 'Bereken mijn ROI | Laat de case study zien | Plan een gesprek']) {
    expect(text).toContain(`CHIPS: ${chips}`)
  }
})

// The site text is the source. Clyde, his cards, the llms files and the confirmation mail said 48 hours while the site said 3 business days.
test('Clyde, his cards, the llms files and the mail name the same terms as the site', () => {
  const site = readFileSync('messages/nl.json', 'utf8')
  const only = (pattern: RegExp) => {
    const found = [...new Set([...site.matchAll(pattern)].map((m) => m[1]))]
    expect(found, `the site names one term for ${pattern}`).toHaveLength(1)
    return found[0]
  }
  const apply = only(/binnen (\d+) werkdagen/g)
  const revenue = only(/jaaromzet onder (€\d+K)/g)
  const mailDays = only(/binnen (\d+ tot \d+) werkdagen/gi).replace('tot', 'to')

  const knowledge = clydePersona.topicDefinitions.map((t) => t.content).join('\n')
  const mail = (['nl', 'en', 'es'] as const).map((locale) => contactConfirmationTemplate({ name: 'A', email: 'a@example.com', company: 'B', message: 'x', locale })).join('\n')
  // each text with the terms it may name: an application and a message have a different one, so swapping them must fail too
  const sources: Array<[string, string, string[]]> = [
    ['knowledge', `${clydePersona.staticPrefix}\n${knowledge}`, [apply, mailDays]],
    ['cards', readFileSync('src/components/chatbot/tool-results/cardI18n.ts', 'utf8'), [apply]],
    ['llms.txt', readFileSync('public/llms.txt', 'utf8'), [apply]],
    ['llms-full.txt', readFileSync('public/llms-full.txt', 'utf8'), [apply]],
    ['mail', mail, [mailDays]],
  ]
  // sees a term as "within 3 business days" in three languages; "in 2 days" or a number in words is out of its reach
  const term = /(?:within|binnen|en) (\d+(?: (?:to|tot|a) \d+)?) (hours?|uur|horas?|business days|werkdagen|días laborables)/gi
  for (const [name, text, allowed] of sources) {
    const terms = [...text.matchAll(term)].map((m) => (/hour|uur|hora/i.test(m[2]) ? m[0] : m[1].replace(/tot|a/, 'to')))
    expect([...new Set(terms)].sort(), name).toEqual([...allowed].sort())
  }
  expect(clydePersona.staticPrefix).toContain(revenue)
  expect(knowledge).toContain(revenue)
  // these three were in the knowledge files only, which load on certain words, and he made up the rest
  for (const fact of [
    'FutureMarketingAI is in Tallinn, Estonia, and works remotely',
    'Extra credits, excl. VAT: 500 credits EUR 40, 2,000 credits EUR 160, 5,000 credits EUR 400. Packs can be added up: two packs of 500 credits is 1,000 credits for EUR 80. Those are the only pack sizes, there is no pack of 1,000. Every pack costs the same per credit, so never call a pack or a combination cheaper, better value or more efficient, and never work out what another pack would cost instead. The only reason to buy two packs of 500 is needing 1,000 credits',
    // live he said "12 paid months fixed, after that you can cancel per month"
    'Cancelling per month also holds during the 12 paid months: only the price is fixed, the agency is not tied',
    // on 24 December he said credits never expire, that there are no clients yet, and that the fixed price survives a break
    'Clients: two client brands work with Clyde, SkinClarity Club',
    'Included credits expire at the end of the month. Bought extra credits stay valid for 12 months',
    'If an agency stops, pauses or skips a month, its price protection lapses, also within the 12 paid months',
    'Je zegt per maand op, vóór de volgende periode, zonder boete. De precieze regels staan in de voorwaarden.',
    'You cancel per month, before the next period, without a fee. The exact rules are in the terms.',
  ]) expect(clydePersona.staticPrefix).toContain(fact)
  // cancelling follows the pricing page, so a line about it never names a notice period
  expect(site).toContain('Je zegt per maand op, vóór de volgende periode')
  expect(site).toContain('Stop of pauzeer je, dan vervalt die bescherming')
  expect(site).toContain('Inbegrepen credits vervallen aan het eind van de maand')
  expect(site).toContain('Bijgekochte credits blijven 12 maanden geldig')
  expect(knowledge).toContain('cancel monthly, before the next period')
  const cancel = `${knowledge}\n${(['nl', 'en', 'es'] as const).flatMap((l) => getChatbotTiers(l).flatMap((x) => x.features)).join('\n')}`.split('\n').filter((line) => /cancel monthly|maandelijks opzegbaar|cancelación mensual/i.test(line))
  expect(cancel.length).toBeGreaterThanOrEqual(6)
  for (const line of cancel) expect(line).not.toMatch(/notice|opzegtermijn|preaviso|\d+ (?:days|dagen|días)/i)
})
