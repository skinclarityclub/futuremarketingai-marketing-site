import { test, expect } from '@playwright/test'
import { limitState } from '../../src/lib/chatbot/message-limit'
import { classifyChatError } from '../../src/lib/chatbot/chat-error'
import { buildSystemMessages } from '../../src/lib/chatbot/prompt-builder'
import { clydePersona } from '../../src/lib/chatbot/personas'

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
