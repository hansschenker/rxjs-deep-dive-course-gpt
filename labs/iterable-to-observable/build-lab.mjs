import { readFile, writeFile } from 'node:fs/promises'

const file = path => new URL(path, import.meta.url)
const read = path => readFile(file(path), 'utf8')
const rx = './node_modules/rxjs/'
const bundle = rx + 'dist/bundles/rxjs.umd.min.js'
const { version } = JSON.parse(await read(rx + 'package.json'))
if (version !== '7.8.2') throw new Error('Install the pinned RxJS 7.8.2 dependency')
const license = await read(rx + 'LICENSE.txt')
const header = '/* RxJS 7.8.2 • https://github.com/ReactiveX/rxjs/tree/7.8.2\n' +
  'Local distribution: source map link removed.\n' + license + '\n*/\n'
let html = await read('board.html')
for (const path of [bundle, './board.js']) {
  const tag = '<script src="' + path + '"></script>'
  if (!html.includes(tag)) throw new Error('Missing script tag for ' + path)
  let js = await read(path)
  if (path === bundle) js = header + js.replace(/^\/\/# sourceMappingURL=.*$/m, '')
  if (/<\/script/i.test(js)) throw new Error('Unsafe closing script tag')
  html = html.replace(tag, () => '<script>\n' + js + '\n</script>')
}
await writeFile(file('Pull-Push-Lab.html'), html)
