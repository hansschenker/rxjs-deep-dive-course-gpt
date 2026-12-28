// 01.1 · A key reserves a turn. A tick spends it and moves one square.
import { filter, map, scan, type Observable } from 'rxjs'

type Heading = 'right' | 'up' | 'left' | 'down'
export type Input = Heading | 'tick'
type State = Readonly<{ heading: Heading, reserved?: Heading, moved: boolean }>

const opposite: Record<Heading, Heading> = {
  right: 'left', left: 'right', up: 'down', down: 'up'
}
const initial: State = { heading: 'right', moved: false }

const update = (state: State, input: Input): State => {
  if (input === 'tick') {
    return { heading: state.reserved ?? state.heading, moved: true }
  }
  const canTurn = input !== state.heading && input !== opposite[state.heading]
  return {
    heading: state.heading,
    reserved: state.reserved ?? (canTurn ? input : undefined),
    moved: false
  }
}

export const moves = (inputs$: Observable<Input>) => inputs$.pipe(
  scan(update, initial),
  filter(state => state.moved),
  map(state => state.heading)
)
