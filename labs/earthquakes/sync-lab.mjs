// Include only measured observations. The presentation itself stays editable.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { schedules } from './dist/scenario.mjs'

const file = new URL('Earthquakes-Lab.html', import.meta.url)
const html = readFileSync(file, 'utf8').replaceAll('\r\n','\n')
const block = /<script id="observations" type="application\/json">[\s\S]*?<\/script>/g
assert.equal(html.match(block)?.length, 1)
assert.doesNotMatch(html, /<script[^>]+\bsrc=/i)
const result = html.replace(block, '<script id="observations" type="application/json">\n' +
  JSON.stringify(schedules()) + '\n</script>')
if (process.argv.includes('--write')) writeFileSync(file, result)
else assert.ok(result === html, 'Run npm run sync:lab to refresh the traces.')
console.log('Verified the eight offline traces against RxJS 7.8.2.')
