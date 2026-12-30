'use strict'
const { from, tap } = window.rxjs
const { cards, trimmed, selectTrimmed, matchesAmongFirstTwo, firstTwoMatches, pull, push, sources } = window.courseSamples
const el = id => document.getElementById(id)
const cardOptions = [cards[1], ' B e ', '   ']
const quote = text => JSON.stringify(text).replaceAll(' ', '␣')
const display = text => quote(text).replaceAll('␣', '<em>␣</em>')
const plural = (n, unit) => n + ' ' + unit + (n === 1 ? '' : 's')
const list = items => items.join(', ') || 'None'
const names = items => items.map(quote).join(' and ') || 'nothing'
const minimum = () => Number(el('setting').value)
const deck = () => index === 0 ? [cards[0], cardOptions[minimum()], ...cards.slice(2)] : [...trimmed]
const lessons = [
  {
    name: 'Intuition', title: 'What did LINQ let us ask?', file: '02-1-select',
    story: 'A station finder saved four searches. Use <b>one rule</b> on each card. Trim spaces from both ends. Each <code>␣</code> marks a space.',
    setting: 'Text on card 2', options: cardOptions.map((text, i) => [i, quote(text)]), initial: 0,
    predict: 'What will card 2 produce?',
    choices: () => [['"Be"', '"␣Be␣"', 'No output'], ['"Be"', '"B␣e"', 'No output'], ['No output', '""', '"␣␣␣"']][minimum()],
    caption: 'Saved searches', labels: ['C# · LINQ to Objects', 'TypeScript · RxJS'],
    before: ['Select(trim)', 'map(trim)'],
    prompt: 'Read each card between the quotation marks. Predict the second result, then compare every input with its output.',
    technical: 'In C#, Select applies a function to each element. In RxJS, map applies the supplied function to each incoming value. In this sample, from(cards) starts at the first card on every subscription.',
    advance: '02.2 · Change the order →'
  },
  {
    name: 'Specification', title: 'Which two count?', file: '02-2-order',
    story: 'Start with trimmed text. In <b>A</b>, take two cards and keep the useful ones. In <b>B</b>, keep useful cards and take the first two matches.',
    setting: 'Minimum useful length', initial: 2,
    predict: 'How many results will A and B return?',
    choices: () => ['A 1 · B 2', 'A 2 · B 2', 'A 0 · B 2', 'A 0 · B 1'],
    caption: 'Trimmed searches', labels: ['A · Limit first', 'B · Filter first'],
    before: ['take → filter', 'filter → take'],
    prompt: 'Both queries start at the first card. Follow the two counters separately. Each stops as soon as its own take(2) receives two values or the source ends.',
    technical: 'Both queries use the same predicate. In LINQ to Objects, the two orders are Take(2).Where(useful) and Where(useful).Take(2). Each RxJS subscription reads the saved searches independently.',
    advance: '02.3 · Count the reads →'
  },
  {
    name: 'Verification', title: 'Who asks for the next card?', file: '02-3-reads',
    story: 'Find up to <b>two useful searches</b>. The loop asks for each card. In the RxJS run, subscribe once and let the array source deliver cards.',
    setting: 'Minimum useful length', initial: 2,
    predict: 'How many cards will each reader inspect?',
    choices: () => ['2 cards', '3 cards', '4 cards'],
    caption: 'Trimmed searches', labels: ['Iterator · Pull', 'Observable · Push'],
    before: ['next()', 'subscribe()'],
    prompt: 'Count each inspected card, even when it fails the length check. A final signal that the deck is empty does not add a card.',
    technical: 'The atLeast function comes from sample 02.2. In this example tap(read) counts cards before filter. The array source checks whether its connection is still open before delivering the next card. Both runs finish before their functions return.',
    advance: 'Back to video 02.3 →'
  }
]
const lengthOptions = [1, 2, 3, 4].map(n => [n, plural(n, 'character')])
let index = 0
let trace
let timer
const lesson = () => lessons[index]

// The queries finish synchronously. Only the replay introduces pauses.
function selectRun() {
  const values = []
  const inputs = deck()
  selectTrimmed(from(inputs)).subscribe(text => values.push(text))
  const second = quote(values[1])
  return {
    max: inputs.length, answer: second,
    result: 'Card 2 becomes ' + second + '. Four cards enter and four leave.',
    why: [
      'The spaces around Be disappear. B is still there. Trimming changes the contents of a card and keeps its place in the sequence.',
      'Trimming leaves the space between B and e intact. Only the two outer spaces disappear.',
      'The blank card produces an empty string. That is still one value. A separate filter could discard it.'
    ][minimum()],
    labels: ['Input', 'Output'],
    summary: count => [quote(inputs[count - 1]), quote(values[count - 1])],
    headings: ['Card', 'Input', 'Trimmed'],
    rows: inputs.map((text, i) => [[i + 1], [quote(text)], [quote(values[i]), 'pass']]),
    finish: '4 inputs · 4 outputs · Complete'
  }
}

