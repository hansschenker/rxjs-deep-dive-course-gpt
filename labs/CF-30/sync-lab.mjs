// Keep the presentation editable. Replace only the section containing the local runtime.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { replay } from './dist/CF-30.scenario.mjs'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
  .replaceAll('\r\n', '\n').trimEnd()
const file = 'Inbox-Lab.html'
const html = read(file)
const source = read('dist/CF-30.mjs') + '\n' + read('dist/CF-30.scenario.mjs')
const names = new Set()
const core = source.replace(/^import \{ (.+?) \} from 'rxjs';\n/gm, (_, imports) => {
  imports.split(', ').forEach(name => names.add(name))
  return ''
}).replace(/^import .* from '(?:rxjs\/testing|\.\/CF-30\.mjs)';\n/gm, '')
  .replaceAll('export const ', 'const ')
assert.doesNotMatch(core, /^(import|export) /m)
const runtime = [
  read('node_modules/rxjs/dist/bundles/rxjs.umd.min.js'),
  'const runInbox = (() => {',
  'const { ' + [...names].join(', ') + ' } = rxjs',
  'const { TestScheduler } = rxjs.testing',
  core,
  'return replay',
  '})()'
].join('\n')

// Confirm that the browser adapter preserves all observations, including lifetimes.
const browserReplay = runInNewContext(runtime + '\nrunInbox', {}, { timeout: 4000 })
for (const run of ['arrival', 'ordered', 'cache', 'unhandled', 'recovery', 'exhausted']) {
  for (const wait of [5, 25]) {
    assert.equal(JSON.stringify(browserReplay(run, wait)), JSON.stringify(replay(run, wait)), run)
  }
}
const start = '<!-- CF-30 runtime -->'
const end = '<!-- end runtime -->'
assert.equal(html.split(start).length, 2)
assert.equal(html.split(end).length, 2)
assert.doesNotMatch(html, /<script[^>]+\bsrc=/i)
const updated = [
  html.slice(0, html.indexOf(start) + start.length),
  '<script>', runtime, '</script>',
  '<!--', read('node_modules/rxjs/LICENSE.txt'), '-->',
  html.slice(html.indexOf(end))
].join('\n')
if (process.argv.includes('--write')) {
  writeFileSync(new URL(file, import.meta.url), updated + '\n')
} else {
  assert.ok(html === updated, 'Run npm run sync:lab after changing the workflows.')
  console.log('All six offline runs match the compiled RxJS workflows at both retry delays.')
}

// The comparison displays measured results from the same workflows as the terminal.
const { delayGroups, runReaders, spread, summarize } = await import('./dist/CF-30.readers.mjs')
const labFile = 'Retry-Lab.html'
const lab = read(labFile)
const observations = Object.fromEntries(delayGroups.map(n => [n, summarize(runReaders(spread(n)))]))
const dataBlock = /<script id="observations" type="application\/json">[\s\S]*?<\/script>/g
assert.equal(lab.match(dataBlock)?.length, 1)
assert.doesNotMatch(lab, /<script[^>]+\bsrc=/i)
const synced = lab.replace(dataBlock, '<script id="observations" type="application/json">\n'
  + JSON.stringify(observations, null, 2) + '\n</script>')
if (process.argv.includes('--write')) {
  writeFileSync(new URL(labFile, import.meta.url), synced + '\n')
} else {
  assert.equal(synced, lab, 'Run npm run sync:lab to refresh the 100-reader comparison.')
  console.log('The offline Retry Lab matches all four 100-reader schedules.')
}
