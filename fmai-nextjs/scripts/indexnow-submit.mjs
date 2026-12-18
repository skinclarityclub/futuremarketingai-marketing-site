// Submits every sitemap URL to IndexNow (Bing, Yandex, Naver, Seznam, Yep; Google does not take part).
// Why: Bing/Copilot freshness. IndexNow promises notification, not a recrawl.
// Usage (after a deploy that changed content): node scripts/indexnow-submit.mjs [--dry]
const HOST = 'future-marketing.ai'
const KEY = 'baf233fd76aacdc7ac920f27149bd29d'
const dry = process.argv.includes('--dry')

const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text()
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (urlList.length === 0) throw new Error('sitemap.xml returned no <loc> entries')

const keyRes = await fetch(`https://${HOST}/${KEY}.txt`)
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) {
  throw new Error(`key file https://${HOST}/${KEY}.txt is not live yet (status ${keyRes.status}); deploy first`)
}

console.log(`${urlList.length} URLs${dry ? ' (dry run, nothing sent)' : ''}`)
if (!dry) {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
  })
  console.log('IndexNow response', res.status, res.statusText)
  if (res.status !== 200 && res.status !== 202) process.exit(1)
}
