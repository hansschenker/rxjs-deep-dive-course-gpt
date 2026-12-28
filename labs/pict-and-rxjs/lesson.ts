// The builder resolves these imports from the pinned rxjs-animations checkout.
import { fromEvent, map, merge, Subject } from 'rxjs'
import { atElapsed, player, type Command, type Tick } from './src/player.js'
import { beside, keyed, playThenReverse, start, svgOf, type Cue } from './src/picture.js'
import { coral, mint, fish, spin, tank, urchin } from './src/aquarium.js'
import { experiments } from './src/experiments.js'

const byId = <T extends Element = HTMLElement>(id: string) => document.getElementById(id)! as unknown as T
const nav = [...document.querySelectorAll<HTMLAnchorElement>('#sections a')]
const links = [...document.querySelectorAll<HTMLAnchorElement>('#choices a')]
const slugs = links.map(a => a.hash.slice(1))
const iconFish = (x:number,y:number,k:number,c=coral) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${svgOf(fish(c).at(start))}</g>`
const icons = [
  `<g transform="translate(23 20) scale(.192)">${svgOf(urchin().at(start))}</g>`,
  `<g transform="rotate(-30 23 20)">${iconFish(23,20,.26,mint)}</g>`,
  `<path d="M10 14Q21 39 36 21" fill="none" stroke="#31988e" stroke-width="2" stroke-dasharray="3 2"/>${iconFish(14,12,.17)}${iconFish(33,25,.17,mint)}`,
  [[23,9],[12,25],[34,25]].map(([x,y])=>iconFish(x,y,.145,'#edab2f')).join(''),
  '<ellipse cx="29" cy="20" rx="15" ry="10" fill="#ff865f"/><path d="M1 11L12 20 1 29Z" fill="#259c95"/>'
]
links.forEach((a,i) => a.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 46 40" aria-hidden="true">${icons[i]}</svg>`))
const prompt = byId('prompt')
const reading = byId('reading')
const speed = byId<HTMLSelectElement>('speed')
const scrub = byId<HTMLInputElement>('scrub')
const play = byId('play')
const title = 'Pict and RxJS as functional DSLs'
const pair = beside(118, tank(playThenReverse(spin(keyed("orange",fish(coral)), 2000))),
  tank(playThenReverse(spin(keyed("green",fish(mint)), 1000))))
