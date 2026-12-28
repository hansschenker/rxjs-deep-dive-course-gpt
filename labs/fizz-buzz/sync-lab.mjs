import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { experiments } from './dist/scenario.mjs'

const file = new URL('FizzBuzz-Lab.html', import.meta.url)
const html = readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
const block = /<script id="observations" type="application\/json">([\s\S]*?)<\/script>/g
const matches = [...html.matchAll(block)]
assert.equal(matches.length, 1)
assert.doesNotMatch(html, /<script[^>]+\bsrc=|<link[^>]+rel=["']stylesheet/i)

const traces = experiments()
if (process.argv.includes('--write')) {
  const updated = html.replace(block,
    '<script id="observations" type="application/json">\n' + JSON.stringify(traces) + '\n</script>')
  writeFileSync(file, updated)
} else {
  assert.deepEqual(JSON.parse(matches[0][1]), traces, 'Run npm run sync:lab after changing the experiment.')
}
console.log('The three offline traces match the RxJS 7.8.2 experiments.')