function orderRun() {
  const runQuery = query => {
    const reads = []
    const matches = []
    const texts$ = selectTrimmed(from(cards)).pipe(tap(text => reads.push(text)))
    query(texts$, minimum()).subscribe(text => matches.push(text))
    return { reads, matches }
  }
  const a = runQuery(matchesAmongFirstTwo)
  const b = runQuery(firstTwoMatches)
  const both = [a, b]
  const describe = (run, i) => {
    if (i >= run.reads.length) return ['Unread', 'pending']
    return run.matches.includes(run.reads[i]) ? ['Keep', 'pass'] : ['Drop', 'warn']
  }
  return {
    max: Math.max(a.reads.length, b.reads.length),
    answer: 'A ' + a.matches.length + ' · B ' + b.matches.length,
    result: 'A returns ' + names(a.matches) + '. B returns ' + names(b.matches) + '.',
    why: [
      'Every card qualifies. Both counters stop at “Be”, so these inputs hide the difference between the two queries.',
      'The card “B” uses one of the first query’s two slots even though it fails the test. In the second query only “Be” and “Ber” count towards the limit.',
      'Neither of the first two cards qualifies. The filter-first query keeps reading until “Ber” and “Bern” fill its two slots.',
      'Only Bern qualifies. When the deck ends, the second query completes with one result. The limit sets a maximum.'
    ][minimum() - 1],
    summary: count => both.map(run => list(run.reads.slice(0, count).filter(text => run.matches.includes(text)))),
    headings: ['Card', 'A · Limit first', 'B · Filter first'],
    rows: trimmed.map((text, i) => [[text], describe(a, i), describe(b, i)]),
    finish: 'Cards read · A inspected ' + a.reads.length + ' and B inspected ' + b.reads.length + '.'
  }
}

function readsRun() {
  const loop = pull(trimmed, minimum())
  const stream = push(trimmed, minimum())
  const both = [loop, stream]
  const total = stream.reads.length
  const actions = trimmed.map((text, i) => {
    if (i >= total) return [[text], ['Unread', 'pending'], ['Unread', 'pending'], ['—']]
    const keep = stream.matches.includes(text)
    return [[text], ['next() → ' + loop.reads[i]], ['tap sees ' + stream.reads[i]], keep ? ['Keep', 'pass'] : ['Drop', 'warn']]
  })
  // An iterator that reaches the end needs one extra, valueless probe.
  if (loop.matches.length < 2) {
    actions.push([['End'], ['next() → done'], ['complete()'], ['—']])
  }
  return {
    max: Math.max(loop.reads.length, total), answer: plural(total, 'card'),
    result: 'Each reads ' + plural(total, 'card') + ' and keeps ' + list(stream.matches) + '.',
    why: [
      'Every card qualifies. The loop stops after its second next() call. In RxJS, take(2) completes the output and closes the connection at Be.',
      'Both inspect B and discard it. The loop stops asking after Ber. In RxJS, take(2) completes the output at Ber and closes the connection. The source leaves Bern unread.',
      'Be now fails the test. The loop asks for a fourth card. The array source delivers that fourth card during the same subscription. Both stop at Bern.',
      'Only Bern passes. The iterator needs a fifth next() call to discover the end. The Observable signals completion after four cards. Neither reader finds a second match.'
    ][minimum() - 1],
    summary: count => both.map(run => plural(Math.min(count, run.reads.length), 'read')),
    headings: ['Card', 'Iterator', 'Observable', 'Both'],
    rows: actions,
    finish: 'Matches in both runs · ' + list(stream.matches)
  }
}

