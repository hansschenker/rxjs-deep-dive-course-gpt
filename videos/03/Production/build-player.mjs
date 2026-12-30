// Run with Node.js from any directory. No packages or web server are required.
// The generated player embeds the English captions and highlighted TypeScript.
// Keep the MP4s, poster JPEGs and downloadable subtitles alongside index.html.
import { readFileSync, writeFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const folder = fileURLToPath(new URL('../', import.meta.url))
const read = file => readFileSync(resolve(folder, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
const timeline = JSON.parse(read('chapters.json'))
const descriptions = [
  {
    stem: '03-1-initiative',
    phase: 'Intuition',
    title: 'What changes when the producer takes the initiative?',
    short: 'Pull and push',
    question: 'Both readers get the same four cards in one turn. Who asks for the next card?',
    inputs: ['"B"', '"Be"', '"Ber"', '"Bern"'],
    label: 'Search cards in order',
    example: 'Follow the four cards',
    explanation: 'Count the requests it takes to read four cards and discover the end. Then check which cards arrive before subscribe returns. What changes when you delay delivery by 10 ms?'
  },
  {
    stem: '03-2-notifications',
    phase: 'Specification',
    title: 'What does an Observer hear?',
    short: 'Notifications',
    question: 'Both runs deliver A. Can you tell which one failed by looking at the value alone?',
    inputs: ['A → complete', 'A → error'],
    label: 'Two source recordings',
    example: 'Read the notifications',
    explanation: 'Use materialize() to inspect each source notification as a value. Which record tells you how the source ended? Now try cancelling the subscription while the source is still open.'
  },
  {
    stem: '03-3-results',
    phase: 'Verification',
    title: 'One result or many over time?',
    short: 'Two jobs',
    question: 'The platform arrives before the fare. When can the traveller see it? When can the printer use both?',
    inputs: ['A · 30 ms', 'B · 10 ms'],
    label: 'Time until each job delivers its answer',
    example: 'Compare merge and forkJoin',
    explanation: 'Trace both jobs on a virtual clock. Now keep B’s answer at 10 ms and delay its completion until 50 ms. Which delivery moves?'
  }
]

const escapeHTML = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
function highlight(text) {
  // Tokenise the three short samples with one pass over the original text.
  const tokens = /\/\/[^\n]*|'(?:\\.|[^'\\])*'|\b(?:import|from|export|type|as|const|let|return|if|else|while|for|of|new|break|readonly)\b|\b(?:true|false|\d+)\b|[\w$]+(?=\()|[<>&]/g
  return text.replace(tokens, word => {
    if (/^[<>&]$/.test(word)) return escapeHTML(word)
    const kind = word.startsWith('//') ? 'comment'
      : word.startsWith("'") ? 'string'
      : /^(true|false|\d+)$/.test(word) ? 'value'
      : /^(import|from|export|type|as|const|let|return|if|else|while|for|of|new|break|readonly)$/.test(word) ? 'keyword'
      : 'func'
    return '<span class="' + kind + '">' + escapeHTML(word) + '</span>'
  })
}

const captionRows = text => text.trim().split(/\n[ \t]*\n+/).flatMap(block => {
  const lines = block.split('\n')
  const i = lines.findIndex(line => line.includes('-->'))
  if (i < 0) return []
  const times = lines[i].match(/(?:\d+:)?\d\d:\d\d[.,]\d{3}/g)
  assert.equal(times?.length, 2, 'Each subtitle must have one start and one end')
  return [[...times.map(stamp => stamp.replace(',', '.').split(':').reduce((n, part) => n * 60 + Number(part), 0)), lines.slice(i+1).join(' ').trim()]]
})

assert.equal(timeline.length, descriptions.length)
const data = descriptions.map((info, i) => {
  const { stem } = info
  const { duration, chapters } = timeline[i]
  assert.ok(duration > 0 && chapters[0][0] === 0, 'Each lesson must start at zero')
  for (const [j, [time, name]] of chapters.entries()) {
    assert.ok(time < duration && name && (!j || time > chapters[j-1][0]), 'Check chapter order in ' + stem)
  }
  const english = read(stem + '.en.vtt')
  const rows = captionRows(english)
  assert.deepEqual(rows, captionRows(read(stem + '.en.srt')), 'Caption formats disagree in ' + stem)
  assert.ok(rows.length && rows.every(([a,b,text],j) => a >= 0 && b > a && b < duration + 0.05 && text && (!j || rows[j-1][1] <= a)), 'Check cue bounds in ' + stem)
  const file = 'samples/03/' + stem + '.mts'
  return {
    ...info, id: '03.' + (i+1), number: i+1, poster: stem + '.jpg', duration, chapters,
    english, file, code: highlight(read(file))
  }
})
const payload = JSON.stringify(data).replaceAll('<', '\\u003c')

const html = String.raw`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#112740">
  <meta name="description" content="Module 03 of RxJS Deep Dive. Three videos, editable captions, searchable transcripts and three runnable TypeScript samples for offline study.">
  <title>From pull to push at Microsoft · RxJS Deep Dive</title>
  <style>* { box-sizing:border-box }
:root {
  --navy:#112740; --green:#006e65; --dim:#526879; --line:#d2dfdd; --paper:#f9faf6; --sea:#dcefe9;
  --mono:'SFMono-Regular', Consolas, 'Liberation Mono', monospace;
  color:var(--navy); background:var(--paper);
  font:16px/1.5 'Segoe UI', Helvetica, Arial, sans-serif;
}
body,h1,h2,p,ol,pre { margin:0 }
a,button { color:var(--green); text-decoration:none; text-underline-offset:.23em; font-weight:600 }
button { background:none; border:0; padding:0; font:inherit; cursor:pointer }
a:hover,.tools button:hover,.pick:hover { text-decoration:underline }
:focus-visible,.pick:focus-within { outline:3px solid #b64621; outline-offset:3px }
[hidden] { display:none!important }
.wrap { width:min(1232px,91%); margin-inline:auto }
header,.study { border-bottom:1px solid var(--line) }
.top,.brand,.lab,.module,.chapter-heading,.tools,#captions,.select-file,.study,.study div,.sample-body,.bottom,footer {
  display:flex; align-items:center; gap:23px
}
.top { min-height:74px }
.brand { color:var(--navy); font-size:1.3rem; letter-spacing:-.04em; font-weight:750; gap:13px }
.brand:hover,.lab:hover,nav a:hover { text-decoration:none }
.module { padding-left:24px; gap:14px; font-size:.97rem; font-weight:600; color:var(--dim); border-left:1px solid #bdcece }
.module span,nav .id { color:var(--green); font:650 .82rem var(--mono); letter-spacing:.06em; text-transform:uppercase }
.lab { margin-left:auto; background:var(--green); color:white; padding:9px 16px; border-radius:6px; display:inline-flex; gap:10px; font-size:.93rem; white-space:nowrap }
.lab:hover { background:#00504b }
nav { display:grid; grid-template-columns:repeat(3,1fr); gap:24px }
nav a { display:flex; align-items:center; gap:13px; position:relative; padding:17px 4px 14px; border-bottom:3px solid var(--line); color:var(--dim); font-size:1.01rem }
nav a:hover { border-color:#92b6af }
nav a[aria-current] { color:var(--navy); border-color:var(--green) }
nav .id { color:var(--dim); letter-spacing:.025em; border-radius:5px; background:#e9eeed; padding:4px 7px }
nav [aria-current] .id { background:var(--sea); color:var(--green) }
nav .clock { margin-left:auto; font:.83rem var(--mono); color:var(--dim) }
.intro { margin:clamp(18px,3.2vh,36px) 0 clamp(18px,2.65vh,30px) }
h1 { font-size:clamp(2.1rem,3.7vw,3.3rem); letter-spacing:-.051em; line-height:1.14; margin-bottom:.23em; text-wrap:balance }
.question { color:#385064; font-size:clamp(1rem,1.39vw,1.16rem); text-wrap:pretty }
.prediction { display:flex; align-items:center; flex-wrap:wrap; gap:10px 18px; justify-content:space-between }
.deck { display:flex; flex-wrap:wrap; gap:7px; list-style:none; margin:0; padding:0 }
.deck li { background:white; color:var(--navy); border:1px solid #b9cdca; border-radius:5px; padding:4px 9px; white-space:pre; font:600 1rem/1.4 var(--mono); box-shadow:0 2px 0 #d9e7e5 }
.deck[data-topic="3"] li:last-child { color:var(--green); border-color:#71aca6; background:#e5f6f1 }
.player { min-width:0 }
#chapter-title { line-height:1.45 }
#sample-link, #next { white-space:normal }
#download-ts { white-space:nowrap }
#transcript-note { margin:0 18px 8px; font-size:.94rem; color:var(--dim) }
#lines { overscroll-behavior:contain }
.find { display:flex; align-items:center; flex-wrap:wrap; margin:12px 18px; gap:6px 14px }
.find label { display:flex; gap:10px; align-items:center; padding:0 12px; max-width:430px; min-width:0; flex:1 1 175px; border:1px solid #9eb8b4; border-radius:6px; background:#fcfdfd; color:var(--green) }
.find label:focus-within { outline:2px solid var(--green); outline-offset:1px }
.find input { all:unset; min-width:0; box-sizing:border-box; width:100%; height:42px; cursor:text; color:var(--navy) }
.find input::-webkit-search-cancel-button { display:none }
.find button { flex-shrink:0; min-height:42px; padding:0 4px; font-weight:650 }
.find button:hover { text-decoration:underline }
#count { color:var(--dim); font-size:.92rem }
#lines mark { background:#ffe7a9; color:#112740; border-radius:.12em }
#lines:empty { display:none }
.watch { display:grid; grid-template-columns:minmax(0,2.3fr) minmax(318px,1fr); gap:clamp(25px,3.3vw,54px); align-items:start }
.frame { position:relative }
#spoken { display:grid; align-content:center; text-align:center; background:var(--navy); color:#fff; min-height:3.2em; font-size:clamp(1rem,1.48vw,1.22rem); padding:.3em .85em .5em; line-height:1.32; border-radius:0 0 10px 10px; text-wrap:balance }
.frame.with-text video { border-bottom-left-radius:0; border-bottom-right-radius:0 }
.frame.with-text video:not(:fullscreen)::cue { color:transparent; background-color:transparent; text-shadow:none }
#start { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); display:grid; place-items:center; color:var(--navy); background:#ffc45a; width:clamp(48px,9.5%,80px); aspect-ratio:1; border-radius:50%; box-shadow:0 3px 18px #1127404d }
#start:hover { background:#ffda8c }
video { display:block; width:100%; height:auto; aspect-ratio:16/9; border-radius:10px; background:var(--navy); scroll-margin-block:15px }
video::cue { font-family:'Segoe UI', Helvetica, Arial, sans-serif; background-color:rgba(6,19,32,.92); color:white; white-space:pre-wrap }
.tools,.chapter-heading,.study,.bottom { justify-content:space-between }
.tools { margin-top:10px; gap:8px 18px; font-size:.925rem; font-weight:600; color:var(--green); flex-wrap:wrap }
#captions { gap:8px; min-height:36px }
#caption-state { background:var(--sea); padding:3px 6px; border-radius:4px; font:600 .76rem var(--mono) }
#captions[aria-pressed=false] { color:var(--dim) }
#captions[aria-pressed=false] #caption-state { background:#e4eae9 }
#track-name { max-width:min(37vw,235px); overflow:hidden; white-space:nowrap; text-overflow:ellipsis }
.select-file { gap:16px; flex-wrap:wrap }
.pick { cursor:pointer; position:relative }
#choose-track { opacity:0; position:absolute; left:0; width:1px; height:1px }
#media-status { margin-top:10px; color:#98391f }
.chapter-heading { padding:0 4px 13px; border-bottom:1px solid var(--line) }
h2 { font-weight:700; font-size:1.45rem; letter-spacing:-.035em }
.time,time { color:var(--dim); font:.86rem var(--mono) }
.time { margin-right:7px }
ol { list-style:none; padding:8px 0 0 }
li button,#lines button { display:grid; grid-template-columns:13px 1fr auto; gap:10px; align-items:center; width:100%; padding:6px 11px; border-radius:6px; color:var(--navy); text-align:left; min-height:clamp(44px,3.74vw,54px); line-height:1.22; font-size:.98rem }
li button::before { content:''; justify-self:center; width:6px; height:6px; border-radius:50%; background:#afc2c2 }
li button:hover,#lines button:hover { background:#e9efec }
li button[aria-current],#lines [aria-current] { color:var(--green); background:var(--sea); font-weight:650 }
li button[aria-current]::before { border:6px solid transparent; border-right:0; width:0; height:0; border-left:9px solid var(--green); border-radius:0; background:none }
[aria-current] time { color:inherit; font-weight:600 }
.study { flex-wrap:wrap; margin:17px 0; padding:17px 0; border-top:1px solid var(--line); font-size:.95rem }
.study div { flex-wrap:wrap }
#sample-link { color:var(--navy) }
#sample-link span { color:var(--green); margin-left:3px }
.extras { display:grid; gap:12px }
details { background:white; border:1px solid var(--line); border-radius:8px; min-width:0; scroll-margin-block:8px }
summary { padding:14px 18px; font-weight:660; cursor:pointer }
summary::marker { color:var(--green) }
#transcript-label { margin-left:8px; font-size:.89rem; color:var(--dim); font-weight:400; overflow-wrap:anywhere }
.sample-body { padding:0 18px 16px; color:#385064 }
pre { border-radius:0 0 7px 7px; padding:22px; color:#f5f6f4; background:var(--navy); overflow:auto; tab-size:2 }
code { font:.94rem/1.6 var(--mono) }
.comment { color:#b6cbd1 }
.keyword { color:#fda286 }
.string,.value { color:#ffcf73 }
.func { color:#71e2d6 }
#lines { margin:0 14px 14px; max-height:min(450px,54vh); overflow:auto }
#lines button { grid-template-columns:56px 1fr; padding:9px 14px; line-height:1.4; overflow-wrap:anywhere }
#lines button span { white-space:pre-wrap }
#lines button:focus-visible { outline-offset:-3px }
.bottom { padding:18px 0; border-bottom:1px solid var(--line) }
.tip,footer { color:var(--dim); font-size:.89rem }
#next { color:var(--green); font-size:.98rem }
footer { padding:18px 0 25px; font-size:.84rem; flex-wrap:wrap; gap:7px 24px }
footer span:last-child { margin-left:auto }
@media(max-width:980px) {
  .wrap { width:min(91%,800px) }
  .prediction { gap:13px }
  .watch { grid-template-columns:100%; gap:24px }
  .chapter-heading { padding-bottom:8px }
  .chapters ol { display:grid; grid-template-columns:1fr 1fr; column-gap:16px }
  .study,.study div { gap:14px 22px }
  .top { gap:18px }
  .module { display:grid; gap:0; font-size:.9rem; padding-left:18px }
  nav { gap:16px }
  nav a { gap:8px }
  nav .clock { display:none }
  .bottom { flex-wrap:wrap; gap:12px }
  footer span:last-child { margin-left:0 }
}
@media(max-width:710px) {
  .deck { gap:5px }
  .deck li { padding:3px 7px; font-size:.89rem }
  .top { padding:13px 0; flex-wrap:wrap; gap:12px 5px }
  .brand { font-size:1.13rem; gap:8px }
  .brand svg { width:30px }
  .lab { padding:8px 10px; gap:6px; font-size:.88rem }
  .lab svg { width:18px }
  .module { border:none; padding:0; order:3; display:flex; flex-wrap:wrap; gap:3px 10px; width:100%; font-size:.89rem; line-height:1.15 }
  .module span { font-size:.75rem }
  nav { gap:8px }
  nav a { display:block; font-size:.86rem; padding:13px 0 10px; line-height:1.22 }
  nav .id { display:block; background:none!important; padding:0 0 3px; font-size:.8rem }
  h1 { font-size:clamp(1.8rem,6vw,2.1rem) }
  video { border-radius:6px }
  .tools { gap:6px 16px; margin-top:8px; font-size:.9rem }
  .select-file { min-height:32px }
  .chapters ol { display:block }
  .study { margin-top:12px }
  .study,.sample-body,footer { align-items:flex-start; flex-direction:column; gap:10px }
  .study div { gap:7px 16px }
  .sample-body .lab { margin:0 }
  pre { padding:14px }
  code { font-size:.85rem }
}
@media(max-width:370px) {
  .deck li { font-size:.82rem; padding-inline:5px }
  .lab svg { display:none }
  .brand { font-size:1.03rem }
  nav a { font-size:.78rem }
}
</style>
</head>
<body>
  <header>
    <div class="wrap top">
      <a class="brand" href="#03.1" aria-label="RxJS Deep Dive, first video">
        <svg width="40" height="32" viewBox="0 0 40 32" fill="none" aria-hidden="true">
          <path d="M4 8h32M4 24h32" stroke="#00766d" stroke-width="3"/>
          <path d="M4 24C20 24 19 8 36 8" stroke="#e4583f" stroke-width="3"/>
          <g fill="#112740"><circle cx="4" cy="8" r="4"/><circle cx="36" cy="8" r="4"/><circle cx="4" cy="24" r="4"/><circle cx="36" cy="24" r="4"/></g>
        </svg>
        RxJS Deep Dive
      </a>
      <div class="module"><span>Module 03</span> From pull to push at Microsoft</div>
      <a href="./samples/index.html" class="lab" id="lab">
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16"/></svg>
        Run samples
      </a>
    </div>
  </header>
  <main class="wrap">
    <noscript>Enable JavaScript for chapters, captions and examples. The MP4s in this directory can also play directly in your video player.</noscript>
    <nav id="lessons" aria-label="Module videos"></nav>
    <div class="intro" aria-live="polite">
      <h1 id="title"></h1>
      <div class="prediction">
        <p class="question" id="question"></p>
        <ul class="deck" id="inputs" aria-label="Inputs"></ul>
      </div>
    </div>
    <div class="watch">
      <div class="player">
        <div class="frame">
          <video id="lesson" controls playsinline preload="metadata" width="1920" height="1080"></video>
          <button type="button" id="start" aria-label="Play video" aria-controls="lesson">
            <svg viewBox="0 0 40 40" width="48%" aria-hidden="true"><path fill="currentColor" d="M11 4 36 20 11 36Z"/></svg>
          </button>
        </div>
        <div hidden id="spoken" aria-hidden="true"></div>
        <div class="tools">
          <button type="button" id="captions" aria-controls="lesson" aria-pressed="true">
            <svg aria-hidden="true" viewBox="0 0 26 20" width="23" height="18" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="1" y="1" width="24" height="18" rx="3"/><path d="M11 8a3.4 3.4 0 1 0 0 4M21 8a3.4 3.4 0 1 0 0 4"/></svg>
            <span id="track-name">English</span> captions <span id="caption-state" aria-hidden="true">On</span>
          </button>
          <div class="select-file">
            <label class="pick">Load SRT or VTT<input type="file" id="choose-track" accept=".srt,.vtt" aria-label="Load local subtitles"></label>
            <button type="button" id="original" hidden>Restore English</button>
          </div>
        </div>
        <p hidden id="media-status" role="status"></p>
      </div>
      <section class="chapters" aria-labelledby="chapter-title">
        <div class="chapter-heading">
          <h2 id="chapter-title">Chapters</h2>
          <span class="time" id="duration"></span>
        </div>
        <ol id="chapters"></ol>
      </section>
    </div>
    <section class="study" aria-label="Learning materials">
      <div>
        <a id="mp4" download>Download MP4</a>
        <a id="srt" download>English SRT</a>
        <a id="vtt" download>English WebVTT</a>
        <a href="#transcript" id="read-link">Search transcript</a>
      </div>
      <a href="#sample" id="sample-link">View TypeScript <span aria-hidden="true">↓</span></a>
    </section>
    <div class="extras">
      <details id="sample">
        <summary id="sample-title"></summary>
        <div class="sample-body">
          <p id="explanation"></p>
          <a id="download-ts" download>Save .mts</a>
          <a href="./samples/index.html" class="lab" id="run">Run sample <span aria-hidden="true">→</span></a>
        </div>
        <pre tabindex="0"><code id="code"></code></pre>
      </details>
      <details id="transcript">
        <summary>Transcript <span id="transcript-label">English</span></summary>
        <p id="transcript-note">Choose a line to play from that moment. Press Enter to play the first match.</p>
        <div class="find" role="search" aria-label="Transcript">
          <label for="search">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
            <input id="search" autocomplete="off" spellcheck="false" type="search" placeholder="Find a word or phrase" aria-label="Search this transcript" aria-controls="lines" aria-describedby="transcript-note">
          </label>
          <button type="button" id="clear" hidden>Clear</button>
          <span id="count" role="status" aria-live="polite" aria-atomic="true"></span>
        </div>
        <div id="lines" aria-label="Jump to a spoken line" tabindex="0"></div>
      </details>
    </div>
    <div class="bottom">
      <p class="tip">Use <strong>Load SRT or VTT</strong> to try a translation. Your file stays on this computer.</p>
      <a id="next"></a>
    </div>
  </main>
  <footer class="wrap">
    <span><strong>Hans Schenker</strong> · Author and teaching direction</span>
    <span><strong>ChatGPT (OpenAI)</strong> · AI co-author</span>
    <span>RxJS 7.8.2 · English AI narration</span>
  </footer>
  <script>
  'use strict'
  const lessons = ${payload}
const byId = name => document.getElementById(name)
const minutes = seconds => {
  const n = Math.floor(seconds)
  return String(Math.floor(n / 60)).padStart(2,'0') + ':' + String(n % 60).padStart(2,'0')
}
const node = (tag, text, className) => {
  const el = document.createElement(tag)
  el.textContent = text
  if (className) el.className = className
  return el
}

const state = byId('caption-state')
const captionName = byId('track-name')
const statusLine = byId('media-status')
const captions = byId('captions')
const start = byId('start')
const nav = byId('lessons')
const lines = byId('lines')
const search = byId('search')
const clearSearch = byId('clear')
const searchCount = byId('count')
const menu = byId('chapters')
let video = byId('lesson')
let item
let localTrack
let selectedCue
let chapters = []
let captionsEnabled = true
const custom = new Map()
const report = message => {
  statusLine.textContent = message
  statusLine.hidden = !message
}

// Only the selected MP4 is opened. All caption data is built into this page.
for (const lesson of lessons) {
  const a = document.createElement('a')
  a.href = '#' + lesson.id
  a.dataset.lesson = lesson.id
  a.title = lesson.title
  a.setAttribute('aria-label', lesson.id + ' · ' + lesson.phase + ' · ' + lesson.title)
  a.append(node('span', lesson.id, 'id'), lesson.short, node('span', minutes(Math.round(lesson.duration)), 'clock'))
  nav.appendChild(a)
}

function updateChapter() {
  let current
  for (const ch of chapters) {
    if (Number(ch.dataset.start) <= video.currentTime + 0.001) current = ch
  }
  if (!current || current.getAttribute('aria-current')) return
  for (const ch of chapters) ch.removeAttribute('aria-current')
  current.setAttribute('aria-current', 'true')
}
function jump(seconds) {
  const el = video
  if (el.error) return
  report('')
  if (Number.isFinite(seconds)) el.currentTime = seconds
  const bounds = el.getBoundingClientRect()
  if (bounds.top < -2 || bounds.top > innerHeight * .75) el.scrollIntoView({ block:'start' })
  el.play().catch(err => {
    if (err.name !== 'AbortError' && el === video && !el.error) report('Press Play in the video controls to continue.')
  })
}
function makeChapters() {
  chapters = []
  menu.replaceChildren()
  for (const [seconds, text] of item.chapters) {
    const row = node('li','')
    const button = node('button', '')
    button.type = 'button'
    button.dataset.start = seconds
    const time = node('time', minutes(seconds))
    time.dateTime = 'PT'+seconds+'S'
    button.append(node('span',text),time)
    button.addEventListener('click', () => jump(seconds))
    chapters.push(button)
    row.appendChild(button)
    menu.appendChild(row)
  }
  updateChapter()
}

const availableTracks = () => Array.from(video.textTracks).filter(t => ['captions','subtitles'].includes(t.kind))
// The caption band leaves every number visible even when the video is paused.
function syncBand() {
  const band = byId('spoken')
  const active = localTrack?.mode === 'showing' && !document.fullscreenElement && !document.pictureInPictureElement && !video.webkitDisplayingFullscreen
  video.parentElement.classList.toggle('with-text', active)
  band.hidden = !active
  band.textContent = active ? Array.from(localTrack.activeCues || [], cue => cue.getCueAsHTML().textContent.replace(/\s+/g,' ')).join(' ') : ''
}
document.addEventListener('fullscreenchange',syncBand)
function updateCaptions() {
  const on = availableTracks().some(t => t.mode === 'showing')
  captions.setAttribute('aria-pressed',String(on))
  state.textContent = on ? 'On' : 'Off'
  captionsEnabled = on
  syncBand()
}
function setCaptions(on) {
  for (const t of availableTracks()) t.mode = on && t === localTrack ? 'showing' : 'disabled'
  updateCaptions()
}
function parseText(text) {
  const blocks = text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim().split(/\n[ \t]*\n+/)
  const stamp = s => s.replace(',','.').split(':').reduce((n,part)=>n*60+Number(part),0)
  const cues = []
  for (const block of blocks) {
    const rows = block.split('\n')
    if (/^(WEBVTT|NOTE|STYLE|REGION)(\s|$)/.test(rows[0])) continue
    const i = rows.findIndex(s=>s.includes('-->'))
    const match = rows[i]?.trim().match(/^((?:\d+:)?[0-5]\d:[0-5]\d[.,]\d{3})\s+-->\s+((?:\d+:)?[0-5]\d:[0-5]\d[.,]\d{3})(?:\s|$)/)
    if (!match || stamp(match[1]) >= stamp(match[2]) || !rows[i+1]) throw new Error('Invalid subtitle')
    const cue = new VTTCue(stamp(match[1]),stamp(match[2]),rows.slice(i+1).join('\n'))
    // Respect an explicit VTT line position. SRT uses the native caption area.
    const placement = rows[i].match(/\bline:(\d+(?:\.\d+)?)%/)
    if (placement) {
      cue.snapToLines = false
      cue.line = Math.max(0, Math.min(100, Number(placement[1])))
    }
    cues.push(cue)
  }
  if (!cues.length) throw new Error('Empty caption file')
  return cues
}
// Search plain text, including imported captions. Hidden rows keep their original cue times.
const plain = s => s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ')
function filterTranscript() {
  const phrase = plain(search.value).trim()
  const escaped = phrase.replace(/[.*+?^{}$()|[\]\\]/g, '\\$&')
  const pattern = phrase ? new RegExp(escaped,'giu') : null
  let count = 0
  for (const row of lines.children) {
    const caption = row.querySelector('span')
    const text = caption.textContent
    const matches = pattern ? Array.from(plain(text).matchAll(pattern)) : []
    row.hidden = Boolean(pattern && !matches.length)
    if (!row.hidden) count++
    caption.replaceChildren()
    let at = 0
    for (const match of matches) {
      caption.append(text.slice(at,match.index),node('mark',text.slice(match.index,match.index+match[0].length)))
      at = match.index + match[0].length
    }
    caption.append(text.slice(at))
  }
  searchCount.textContent = !pattern ? count+' '+(count===1 ? 'line' : 'lines')
    : count === 0 ? 'No matches. Try a shorter phrase.' : count+' matching '+(count===1 ? 'line' : 'lines')
  clearSearch.hidden = !search.value
  lines.scrollTop = 0
  if (!phrase && byId('transcript').open) positionTranscript()
}
function resetSearch() {
  search.value = ''
  filterTranscript()
  search.focus({ preventScroll:true })
}
search.addEventListener('input',filterTranscript)
clearSearch.addEventListener('click',resetSearch)
search.addEventListener('keydown',event => {
  if (event.isComposing) return
  if (event.key === 'Enter') {
    event.preventDefault()
    const first = lines.querySelector('button:not([hidden])')
    if (first) first.click()
  }
  if (event.key === 'Escape') {
    event.preventDefault()
    resetSearch()
  }
})
function updateTranscript() {
  const t = video.currentTime
  const current = Array.from(lines.children).find(r=>Number(r.dataset.cue) <= t && t < Number(r.dataset.end))
  if (current === selectedCue) return
  selectedCue?.removeAttribute('aria-current')
  current?.setAttribute('aria-current','true')
  selectedCue = current
}
// On opening, start near the current line. Leave scrolling to the reader after that.
function positionTranscript() {
  if (!byId('transcript').open || search.value.trim()) return
  const row = selectedCue || Array.from(lines.children).find(line => Number(line.dataset.cue) >= video.currentTime) || lines.lastElementChild
  if (!row) return
  lines.scrollTop += row.getBoundingClientRect().top - lines.getBoundingClientRect().top - lines.clientHeight * .3
}
byId('transcript').addEventListener('toggle',positionTranscript)
function applyText(text, label, on = true) {
  // Parse every cue before replacing the previous track. The text never becomes HTML.
  const cues = parseText(text)
  localTrack.mode = 'hidden'
  for (const cue of Array.from(localTrack.cues || [])) localTrack.removeCue(cue)
  lines.replaceChildren()
  selectedCue = null
  for (const cue of cues) {
    localTrack.addCue(cue)
    const line = node('button','')
    line.type = 'button'
    line.dataset.cue = cue.startTime
    line.dataset.end = cue.endTime
    const caption = node('span',cue.getCueAsHTML().textContent.replace(/\s+/g,' '))
    caption.dir = 'auto'
    const time = node('time',minutes(cue.startTime))
    time.dateTime = 'PT'+cue.startTime+'S'
    line.append(time,caption)
    line.addEventListener('click',()=>jump(cue.startTime))
    lines.append(line)
  }
  search.value = ''
  filterTranscript()
  captionName.textContent = label || 'English'
  byId('transcript-label').textContent = label || 'English'
  byId('original').hidden = !label
  setCaptions(on)
  updateTranscript()
  if (!video.error) report('')
}
byId('choose-track').addEventListener('change',async e=>{
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  const target = item
  try {
    const text = await file.text()
    if (target !== item) return
    applyText(text,file.name)
    custom.set(item.id,{text,name:file.name})
  } catch {
    report('Check the time stamps and save the SRT or WebVTT as UTF-8. The previous captions are unchanged.')
  }
})
byId('original').addEventListener('click',()=>{
  custom.delete(item.id)
  applyText(item.english)
})
captions.addEventListener('click',()=>setCaptions(captions.getAttribute('aria-pressed') !== 'true'))
start.addEventListener('click',()=>jump(video.ended ? 0 : undefined))

function mountPlayer() {
  const previous = video
  previous.pause()
  const el = document.createElement('video')
  el.id = 'lesson'
  el.controls = true
  el.playsInline = true
  el.preload = 'metadata'
  el.poster = item.poster
  el.width = 1920
  el.height = 1080
  el.volume = previous.volume
  el.muted = previous.muted
  el.defaultPlaybackRate = previous.playbackRate
  el.playbackRate = previous.playbackRate
  el.setAttribute('aria-label',item.title)
  previous.replaceWith(el)
  video = el
  el.src = item.stem + '.mp4'
  localTrack = el.addTextTrack('captions','Local captions','en')
  start.hidden = false
  start.setAttribute('aria-label','Play '+item.title)
  report('')
  const customText = custom.get(item.id)
  applyText(customText?.text ?? item.english,customText?.name,captionsEnabled)
  makeChapters()
  const active = fn => () => { if (el === video) fn() }
  const refresh = () => {updateChapter(); updateTranscript(); syncBand()}
  localTrack.addEventListener('cuechange',active(syncBand))
  for (const event of ['enterpictureinpicture','leavepictureinpicture','webkitbeginfullscreen','webkitendfullscreen']) el.addEventListener(event,active(syncBand))
  el.addEventListener('timeupdate',active(refresh))
  el.addEventListener('seeked',active(refresh))
  el.addEventListener('play',active(()=>{start.hidden = true; report('')}))
  el.addEventListener('ended',active(()=>{start.hidden = false}))
  el.addEventListener('loadedmetadata',active(()=>setCaptions(captionsEnabled)),{once:true})
  el.textTracks.addEventListener('change', active(updateCaptions))
  el.addEventListener('error',active(()=>{
    start.hidden = true
    report('Open the extracted folder and check that '+item.stem+'.mp4 is beside index.html.')
  }))
  previous.removeAttribute('src')
  previous.load()
}

function selectLesson() {
  const id = location.hash.slice(1)
  const selected = lessons.find(x=>x.id===id || String(x.number)===id) || lessons[0]
  if (selected === item) return
  const switching = Boolean(item)
  item = selected
  const idx = lessons.indexOf(item)
  for (const link of nav.children) {
    if (link.dataset.lesson===item.id) link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  }
  document.title = item.id+' · '+item.title+' · RxJS Deep Dive'
  byId('title').textContent = item.title
  byId('question').textContent = item.question
  const inputs = byId('inputs')
  inputs.setAttribute('aria-label',item.label)
  inputs.dataset.topic = item.number
  inputs.replaceChildren(...item.inputs.map(value => node('li',value)))
  byId('duration').textContent = minutes(Math.round(item.duration))
  byId('srt').href = item.stem+'.en.srt'
  byId('vtt').href = item.stem+'.en.vtt'
  byId('mp4').href = item.stem+'.mp4'
  byId('download-ts').href = item.file
  byId('sample-title').textContent = item.id+' · '+item.example+' in TypeScript'
  byId('explanation').textContent = item.explanation
  // The build script escapes and highlights the three known TypeScript sources.
  byId('code').innerHTML = item.code
  byId('sample').open = false
  byId('transcript').open = false
  byId('lab').href = './samples/index.html#'+item.number
  byId('run').href = './samples/index.html#'+item.number
  byId('run').textContent = 'Run '+item.id+' →'
  const next = lessons[idx+1]
  byId('next').href = next ? '#'+next.id : './samples/index.html'
  byId('next').textContent = next ? 'Next · '+next.id+' '+next.short+' →' : 'Try all three samples →'
  mountPlayer()
  if (switching) window.scrollTo(0,0)
}
function reveal(name) {
  const target = byId(name)
  target.open = true
  const control = name === 'transcript' ? search : target.querySelector('summary')
  control.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
}
for (const link of [byId('sample-link'),byId('read-link')]) {
  link.addEventListener('click',e=>{e.preventDefault(); reveal(link.hash.slice(1))})
}
window.addEventListener('hashchange',selectLesson)
selectLesson()
if (['#sample','#transcript'].includes(location.hash)) reveal(location.hash.slice(1))

  </script>
</body>
</html>
`
writeFileSync(resolve(folder, 'index.html'), html)
console.log('Built the offline player for ' + data.map(lesson => lesson.id).join(', '))
