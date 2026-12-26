// The HTML is the editable presentation. Only the marked runtime is generated.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const html = read('Ticket-Lab.html')
const source = read('dist/CF-26.mjs')
const bundle = read('node_modules/rxjs/dist/bundles/rxjs.umd.min.js')
const license = read('node_modules/rxjs/LICENSE.txt')
const core = source.replace(/^import (\{.*?\}) from 'rxjs';/m, 'const $1 = rxjs').replaceAll('export const ', 'const ')
assert.doesNotMatch(core, /^(import|export) /m)
assert.doesNotMatch(html, /<script[^>]+\bsrc=/i)
const begin = '<!-- CF-26 runtime -->'
const end = '<!-- end runtime -->'
assert.equal(html.split(begin).length, 2)
assert.equal(html.split(end).length, 2)
const updated = [
  html.slice(0,html.indexOf(begin) + begin.length),
  '<script>', bundle.trimEnd(), '</script>',
  '<script>', core.trimEnd(), '</script>',
  '<!--', license.trimEnd(), '-->',
  html.slice(html.indexOf(end))
].join('\n')
if (process.argv.includes('--write')) {
  writeFileSync(new URL('Ticket-Lab.html', import.meta.url), updated)
} else {
  assert.ok(html === updated, 'Run npm run sync:lab after changing the shared workflows.')
  console.log('Ticket Lab matches the compiled workflows, RxJS bundle and license.')
}