const questions = [
  {
    title: 'Will the urchin fit?',
    setup: 'The fish needs a tank of 184 × 112. Replace it with a 196 × 196 urchin. Leave 20 units of water on every side. How big should the right tank be?',
    choices: ['184 × 112', '216 × 216', '236 × 236'], answer: 2,
    hint: 'Count the water on both the left and the right. Do the same for the height.',
    result: 'The right tank adds 20 on each side, so 196 + 40 gives 236 in both directions. The left tank keeps its first measurements.',
    try: 'Press Play. Watch the spines as the two tanks respond to the new occupant.',
    principle: 'Keep the rule that measured the fish',
    idea: 'An ordinary function can read a picture’s width once and keep the number. When we replace the fish, that number goes stale. Our adaptive tank keeps the picture it depends on and the operation that measures it. Changing the picture runs the operation again.'
  },
  {
    title: 'Which way will they turn?',
    setup: 'Press Step once. Wait until the fish stop at 2.00 s. What will the next Step do?',
    choices: ['Retrace the first turn', 'Repeat the forward turn', 'Skip ahead by the time I waited'], answer: 0,
    hint: 'Set the speed to 0.5×. Watch the orange fish just after each press. Does its nose go up or down?',
    result: 'The second step samples the same turn backwards. The fish can retrace it without saving a list of previous frames.',
    try: 'Wait between the two steps. The clock stays at 2.00 s until you advance.',
    principle: 'A step has its own duration',
    idea: 'Pict gives an animated picture a time box. Each presentation step is an epoch. Its extent tells us how long the movement takes. Here the two epochs each take two seconds of animation time. You decide when each starts.'
  },
  {
    title: 'Where does the line go?',
    setup: 'A dashed line connects the orange and green leaders. Press Step to form one row, then Step again for two. What should the line follow?',
    choices: ['The two original positions', 'The fish with keys A and D', 'The two closest neighbours'], answer: 1,
    hint: 'Look at the endpoints while the fish are still moving. Do they stay with the same colours?',
    result: 'The line follows A and D. Each new frame gives us the current positions of these two fish, even as their neighbours change.',
    try: 'Move the slider slowly across the middle of each step. Follow one endpoint.',
    principle: 'Identity survives a change of layout',
    idea: 'A key tells us which fish in the first arrangement corresponds to which fish in the next. The line can use their positions in the current picture. We never have to draw a separate route for the line.'
  },
  {
    title: 'How many fish after four steps?',
    setup: 'Start with one fish. Each step replaces every occurrence of the original motif with three copies. Predict the four counts.',
    choices: ['3, 6, 9, 12', '3, 9, 27, 81', '1, 3, 9, 27'], answer: 1,
    hint: 'The starting fish is already on screen. Each new group has three fish that can all be replaced again.',
    result: 'One becomes three. All three become groups of three. Repeating that rule gives 9, 27 and finally 81.',
    try: 'Press Step four times. Count the triangular groups before counting individual fish.',
    principle: 'One shared picture can occur many times',
    idea: 'Magic Move used a key to locate one visible fish. Recursion uses a shared reference to reach every use of the same picture. Each new triangle still contains the original motif, so the next replacement reaches all its copies.'
  },
  {
    title: 'What remains to be done?',
    setup: 'Press Step three times, waiting for each step to finish. The ellipse and the rotated triangle are ready. Which operation is left?',
    choices: ['Draw another ellipse', 'Rotate the triangle again', 'Join the two shapes'], answer: 2,
    hint: 'Look for the outermost name that is still visible in the expression.',
    result: 'The fourth step joins the body and tail. The whole expression has become a picture.',
    try: 'Press the fourth Step to finish. Reset to see the original expression again.',
    principle: 'We can draw a calculation',
    idea: 'Each step highlights one expression and replaces it with the picture it produces. This demonstration has four prepared reductions. A general TypeScript interpreter would also have to discover the next reduction for an arbitrary expression.'
  }
]

const lesson = `
  <p class="label">Opening question</p>
  <h2 id="question">Which fish is turning faster?</h2>
  <p>Both started facing right. At one second, both face left. Can a single picture tell you how fast they’re turning?</p>
  <fieldset><legend>Compare three moments</legend>
    <div class="moments">${[500,1000,1500].map(ms => `<button data-seek="${ms}">${(ms/1000).toFixed(2)} s</button>`).join('')}</div>
  </fieldset>
  <details><summary>Reveal the explanation</summary>
    <p>At 0.50 s the orange fish points down. The green fish still faces right. By 1.00 s the orange fish has turned another 90° and the green fish has turned 180°.</p>
    <p><strong>The green fish turns twice as fast</strong> while both move. It waits half a second on either side of its one-second turn. At 1.50 s it already faces right again.</p>
  </details>
  <a class="next" href="#replacement">Start the worksheet →</a>`
const introduction = `
  <h2>How can the same function arrange still and moving fish?</h2>
  <div class="columns">
    <div><h3>Pict composes pictures</h3><p>Put two fish side by side and you have another picture. A tank can surround the pair as easily as it surrounds a single fish. When the fish move, we ask each one for its picture at the same moment. The layout can then measure two still pictures.</p></div>
    <div><h3>RxJS composes reactive computations</h3><p>Turn a sequence of clock readings into a sequence of pictures. The result is another Observable, ready for the next operator. The picture answers “What would I see at this moment?” The player decides which moment to ask for next.</p></div>
  </div>
  <p>A <strong>domain-specific language</strong> (DSL) gives us words for a particular kind of work. Both languages let us build new words from existing ones. Try the worksheet above to see which rules a picture must keep when we change one part.</p>
  <details><summary>What does the picture remember?</summary><p>We can write ordinary functions that combine pictures. The Pict authors call this <em>shallow embedding</em>. Pict also remembers enough structure to inspect a composition and rebuild it when an input changes. This is the <em>deep</em> part. In <a href="#replacement">Replacement</a>, the difference is visible at the edge of the glass.</p></details>`
