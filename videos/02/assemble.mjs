// Run from a course checkout to prepare a NEW local folder outside the checkout.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'
const root = fileURLToPath(new URL('./', import.meta.url))
const lab = resolve(root,'../../labs/video-course')
if (!process.argv[2]) throw new Error('Supply a new local Module-02 directory.')
const to = resolve(process.argv[2])
const checkout = resolve(root,'../..')
if (to===checkout || to.startsWith(checkout+'/') || to.startsWith(checkout+'\\') || existsSync(to))
  throw new Error('Use a new folder outside this checkout.')
const samples = join(to,'samples')
mkdirSync(samples,{recursive:true})
const copy = (from, dest) => cpSync(from,dest,{recursive:true})
for (const file of ['Production','chapters.json','samples/index.html','samples/build-browser.mjs','samples/assets'])
  copy(join(root,file),join(to,file))
for (const item of JSON.parse(readFileSync(join(root,'Production/script.json'),'utf8')))
  for (const ext of ['srt','vtt']) {
    const name = item.stem+'.en.'+ext
    copy(join(root,name),join(to,name))
  }
copy(join(root,'samples/README.md.in'),join(samples,'README.md'))
const instructions = join(to, 'Production/README.md')
writeFileSync(instructions, readFileSync(instructions, 'utf8').replace('../samples/README.md.in', '../samples/README.md'))
for (const file of ['02','package-lock.json','tsconfig.json','.gitignore']) copy(join(lab,file),join(samples,file))
const pkg = JSON.parse(readFileSync(join(lab,'package.json'),'utf8'))
pkg.scripts = Object.fromEntries(['build','test','demo:02'].map(name=>[name,pkg.scripts[name]]))
writeFileSync(join(samples,'package.json'),JSON.stringify(pkg,null,2)+'\n')
execFileSync(process.execPath,[join(to,'Production/build-player.mjs')],{stdio:'inherit'})
console.log('Run npm ci, npm test and node build-browser.mjs inside the new samples folder.')
