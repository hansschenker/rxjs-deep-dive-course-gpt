'use strict'

const { cards, compareDelivery, hear, compareResults, sources } = window.courseSamples
const el = id => document.getElementById(id)
const html = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const options = () => el('setting').value
let index = 0
let timer
let trace

const lessons = [
  {
    role: 'Intuition', title: 'What changes when the producer takes the initiative?', file: '03-1-initiative',
    story: 'Two readers copy the same four cards. One uses a loop. The other subscribes once. Both write <b>before</b> and <b>after</b> around the operation.',
    setting: 'Observer delivery', options: [['now','Immediate'], ['later','Scheduled · 10 ms']],
    predict: 'Which comes first in the Observer’s log?',
    choices: ['Bern', 'The word “after”'],
    caption: 'The four search cards', labels: ['Loop · Pull', 'Observer · Push'],
    before: ['for…of', 'subscribe()'],
    prompt: 'Count the iterator requests. Compare the position of “after” with the delivery of Bern. Which reader asks for another card to discover the end?',
    technical: 'The wrapper records calls to the iterator’s next() method. The Observable is built from a plain array. With observeOn(clock, 10), source reads still happen during subscription. The Observer receives all four cards and the completion signal at virtual time 10 ms.',
    advance: '03.2 · Read the notifications →',
    clock: 'Each column is a separate run. Rows show sequence positions. Only the Observer column uses the virtual clock.'
  },
  {
    role: 'Specification', title: 'What does an Observer hear?', file: '03-2-notifications',
    story: 'The station board receives platform A. Compare that successful feed with a second feed. Use <b>materialize()</b> to turn each source notification into a record.',
    setting: 'Second feed', options: [['failure','A then error'], ['empty','Empty sequence'], ['cancel','Cancellation after A']],
    predict: 'Which ending does the second source send?',
    choices: ['Complete', 'Error', 'No ending'],
    caption: 'Two platform feeds', labels: ['Normal source', 'Second source'],
    before: ['of(“A”)', 'A then error'],
    prompt: 'Keep the two levels separate. The original source sends notifications. The recording stream emits a record for each notification and can then complete itself.',
    technical: 'Each materialized record carries a kind. N represents next, C represents complete and E represents error. In the cancellation run, concat(of(\'A\'), NEVER) sends A and stays open. We unsubscribe after subscribe returns.',
    advance: '03.3 · Compare two jobs →',
    clock: 'Both experiments run synchronously. The cancellation occurs after A while the source is still open.'
  },
  {
    role: 'Verification', title: 'One result or many over time?', file: '03-3-results',
    story: 'Job A checks the fare. Job B finds the platform. The display uses <b>merge</b>. The ticket printer uses <b>forkJoin</b>, with A listed first.',
    setting: 'Job schedule', options: [['normal','B finishes first'], ['swap','Swap finishing times'], ['late','B stays open until 50 ms']],
    predict: 'Which letter appears first, and when can the printer issue the ticket?',
    choices: ['B · 30 ms', 'A · 30 ms', 'B · 50 ms', 'A · 50 ms'],
    caption: 'The ticket desk', labels: ['Display · merge', 'Printer · forkJoin'],
    before: ['merge(a$, b$)', 'forkJoin([a$, b$])'],
    prompt: 'Read the dot for each reply and the vertical bar for each completion. Will the printer know the final platform as soon as it hears from B?',
    technical: 'The two experiments use independent subscriptions and start at virtual time zero. In the late-completion run, ignoreElements() suppresses a second timer’s value and forwards its completion. Job B stays open for another 40 ms after its answer.',
    advance: 'Back to video 03.3 →',
    clock: 'The clock advances in virtual milliseconds. The display and printer run independent copies of both jobs.'
  }
]
const lesson = () => lessons[index]
const optionLabel = () => el('setting').selectedOptions[0].textContent
const styleFor = word => word === 'after' ? 'warn' : ['B','Be','Ber','Bern'].includes(word) ? 'pass' : ''
function initiative() {
  const { requests, loop, observer, at } = compareDelivery(options() === 'later')
  const left = [loop[0], ...requests, loop.at(-1)]
  const bernFirst = observer.indexOf('Bern') < observer.indexOf('after')
  const note = text => text === 'done' ? 'next() → done' : cards.includes(text) ? 'next() → ' + text : text
  const logged = (text, i) => html(text) + '<span class="small">' + at[i] + ' ms</span>'
  return {
    answer: bernFirst ? 0 : 1,
    result: bernFirst ? 'Bern arrives before subscribe returns.' : 'The word “after” appears before any of the cards.',
    why: bernFirst
      ? 'The loop asks five times, once for each card and once to discover the end. The array source pushes all four values and sends complete during one call to subscribe. Switch to scheduled delivery and predict again.'
      : 'The loop still pulls its cards immediately. The Observer receives all four at 10 ms. Scheduling changed the time of delivery. The source still decides which value to send next.',
    headings: ['Step', 'Loop', 'Observer'],
    rows: left.map((word, i) => [[i + 1], [note(word), styleFor(word)], [logged(observer[i],i),styleFor(observer[i])]]),
    summary: i => [left[i], observer[i]],
    activeCard: i => observer[i],
    seen: i => observer.slice(0, i + 1),
    finish: requests.length + ' iterator requests · ' + loop.slice(1,-1).length + ' cards · One subscription'
  }
}

