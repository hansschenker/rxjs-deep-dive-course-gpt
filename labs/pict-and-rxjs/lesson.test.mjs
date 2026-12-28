import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const read = path => readFileSync(new URL(path,import.meta.url),'utf8')
const html = read('Pict-and-RxJS.html')
const routes = ['replacement','reversal','magic-move','recursion','evaluation']
const sections = ['lesson','worksheet','rxjs','assignment']

// Exercise the actual published bundle with a virtual clock, as in rxjs-animations.
function open(initial = '', storage = new Map()) {
  const frames = new Map()
  let now = 0
  let id = 0
  const node = (hash='') => Object.assign(new EventTarget(), {
    hash, dataset:{}, style:{setProperty(){}}, classList:{toggle(){}},
    getBoundingClientRect:()=>({top:1}), querySelectorAll:()=>[],
    focus(){}, insertAdjacentHTML(){}, closest(){return this},
    setAttribute(k,v){this[k]=v}, removeAttribute(k){delete this[k]},
    click(){this.dispatchEvent(new Event('click'))}
  })
  const elements = {}
  const links = routes.map(s => node('#'+s))
  const tabs = sections.map(s => node('#'+s))
  const document = {
    querySelectorAll:s=>s==='#sections a'?tabs:links,
    getElementById:id=>elements[id]??=node()
  }
  const location = {hash:'#'+initial}
  const window = node()
  const sessionStorage = {
    getItem:k=>storage.get(k), setItem:(k,v)=>storage.set(k,v)
  }
  runInNewContext(html.split('<script>')[1].split('</script>')[0],{
    window,location,document,sessionStorage,console,setTimeout,clearTimeout,
    performance:{now:()=>now},
    requestAnimationFrame:f=>{frames.set(++id,f);return id},
    cancelAnimationFrame:i=>frames.delete(i)
  })
  const advance = ms => {
    now+=ms
    const work = [...frames.values()]
    frames.clear()
    work.forEach(fn=>fn(now))
  }
  const go = slug => {
    location.hash='#'+slug
    window.dispatchEvent(new Event('hashchange'))
  }
  const choose = n => {
    Object.assign(elements.prompt,{name:'prediction',value:String(n)})
    elements.prompt.dispatchEvent(new Event('change'))
  }
  return {window,links,frames,go,advance,choose,el:elements}
}

test('the standalone file has four sections, five browser routes and no external runtime',()=>{
  assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]*stylesheet|@import|url\(http/)
  assert.ok(html.includes(read('lesson.css')))
  assert.ok(read('../../videos/00/index.html').includes('href="./pict-and-rxjs/"'))
  for(const slug of [...sections,...routes]) assert.ok(html.includes(`href="#${slug}"`),slug)
})

test('each experiment opens at zero, runs to completion, and cancels on navigation',()=>{
  for(const [i,route] of routes.entries()){
    const {el,links,frames,advance,go,window} = open(route)
    assert.equal(links[i]['aria-current'],'step')
    assert.equal(el.scrub.value,'0')
    el.play.click()
    assert.equal(frames.size,1)
    advance(480)
    assert.match(el.time.textContent,/^0\.48 /)
    el.play.click()
    assert.equal(frames.size,0)
    el.play.click()
    advance(9000)
    assert.equal(el.playText.textContent,'Replay')
    assert.equal(el.scrub.value,'10000')
    assert.equal(frames.size,0)
    assert.doesNotMatch(el.drawing.innerHTML,/undefined|Infinity|NaN/)
    if(i===0) assert.match(el.drawing.innerHTML,/236 × 236/)
    if(i===3) assert.match(el.drawing.innerHTML,/81 fish/)
    el.play.click()
    go(routes[(i+1)%5])
    assert.equal(frames.size,0)
    el.step.click()
    window.dispatchEvent(new Event('pagehide'))
    assert.equal(frames.size,0)
  }
})

test('the worksheet gives hints, remembers choices and counts each answer once',()=>{
  const state=new Map()
  const {el,choose,go}=open('worksheet',state)
  for(const [i,answer] of [2,0,1,1,2].entries()){
    go(routes[i])
    choose((answer+1)%3)
    assert.match(el.feedback.textContent,/Try again/)
    choose(answer)
    choose(answer)
    assert.match(el.feedback.textContent,/Correct/)
    assert.equal(el.progress.textContent,(i+1)+'/5')
  }
  assert.equal(open('worksheet',state).el.progress.textContent,'5/5')
  assert.equal(open().el.progress.textContent,'0/5')
})

test('one cue selects both fish, Step holds its endpoint and half speed changes the pose',()=>{
  const {el,advance,go,frames}=open()
  assert.match(el.description.textContent,/Orange 180° · Green 180°/)
  go('reversal')
  el.step.click()
  advance(2700)
  assert.equal(frames.size,0)
  assert.match(el.time.textContent,/^2\.00 /)
  el.step.click()
  advance(2000)
  assert.equal(el.playText.textContent,'Replay')
  go('rxjs')
  el.scrub.value='1250'
  el.scrub.dispatchEvent(new Event('input'))
  assert.match(el.liveAngles.textContent,/Orange 90° · Green 0°/)
  assert.match(el.liveCue.textContent,/n: 0\.250/)
  go('assignment')
  el.prompt.dataset.rate='.5'
  el.prompt.click()
  assert.match(el.sample.textContent,/0\.50 s of animation. Orange 90° · Green 0°/)
  el.prompt.dataset.rate='1'
  el.prompt.click()
  assert.match(el.sample.textContent,/1\.00 s of animation. Orange 180° · Green 180°/)
})