const inside = `
  <p class="label">Live values</p><h2 id="question">Follow one cue</h2>
  <p>Move the slider or press Play. One cue tells both fish which moment to show.</p>
  <div class="readout"><code id="liveCue"></code><code id="liveAngles"></code></div>
  <p>The player counts epochs from zero. At 1.00 s we are halfway through the first epoch. The screen calls this epoch 1.</p>
  <a href="#assignment" class="next">Try the assignment →</a>`
const workflow = `
  <h2>Who decides when to draw?</h2>
  <pre><code>const ticks$ = player(commands$)
const frames$ = ticks$.pipe(
  map(cue => scene.at(cue))
)</code></pre>
  <p>These two lines describe the computation. When the view connects and you press Play, <code>animationFrames()</code> supplies elapsed browser time. The player turns it into a cue. The picture function turns that cue into a frame.</p>
  <div class="columns">
    <div><h3>Which clock keeps running?</h3><p>Press Play, then Pause or choose another experiment. <code>switchMap</code> closes the previous clock Branch on every command. Pict’s <code>switch</code> orders pictures in time. We call that picture operation <code>sequence</code>.</p></div>
    <div><h3>How many clocks do we need?</h3><p>The drawing and controls observe one clock through <code>shareReplay({ bufferSize: 1, refCount: true })</code>. When the last observer disconnects, the active clock stops.</p></div>
  </div>
  <details><summary>Can two fish sharing a clock still get out of sync?</summary>
    <p>Yes. Suppose separate projections feed <code>combineLatest</code>. When tick 2 reaches the first projection, it can be paired with tick 1 from the second. This player computes the whole picture in one <code>map</code>. Both fish receive exactly the same cue.</p>
    <p><a href="https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/c0e83bec858e3f837bddfebcfa6f42bb961f8276/chapters/motion.md#one-picture-one-moment">Trace the two ticks in the book ↗</a></p>
  </details>`
const assignment = `
  <p class="label">Playback assignment</p><h2 id="question">One second on your watch</h2>
  <p>Start at zero. At 1× and at 0.5×, predict the animation time and both angles after one second of real time. Then sample that exact moment.</p>
  <div class="moments"><button data-rate="1">1 s at 1×</button><button data-rate=".5">1 s at 0.5×</button></div>
  <p id="sample" role="status">Choose a speed above to check the pose.</p>
  <button data-seek="1000" class="link">Seek to 1.00 s of animation time</button>
  <details><summary>Check both predictions</summary>
    <p><b>1×</b> gives 1.00 s of animation. Both fish have turned 180°.</p>
    <p><b>0.5×</b> gives 0.50 s of animation. The orange fish has turned 90° and the green fish has turned 0°.</p>
  </details>`
const transfer = `
  <h2>Change only the clock</h2>
  <p>Seek to 1.00 s of animation at either speed. Why do the two pictures agree? The same animation time selects the same picture. At half speed, reaching this moment takes two seconds on your watch.</p>
  <p>Try the <a href="https://netxpert.ch/rxjs-deep-dive-course-gpt/motion/#redirect">train in the Motion Lab</a>. Which input would you change to slow the demonstration without moving the destination?</p>
  <details><summary>Check the train example</summary><p>Scale the elapsed time supplied to the train and keep its target fixed. Scale the timing of the other commands consistently, so a redirection still happens at the same point in the journey.</p></details>
  <blockquote>Pict is a DSL for composing pictures. RxJS is a DSL for composing reactive computations. Together, they allow us to describe pictures whose composition evolves over time.</blockquote>
  <a href="#lesson">Return to the lesson ↑</a>`

// Keep responses in this tab only. The lesson also works if storage is unavailable.
const storageKey = 'pict-worksheet-v1'
const answers: number[] = questions.map((q,i) => {
  try {
    const n = Number(JSON.parse(sessionStorage.getItem(storageKey) ?? '[]')[i])
    if (Number.isInteger(n) && n >= 0 && n < q.choices.length) return n
  } catch {}
  return -1
})
const correct = (i:number) => answers[i] === questions[i].answer
function showProgress() {
  const count = answers.filter((_,i) => correct(i)).length
  byId('progress').textContent = `${count}/5`
  byId('progress').setAttribute('aria-label', `${count} of 5 correct`)
  links.forEach((a,i) => {
    a.classList.toggle('done',correct(i))
    a.setAttribute('aria-label', experiments[i].title + (correct(i) ? ', correct' : ''))
  })
}