function notifications() {
  const a = hear('success')
  const b = hear(options())
  const ending = b.source.at(-1)
  const kind = word => word.startsWith('next') ? 'N' : word.startsWith('error') ? 'E' : 'C'
  const cell = word => word === undefined ? ['—','pending'] :
    [html(word) + '<span class="small">Record ' + kind(word) + '</span>', kind(word) === 'E' ? 'warn' : 'pass']
  const ownEnd = result => result.ended ? ['complete','pass'] : ['Cancelled','warn']
  const sourceEnd = result => result.ended ? kind(result.source.at(-1)) === 'E' ? 'Error' : 'Complete' : 'No ending'
  return {
    answer: kind(ending) === 'E' ? 1 : kind(ending) === 'C' ? 0 : 2,
    result: {
      failure: 'A reaches both readers. Only the second source sends an error.',
      empty: 'The second source completes immediately, without a value.',
      cancel: 'A arrived. The reader left. No ending was sent.'
    }[options()],
    why: {
      failure: 'The failed source ends with an error. Its recording emits the error as a value and then completes. That last completion belongs to the recording.',
      empty: 'The empty source produces one notification, complete. The recording emits one C record, then completes. Zero values can still have an ending.',
      cancel: 'Unsubscribing closes the second connection. The source sends no terminal notification, so the recorder has no C or E record to emit. The recording itself is cancelled.'
    }[options()],
    headings: ['Step', 'Normal', 'Second'],
    rows: [
      [['Record 1'],cell(a.source[0]),cell(b.source[0])],
      [['Record 2'],cell(a.source[1]),cell(b.source[1])],
      [['Recorder'],ownEnd(a),ownEnd(b)]
    ],
    summary: i => [a,b].map(run => i < 2 ? run.source[Math.min(run.source.length-1,i)] : sourceEnd(run)),
    logs: [a,b],
    finish: 'Connections closed · Normal ' + (a.closed ? 'yes' : 'no') + ' · Second ' + (b.closed ? 'yes' : 'no')
  }
}

function results() {
  const { merged, joined } = compareResults(options())
  const marks = [0,...new Set([...merged,...joined].map(([t]) => t).sort((a,b) => a-b))]
  const first = merged[0][1]
  const printTime = joined[0][0]
  const answer = lesson().choices.indexOf(first + ' · ' + printTime + ' ms')
  const messages = (log, t) => log.filter(([ms]) => ms <= t && ms > 0).map(([,x]) => x)
  const format = x => Array.isArray(x) ? '[' + x.join(', ') + ']' : x
  const cell = (log,t) => {
    if (t === 0) return ['Subscribed']
    const events = log.filter(([ms]) => ms === t).map(([, x]) => x)
    if (!events.length) return ['Waiting','pending']
    return [events.map(x => x === 'complete' ? '<span class="small">complete</span>' : format(x)).join(''), 'pass']
  }
  return {
    answer,
    result: 'The display gets ' + first + ' first. The ticket prints at ' + printTime + ' ms.',
    why: {
      normal: 'The display receives B and then A. The printer waits for both jobs to finish and lists each final value in input order. Delay B’s completion without moving its reply. Does the ticket move?',
      swap: 'The display now receives A first. The ticket still lists the fare before the platform because forkJoin receives A as its first input.',
      late: 'Both answers are known at 30 ms, but B could still send another value. At 50 ms, B completes. The printer can now use the last answer from each job. The display also completes at 50 ms.'
    }[options()],
    headings: ['Time','merge','forkJoin'],
    rows: marks.map(ms => [[ms + ' ms'], cell(merged,ms),cell(joined,ms)]),
    marks,
    summary: i => [merged,joined].map(log => messages(log,marks[i]).filter(x => x !== 'complete').map(format).join(' → ') || 'Waiting'),
    finish: 'Both outputs complete at ' + joined.at(-1)[0] + ' ms.'
  }
}