const runs = [selectRun, orderRun, readsRun]
function table(count) {
  const cells = trace.headings.map(h => '<th scope="col">' + h + '</th>').join('')
  const complete = count === trace.max
  const rows = trace.rows.filter((_, i) => i < 4 || complete).map((row, i) => {
    const body = row.map(([value, style], j) => {
      if (j > 0 && i >= count && !complete) return '<td class="pending">…</td>'
      const code = (index === 0 && j > 0) || (index === 2 && (j === 1 || j === 2) && style !== 'pending')
      return '<td class="' + (style || '') + '">' + (code ? '<code>' + value + '</code>' : value) + '</td>'
    }).join('')
    return '<tr' + (i === count - 1 ? ' class="active"' : '') + '>' + body + '</tr>'
  })
  return '<table class="sample' + index + '"><thead><tr>' + cells + '</tr></thead><tbody>' + rows.join('') + '</tbody></table>' +
    (complete ? '<p class="last">' + trace.finish + '</p>' : '')
}
function stop() {
  clearTimeout(timer)
  timer = undefined
}
function render(count) {
  const info = lesson()
  const complete = Boolean(trace && count === trace.max)
  if (complete) stop()
  el('position').textContent = complete ? 'Complete' : count ? 'Card ' + count : 'Ready'
  el('deck').innerHTML = deck().map((text, i) => {
    const state = i === count - 1 ? 'here' : i < count ? 'seen' : complete ? 'unread' : ''
    return '<div class="ticket ' + state + '"><small>0' + (i + 1) + '</small><code>' + display(text) + '</code></div>'
  }).join('')
  const labels = count && trace.labels ? trace.labels : info.labels
  const values = count ? trace.summary(count) : info.before
  el('scene').innerHTML = values.map((value, i) =>
    '<div class="half"><span class="badge">' + labels[i] + '</span><span class="value' + (count ? '' : ' code') + '">' + value + '</span></div>'
  ).join('')
  el('trace').innerHTML = count ? table(count) : '<p>' + info.prompt + '</p>'
  el('controls').hidden = !trace
  el('step').max = String(trace?.max ?? 0)
  el('step').value = String(count)
  el('prev').disabled = !count
  el('next').disabled = complete
  el('takeaway').hidden = !complete
  el('feedback').textContent = ''
  if (complete) {
    const choice = document.querySelector('#choices input:checked')?.value
    const prefix = choice === undefined ? '' : choice === trace.answer ? 'Correct. ' : 'Check the trace. '
    el('feedback').textContent = prefix + trace.result
    el('why').textContent = trace.why
  }
  el('run').querySelector('span').textContent = timer ? 'Show all steps' : trace ? 'Replay' : 'Run sample'
}
function reset() {
  stop()
  trace = undefined
  const choices = lesson().choices()
  el('choices').innerHTML = choices.map((text, i) => '<label' + (index === 0 && text !== 'No output' ? ' class="card-text"' : '') +
    '><input type="radio" name="prediction" value="' + i + '">' + text + '</label>').join('')
  el('choices').querySelectorAll('input').forEach((input, i) => { input.value = choices[i] })
  render(0)
}
function run() {
  if (timer) return render(trace.max)
  trace = runs[index]()
  el('choices').querySelectorAll('input').forEach(input => { input.disabled = true })
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return render(trace.max)
  const show = n => {
    if (n < trace.max) timer = setTimeout(() => show(n + 1), 850)
    render(n)
  }
  show(1)
}
function inspect(value) {
  stop()
  if (trace) render(Math.max(0, Math.min(trace.max, value)))
}
function select() {
  const hash = /^#(?:02\.)?([123])$/.exec(location.hash)
  index = hash ? Number(hash[1]) - 1 : 0
  const id = '02.' + (index + 1)
  const info = lesson()
  document.title = id + ' · ' + info.title + ' · RxJS Deep Dive'
  document.querySelectorAll('nav a').forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  })
  el('video').href = '../index.html#' + id
  el('video').textContent = '← Video ' + id
  el('tag').textContent = 'Sample ' + id + '  /  ' + info.name
  el('title').textContent = info.title
  el('story').innerHTML = info.story
  el('setting-label').textContent = info.setting
  el('setting').className = index === 0 ? 'card-text' : ''
  el('setting').replaceChildren(...(info.options || lengthOptions).map(([value, text]) => new Option(text, String(value))))
  el('setting').value = String(info.initial)
  el('predict').textContent = info.predict
  el('caption').textContent = info.caption
  el('technical').textContent = info.technical
  el('source').textContent = sources[index]
  el('download').href = '02/' + info.file + '.mts'
  el('advance').textContent = info.advance
  el('advance').href = index === 2 ? '../index.html#02.3' : '#' + (index + 2)
  document.querySelectorAll('details').forEach(d => { d.open = false })
  reset()
  window.scrollTo(0, 0)
}
el('prev').addEventListener('click', () => inspect(Number(el('step').value) - 1))
el('next').addEventListener('click', () => inspect(Number(el('step').value) + 1))
el('step').addEventListener('input', e => inspect(Number(e.target.value)))
el('setting').addEventListener('change', reset)
el('run').addEventListener('click', run)
el('reset').addEventListener('click', reset)
window.addEventListener('hashchange', select)
select()