function worksheet(i:number) {
  const q = questions[i]
  return `<p class="label">Experiment 0${i+1} / 05</p>
    <h2 id="question">${q.title}</h2><p>${q.setup}</p>
    <fieldset><legend>Make a prediction</legend>
      ${q.choices.map((s,j) => `<label class="option"><input name="prediction" type="radio" value="${j}" ${answers[i]===j?'checked':''}>${s}</label>`).join('')}
    </fieldset>
    <div id="feedback" role="status"></div>
    <a class="next" href="${i === 4 ? '#rxjs' : links[i+1].hash}">${i === 4 ? 'Inside RxJS' : 'Next · '+experiments[i+1].title} →</a>`
}
function feedback(i:number) {
  const box = byId('feedback')
  box.className = correct(i) ? 'right' : 'retry'
  if (answers[i] < 0) box.textContent = ''
  else box.textContent = correct(i) ? 'Correct. '+questions[i].result : 'Try again. '+questions[i].hint
}
function observation(i:number) {
  const q = questions[i]
  return `<h2>${q.principle}</h2><p>${q.try}</p>
    <details><summary>Reveal the observation and the rule</summary><p>${q.result}</p><p>${q.idea}</p></details>
    <p><a href="https://netxpert.ch/rxjs-animations/${links[i].hash}">Open ${experiments[i].title} in the Animation Lab ↗</a> · <a href="https://www.youtube.com/watch?v=TyJv8ewUVvM&amp;t=${experiments[i].seconds}s">Watch this part of the talk ↗</a></p>`
}

const commands$ = new Subject<Command>()
const ticks$ = player(commands$)
let active = -1
let section = 0
let scene = pair
let current: Tick = { ...start, running:false }
let mode: Command['mode'] = 'stop'
const total = (xs:readonly number[]) => xs.reduce((sum,t) => sum+t,0)
const finished = () => current.epoch === scene.extents.length-1 && current.n === 1
function command(action:Command['mode'],cue:Cue) {
  mode = action
  commands$.next({ mode, cue, speed: Number(speed.value), extents: scene.extents })
}
const at = (ms:number,rate=1) => atElapsed({mode:'play',cue:start,speed:rate,extents:scene.extents}, ms)
const resume = () => finished() ? start : current.n === 1 ? { epoch:current.epoch+1,n:0 } : current
const time = (ms:number) => (ms/1000).toFixed(2)
// sample the visible bodies from the same frame as the drawing
let angles = ''
function renderControls(tick:Tick) {
  const { epoch,n,running } = current = tick
  const { extents } = scene
  const ms = total(extents.slice(0,epoch)) + n*extents[epoch]
  const duration = total(extents)
  const label = time(ms)+' / '+time(duration)+' s'
  byId('time').textContent = label
  byId('epoch').textContent = `Epoch ${epoch+1} / ${extents.length}`
  scrub.value = String(Math.round(ms/duration*10000))
  scrub.style.setProperty('--pos',100*ms/duration+'%')
  scrub.setAttribute('aria-valuetext',label)
  byId('playText').textContent = running ? 'Pause' : finished() ? 'Replay' : 'Play'
  byId('playIcon').setAttribute('d',running ? 'M3 2h4v14H3ZM11 2h4v14h-4Z' : 'M4 2L16 9 4 16Z')
  for (const b of prompt.querySelectorAll<HTMLElement>('[data-seek]')) {
    b.setAttribute('aria-pressed',String(Math.abs(Number(b.dataset.seek)-ms) < 0.5))
  }
  if (section===2) {
    byId('liveCue').textContent = `{ epoch: ${epoch}, n: ${n.toFixed(3)} }`
    byId('liveAngles').textContent = angles
  }
  if (active<0) byId('description').textContent = angles+' at '+time(ms)+' seconds'
}

