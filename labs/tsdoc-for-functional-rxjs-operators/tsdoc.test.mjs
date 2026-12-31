import { deepStrictEqual, equal, ok } from 'node:assert/strict'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { TestScheduler } from 'rxjs/testing'
import ts from 'typescript'
import {
  replayWhileObserved, replayKeepConnected, throttleTrailing, waitForSilence
} from './dist/operators.mjs'

const contracts = [
  ['replayWhileObserved', 'bufferSize', 'disconnect and clear the buffer'],
  ['replayKeepConnected', 'bufferSize', 'through gaps between readers'],
  ['throttleTrailing', 'milliseconds', 'deadline unchanged'],
  ['waitForSilence', 'milliseconds', 'restarts the wait']
]

/**
 * Ask the TypeScript language service for the imported calls' hover text.
 * @param filename - Consumer location used to resolve the operator module.
 * @param code - TypeScript source to check in memory.
 * @returns The four fenced examples from the actual hovers.
 */
function checkHovers(filename, code) {
  const entry = resolve(filename).replaceAll('\\', '/')
  const service = ts.createLanguageService({
    ...ts.sys,
    useCaseSensitiveFileNames: () => ts.sys.useCaseSensitiveFileNames,
    getCompilationSettings: () => ({ module: ts.ModuleKind.NodeNext, strict: true }),
    getScriptFileNames: () => [entry],
    getScriptVersion: () => '0',
    getDefaultLibFileName: ts.getDefaultLibFilePath,
    /**
     * Read the in-memory consumer or its dependencies.
     * @param file - File requested by TypeScript.
     * @returns A snapshot when the file exists.
     */
    getScriptSnapshot(file) {
      const contents = file === entry ? code : ts.sys.readFile(file)
      if (contents !== undefined) return ts.ScriptSnapshot.fromString(contents)
    }
  })
  try {
    const errors = [...service.getSyntacticDiagnostics(entry), ...service.getSemanticDiagnostics(entry)]
    deepStrictEqual(errors.map(error => error.messageText), [])
    return contracts.map(([name, parameter, phrase]) => {
      const position = code.indexOf(name + '(')
      ok(position >= 0, 'Missing call to ' + name)
      const hover = service.getQuickInfoAtPosition(entry, position)
      ok(ts.displayPartsToString(hover?.documentation).includes(phrase), name + ' policy')
      const tags = Object.fromEntries(hover.tags.map(t => [t.name, ts.displayPartsToString(t.text)]))
      ok(tags.param.startsWith(parameter + ' - '), name + ' parameter')
      ok(tags.returns, name + ' result')
      const snippet = /^```ts\r?\n([\s\S]+?)\r?\n```$/.exec(tags.example)?.[1]
      ok(snippet, name + ' example')
      return snippet
    })
  } finally {
    service.dispose()
  }
}

test('four imported hovers explain the policies and their examples type-check against the declarations', () => {
  const snippets = checkHovers('demo.mts', ts.sys.readFile('demo.mts'))
  const consumer = [
    "import { of, interval, timer, takeUntil } from 'rxjs'",
    "import { replayWhileObserved, replayKeepConnected, throttleTrailing, waitForSilence } from './operators.mjs'",
    ...snippets
  ].join('\n')
  deepStrictEqual(checkHovers('dist/examples.mts', consumer), snippets)
})

for (const [name, factory, late, connections] of [
  ['replayWhileObserved', replayWhileObserved, '-------a-b-c-d-|', ['^-!', '------^--------!']],
  ['replayKeepConnected', replayKeepConnected, '------cd-|', ['^--------!']]
]) {
  test(name + ' handles the reader gap, cached completion and fresh attempts after error', () => {
    new TestScheduler(deepStrictEqual).run(({ cold, expectObservable, expectSubscriptions }) => {
      const input = cold('-a-b-c-d-|')
      const shared = input.pipe(factory(1))
      equal(input.subscriptions.length, 0)
      expectObservable(shared, '^-!').toBe('-a')
      expectObservable(shared, '------^').toBe(late)
      expectObservable(shared, '----------------^').toBe('----------------(d|)')
      expectSubscriptions(input.subscriptions).toBe(connections)

      const failed = cold('-a-#')
      const retryable = failed.pipe(factory(1))
      expectObservable(retryable).toBe('-a-#')
      expectObservable(retryable, '-----^').toBe('------a-#')
      expectSubscriptions(failed.subscriptions).toBe(['^--!', '-----^--!'])
    })
  })
}

test('the first arrival sets one deadline while each arrival restarts the other', () => {
  new TestScheduler(deepStrictEqual).run(({ hot, expectObservable }) => {
    const burst = hot('a 99ms b 99ms c 399ms |')
    expectObservable(burst.pipe(throttleTrailing(300))).toBe('300ms c 299ms |')
    expectObservable(burst.pipe(waitForSilence(300))).toBe('500ms c 99ms |')
    expectObservable(burst.pipe(throttleTrailing(300)), '^ 249ms !').toBe('')
    expectObservable(burst.pipe(waitForSilence(300)), '^ 249ms !').toBe('')
  })
})

test('early completion flushes debounce immediately while throttle waits for its edge', () => {
  new TestScheduler(deepStrictEqual).run(({ cold, expectObservable }) => {
    const burst = cold('a 99ms b 99ms c 49ms |')
    expectObservable(burst.pipe(throttleTrailing(300))).toBe('300ms (c|)')
    expectObservable(burst.pipe(waitForSilence(300))).toBe('250ms (c|)')
  })
})
