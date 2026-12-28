// 01.3 · Diagnose a stale answer without hiding it or stopping any work.
import { map, withLatestFrom, type Observable } from 'rxjs'
import type { Query, Reply } from './01-2-stations.mjs'

export const inspect = (replies$: Observable<Reply>, edits$: Observable<Query>) =>
  replies$.pipe(
    withLatestFrom(edits$),
    map(([reply, text]) => ({
      text,
      station: reply.station,
      current: reply.query === text
    }))
  )