// Replace only the scene and the prompt. One player stays connected throughout.
function openPage(first=false) {
  const key = location.hash.slice(1)
  active = key==='worksheet' ? 0 : slugs.indexOf(key)
  section = active>=0 ? 1 : key==='rxjs' ? 2 : key==='assignment' ? 3 : 0
  const work = section===1
  scene = work ? experiments[active].scene : pair
  const name = work ? experiments[active].title : 'Reversal'
  document.title = (work ? name+' · ' : '') + title + ' · RxJS Deep Dive'
  byId('name').textContent = name
  byId('description').textContent = work ? experiments[active].question : name
  byId('drawing').setAttribute('transform',work ? 'scale(1)' : 'scale(1.16)')
  byId('workspace').classList.toggle('working',work)
  nav.forEach((a,j) => j===section ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'))
  links.forEach((a,j) => j===active ? a.setAttribute('aria-current','step') : a.removeAttribute('aria-current'))
  prompt.innerHTML = work ? worksheet(active) : section===2 ? inside : section===3 ? assignment : lesson
  reading.innerHTML = work ? observation(active) : section===2 ? workflow : section===3 ? transfer : introduction
  if (work) feedback(active)
  speed.value = '1'
  command('stop',section===0 || section===2 ? at(1000) : start)
  if (!first) {
    if (byId('sections').getBoundingClientRect().top < 0 || window.innerWidth<760) byId('sections').scrollIntoView()
    if (!nav.includes(document.activeElement as HTMLAnchorElement) && !links.includes(document.activeElement as HTMLAnchorElement))
      prompt.focus({preventScroll:true})
  }
}
function observeSample(rate:string) {
  speed.value = rate
  const cue = at(1000,Number(rate))
  command('stop',cue)
  const lastSample = `After 1 s at ${Number(rate)}× → ${time(Number(rate)*1000)} s of animation. ${angles}.`
  byId('sample').textContent = lastSample
}
const actions$ = merge(
  fromEvent(window,'hashchange').pipe(map(() => () => openPage())),
  fromEvent(play,'click').pipe(map(() => () => current.running ? command('stop',current) : command('play',resume()))),
  fromEvent(byId('step'),'click').pipe(map(() => () => command('step',resume()))),
  fromEvent(byId('reset'),'click').pipe(map(() => () => command('stop',start))),
  fromEvent(scrub,'input').pipe(map(() => () => command('stop',at(total(scene.extents)*Number(scrub.value)/10000)))),
  fromEvent(speed,'change').pipe(map(() => () => { if(current.running) command(mode,current) })),
  fromEvent(prompt,'change').pipe(map(e => () => {
    const input = e.target as HTMLInputElement
    if (input.name !== 'prediction') return
    answers[active] = Number(input.value)
    try { sessionStorage.setItem(storageKey,JSON.stringify(answers)) } catch {}
    feedback(active)
    showProgress()
  })),
  fromEvent(prompt,'click').pipe(map(e => () => {
    const btn = (e.target as Element).closest('button')
    if (btn?.dataset.seek) {
      command('stop',at(Number(btn.dataset.seek)))
      if(section===3) byId('sample').textContent = `At 1.00 s of animation time → ${angles}.`
    }
    if (btn?.dataset.rate) observeSample(btn.dataset.rate)
  }))
)
function connect() {
  // One sample per cue for all visible fish. Controls share that clock.
  const view = ticks$.pipe(map(cue=>scene.at(cue))).subscribe(frame => {
    if (active < 0) {
      const angle = (key:string) => Math.round(frame.parts.find(part=>part.key===key)!.angle)
      angles = `Orange ${angle('orange')}° · Green ${angle('green')}°`
    }
    byId('drawing').innerHTML = svgOf(frame)
  })
  view.add(ticks$.subscribe(renderControls))
  view.add(actions$.subscribe(apply => apply()))
  showProgress()
  openPage(true)
  return view
}
let view = connect()
window.addEventListener('pagehide',() => view.unsubscribe())
window.addEventListener('pageshow',e => { if(e.persisted && view.closed) view = connect() })
