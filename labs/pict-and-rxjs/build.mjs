// node build.mjs /path/to/rxjs-animations with its dependencies installed
import { resolve } from 'node:path'
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const lab = resolve(process.argv[2])
const here = fileURLToPath(new URL('.',import.meta.url))
const fromLab = createRequire(resolve(lab,'package.json'))
const { build } = fromLab('esbuild')
const read = name => readFile(resolve(here,name),'utf8')
const dep = name => readFile(resolve(lab,'node_modules',name),'utf8')
assert.equal(fromLab('rxjs/package.json').version,'7.8.2')
assert.equal(fromLab('esbuild/package.json').version,'0.21.5')
const {outputFiles} = await build({
  stdin:{contents:await read('lesson.ts'),loader:'ts',sourcefile:'lesson.ts',resolveDir:lab},
  bundle:true, platform:'browser', target:'es2022', minify:true, legalComments:'inline', write:false
})
const licenses = [
  'Adapted for the course from rxjs-animations a12b86d8b08d2a7234e986f52e2e301e206b9f1f.',
  'RxJS 7.8.2, bundled and minified. Apache-2.0.', await dep('rxjs/LICENSE.txt'),
  'tslib 2.8.1', await dep('tslib/CopyrightNotice.txt')
].join('\n')
const css = await read('lesson.css')
const html = (await read('lesson.html'))
  .replace('/*STYLE*/',()=>css)
  .replace('/*BUNDLE*/',()=>outputFiles[0].text.replaceAll('</script','<\\/script'))
  .replace('</html>',()=> '<!--\n'+licenses.replaceAll('--','–')+'\n-->\n</html>')
await writeFile(resolve(here,'Pict-and-RxJS.html'),html)
