(() => {
  'use strict'
  const get = id => document.getElementById(id)
  const names = ['board', 'phone']
  let feed, cursor, step
  const connections = {}
  const setStatus = (name, status) => {
    const badge = get(name + '-status')
    badge.dataset.state = status
    badge.textContent = status
  }
  const record = (name, kind, text) => {
    const entry = document.createElement('li')
    entry.dataset.kind = kind
    entry.textContent = text
    get(name).append(entry)
  }
  const listen = name => {
    connections[name] = feed.subscribe({
      next: value => record(name, 'next', 'next("' + value + '")'),
      complete: () => {
        record(name, 'complete', 'complete()')
        setStatus(name, 'Completed')
      },
      error: err => {
        record(name, 'error', 'error("' + err.message + '")')
        setStatus(name, 'Failed')
      }
    })
    setStatus(name, 'Listening')
  }
  const show = (action, note) => {
    get('step').textContent = 'Step ' + step + ' of 5'
    document.querySelectorAll('.rail i').forEach((bar, i) =>
      bar.classList.toggle('done', i < step))
    get('action').textContent = action
    get('note').textContent = note
    get('endings').disabled = step > 0
    get('next').disabled = step === 5
  }
  const restart = () => {
    for (const name of names) {
      connections[name]?.unsubscribe()
      get(name).replaceChildren()
      setStatus(name, 'Waiting')
    }
    step = 0
    feed = new rxjs.Subject()
    cursor = ['B', 'Be', 'Ber', 'Bern'][Symbol.iterator]()
    get('card').textContent = 'Ready for the first pull'
    get('draw').disabled = false
    show('const feed = new Subject()', 'Press Next to connect the board and the phone.')
  }
  get('draw').onclick = () => {
    const { value, done } = cursor.next()
    get('card').textContent = done ? 'Success(None) · End of stack' :
      'Success(Some("' + value + '"))'
    get('draw').disabled = done
  }
  get('next').onclick = () => {
    if (step >= 5) return
    switch (++step) {
      case 1:
        names.forEach(listen)
        show('feed.subscribe(reader)  // once per reader', 'Both readers are listening. Who will receive Bern?')
        break
      case 2:
        feed.next('Bern')
        show('feed.next("Bern")', 'Both received Bern. Will leaving give the board a completion message?')
        break
      case 3:
        connections.board.unsubscribe()
        if (connections.board.closed) setStatus('board', 'Disconnected')
        show('boardConnection.unsubscribe()', 'The board left silently. Who will receive Basel?')
        break
      case 4:
        feed.next('Basel')
        show('feed.next("Basel")', 'Only the phone received Basel. Which reader will hear the ending?')
        break
      case 5: {
        const failed = document.querySelector('input[name="ending"]:checked').value === 'error'
        if (failed) feed.error(new Error('Link lost'))
        else feed.complete()
        show(failed ? 'feed.error(new Error("Link lost"))' : 'feed.complete()',
          'Only the phone received ' + (failed ? 'an error.' : 'completion.') + ' Both connections are closed. Reset to try the other ending.')
        break
      }
    }
  }
  get('reset').onclick = restart
  restart()
})()