const runs = [initiative,notifications,results]
const ticket = (title,text,style='',hint='') => '<div class="ticket '+style+'"><small>'+html(title)+'</small><code>'+html(text)+'</code>' +
  (hint ? '<span class="hint">'+html(hint)+'</span>' : '') + '</div>'
function timeline(time) {
  const swap = options() === 'swap'
  const late = options() === 'late'
  const x = t => 114+t*6
  const lines = [0,10,20,30,40,50].map(t => '<path d="M'+x(t)+',12 v95" stroke="#38556d"/><text class="tick" x="'+x(t)+'" y="128" text-anchor="middle">'+t+'</text>').join('')
  const lane = (y,name,reply,end) => {
    const r = x(reply), e = x(end)
    return '<g transform="translate(0 '+y+')">' +
      '<text class="job" y="5">'+name+'</text>' +
      '<path d="M114 0 H'+e+'" stroke="#658d9d" stroke-width="4" stroke-linecap="round"/>' +
      (time >= 0 ? '<path d="M114 0 H'+x(Math.min(time,end))+'" stroke="#a7e4d8" stroke-width="4"/>' : '') +
      '<path d="M'+e+' -13 v26" stroke="#a7e4d8" stroke-width="4"/>' +
      '<circle cx="'+r+'" cy="0" r="7" fill="'+(time >= reply ? '#ffe098' : '#112740')+'" stroke="#ffe098" stroke-width="3"/>' +
      '<text x="'+r+'" y="-16" text-anchor="middle">'+reply+'</text></g>'
  }
  return '<svg viewBox="0 0 450 139" role="img" aria-label="A answers and completes at '+(swap?10:30)+' milliseconds. B answers at '+(swap?30:10)+' and completes at '+(late?50:swap?30:10)+' milliseconds.">' +
    lines + lane(36,'A · Fare',swap?10:30,swap?10:30) + lane(91,'B · Platform',swap?30:10,late?50:swap?30:10) +
    (time >= 0 ? '<path d="M'+x(time)+' 5 v101" stroke="#fff" stroke-opacity=".85" stroke-width="2" stroke-dasharray="3 5"/>' : '') +
    '<text class="tick" x="431" y="128">ms</text></svg><div class="legend"><span><i class="event"></i>Reply</span><span><i class="end"></i>Completion</span></div>'
}
function board(count) {
  const i = count-1
  const deck = el('deck')
  deck.className = ['','pair','schedule'][index]
  if (index === 0) {
    deck.innerHTML = cards.map((text,j) => ticket('0'+(j+1),text, !count ? '' :
      trace.activeCard(i) === text ? 'here' : trace.seen(i).includes(text) ? 'seen' : 'unread')).join('')
  }
  if (index === 1) {
    deck.innerHTML = [0,1].map(j => {
      const run = count && trace.logs[j]
      const first = run && run.source[0]
      const value = !count ? '?' : first === 'complete' ? '—' : 'A'
      const ending = !count ? 'Waiting' : count === 1 && first !== 'complete' ? 'Value received' :
        run.source.at(-1) === 'complete' ? 'Complete' : run.ended ? 'Error' : count === 3 ? 'Cancelled' : 'Still open'
      return ticket(j ? 'Second board' : 'Normal board',value, ending === 'Error' ? 'bad' : ending === 'Complete' ? 'done' : '',ending)
    }).join('')
  }
  if (index === 2) deck.innerHTML = timeline(count ? trace.marks[i] : -1)
}
function table(count) {
  const headings = trace.headings.map(h => '<th scope="col">' + h + '</th>').join('')
  const rows = trace.rows.map((row, i) => {
    const cells = row.map(([value, style],j) => j && i >= count ? '<td class="pending">…</td>' :
      '<td class="' + (style || '') + '">' + value + '</td>').join('')
    return '<tr' + (i === count - 1 ? ' class="active"' : '') + '>' + cells + '</tr>'
  })
  return '<table class="'+(index===1?'notices':'')+'"><thead><tr>'+headings+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>' +
    (count === trace.rows.length ? '<p class="last">' + trace.finish + '</p>' : '')
}
function stop() {
  clearTimeout(timer)
  timer = undefined
}
function render(count) {
  const info = lesson()
  const complete = Boolean(trace && count === trace.rows.length)
  if (complete) stop()
  el('position').textContent = complete ? 'End of replay' : count ? 'Step ' + count + ' / ' + trace.rows.length : 'Ready'
  board(count)
  const values = count ? trace.summary(count-1) : index === 1 ? [info.before[0],optionLabel()] : info.before
  el('scene').innerHTML = values.map((value,i) =>
    '<div class="half"><span class="badge">'+info.labels[i]+'</span><span class="value'+(count?'':' code')+'">'+html(value)+'</span></div>'
  ).join('')
  el('trace').innerHTML = count ? table(count) : '<p class="source">' + info.prompt + '</p>'
  el('controls').hidden = !trace
  el('step').max = String(trace?.rows.length ?? 0)
  el('step').value = String(count)
  el('prev').disabled = !count
  el('next').disabled = complete
  el('takeaway').hidden = !complete
  el('feedback').textContent = ''
  if (complete) {
    const choice = document.querySelector('#choices input:checked')?.value
    const prefix = choice === undefined ? '' : Number(choice) === trace.answer ? 'Correct. ' : 'Check the trace. '
    el('feedback').textContent = prefix + trace.result
    el('why').textContent = trace.why
  }
  el('run').querySelector('span').textContent = timer ? 'Show all steps' : trace ? 'Replay' : 'Run sample'
}
function reset() {
  stop()
  trace = undefined
  el('choices').innerHTML = lesson().choices.map((text,i) => '<label><input type="radio" name="prediction" value="' + i + '">' + html(text) + '</label>').join('')
  render(0)
}
function run() {
  if (timer) return render(trace.rows.length)
  trace = runs[index]()
  el('choices').querySelectorAll('input').forEach(input => { input.disabled = true })
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return render(trace.rows.length)
  const show = n => {
    if (n < trace.rows.length) timer = setTimeout(() => show(n + 1), 800)
    render(n)
  }
  show(1)
}
function inspect(value) {
  stop()
  if (trace) render(Math.max(0, Math.min(trace.rows.length, value)))
}
function select() {
  const hash = /^#(?:03\.)?([123])$/.exec(location.hash)
  index = hash ? Number(hash[1]) - 1 : 0
  const id = '03.' + (index + 1)
  const info = lesson()
  document.title = id + ' · ' + info.title + ' · RxJS Deep Dive'
  document.querySelectorAll('nav a').forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  })
  el('video').href = '../index.html#' + id
  el('video').textContent = '← Video ' + id
  el('tag').textContent = 'Sample ' + id + '  /  ' + info.role
  el('title').textContent = info.title
  el('story').innerHTML = info.story
  el('setting-label').textContent = info.setting
  el('setting').replaceChildren(...info.options.map(([value,text]) => new Option(text,value)))
  el('predict').textContent = info.predict
  el('caption').textContent = info.caption
  el('technical').textContent = info.technical
  el('source').textContent = sources[index]
  el('download').href = '03/' + info.file + '.mts'
  el('advance').textContent = info.advance
  el('advance').href = index === 2 ? '../index.html#03.3' : '#' + (index + 2)
  el('clock').textContent = info.clock + ' Replay slows the trace for inspection.'
  document.querySelectorAll('details').forEach(d => { d.open = false })
  reset()
  window.scrollTo(0, 0)
}
el('prev').addEventListener('click', () => inspect(Number(el('step').value) - 1))
el('next').addEventListener('click', () => inspect(Number(el('step').value) + 1))
el('step').addEventListener('input', e => inspect(Number(el('step').value)))
el('setting').addEventListener('change', reset)
el('run').addEventListener('click', run)
el('reset').addEventListener('click', reset)
window.addEventListener('hashchange', select)
select()
