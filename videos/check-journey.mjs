// Run with node videos/check-journey.mjs before publishing Lesson 00.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const read = name => readFileSync(new URL('./00/' + name, import.meta.url))
const video = read('Our-RxJS-Journey.mp4')
assert.equal(createHash('sha256').update(video).digest('hex'),
  'dfb2fbaeabeb2d0bf53c9bbdc0109b6c0e61e479bf63adeae12ed01c3dac8963',
  'The video should match the verified original MP4')

const text = name => read(name).toString('utf8').replaceAll('\r\n', '\n').trim()
const srt = text('Our-RxJS-Journey.en.srt')
const vtt = text('Our-RxJS-Journey.en.vtt')
assert.equal(vtt.replaceAll(' line:1%', ''), 'WEBVTT\n\n' + srt.replace(/(\d\d:\d\d:\d\d),(\d{3})/g, '$1.$2'))
assert.equal(vtt.split(' --> ').length - 1, 51)

const page = text('index.html')
const starts = [...page.matchAll(/data-start="([\d.]+)"/g)].map(match => Number(match[1]))
assert.deepEqual(starts, [0, 22.5, 41, 67.5, 89.5, 108.5, 130, 151.5])
for (const name of ['poster.jpg', 'Our-RxJS-Journey.mp4', 'Our-RxJS-Journey.en.vtt',
  'Our-RxJS-Journey.en.srt', 'lesson.css', 'lesson.js']) {
  assert.ok(page.includes('"' + name + '"') && read(name).length > 0, name)
}
console.log('Lesson 00 verified. Original MP4, 51 matching English cues and eight chapter starts.')
