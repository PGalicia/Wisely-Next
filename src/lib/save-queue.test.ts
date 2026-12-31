import { expect } from 'vitest'
import { test } from 'vitest'
import { createSaveQueue, type SaveState } from './save-queue'

/** A fake save whose calls stay pending until the test settles them. */
function fakeSave() {
  const calls: { data: number; resolve: () => void; reject: (e: Error) => void }[] = []
  let inFlight = 0, maxInFlight = 0
  const save = (data: number) => new Promise<void>((resolve, reject) => {
    inFlight++; maxInFlight = Math.max(maxInFlight, inFlight)
    const done = (f: () => void) => () => { inFlight--; f() }
    calls.push({ data, resolve: done(resolve), reject: e => done(() => reject(e))() })
  })
  return { save, calls, maxInFlight: () => maxInFlight }
}
const tick = () => new Promise(r => setTimeout(r, 0))

test('overlapping changes: one save at a time, and only the newest data follows', async () => {
  const f = fakeSave(); const states: SaveState[] = []
  const q = createSaveQueue(f.save, s => states.push(s))
  q.schedule(1); q.schedule(2); q.schedule(3)
  expect(f.calls.map(c => c.data)).toEqual([1])
  f.calls[0].resolve(); await tick()
  expect(f.calls.map(c => c.data), 'skips 2, sends the newest').toEqual([1, 3])
  expect(q.hasUnsavedChanges()).toBe(true)
  f.calls[1].resolve(); await tick()
  expect(f.maxInFlight()).toBe(1)
  expect(q.hasUnsavedChanges()).toBe(false)
  expect(states.at(-1)).toEqual({ status: 'saved' })
})

test('a slow older save finishing late cannot win: the newer data is always sent last', async () => {
  const f = fakeSave(); const q = createSaveQueue(f.save, () => {})
  q.schedule(1); q.schedule(2)
  f.calls[0].resolve(); await tick()
  f.calls[1].resolve(); await tick()
  expect(f.calls.at(-1)!.data).toBe(2)
})

test('a failed save reports an error and keeps the data until retry succeeds', async () => {
  const f = fakeSave(); const states: SaveState[] = []
  const q = createSaveQueue(f.save, s => states.push(s))
  q.schedule(1)
  f.calls[0].reject(new Error('Server down')); await tick()
  expect(states.at(-1)).toEqual(expect.objectContaining({ status: 'error', message: 'Server down' }))
  expect(q.hasUnsavedChanges()).toBe(true)
  q.retry()
  expect(f.calls[1].data, 'retry resends the same data').toBe(1)
  f.calls[1].resolve(); await tick()
  expect(states.at(-1)).toEqual({ status: 'saved' })
  expect(q.hasUnsavedChanges()).toBe(false)
})

test('a change made during a failing save is sent right away, without an error in between', async () => {
  const f = fakeSave(); const states: SaveState[] = []
  const q = createSaveQueue(f.save, s => states.push(s))
  q.schedule(1); q.schedule(2)
  f.calls[0].reject(new Error('blip')); await tick()
  expect(f.calls[1].data).toBe(2)
  expect(states.some(s => s.status === 'error')).toBe(false)
  f.calls[1].resolve(); await tick()
  expect(states.at(-1)).toEqual({ status: 'saved' })
})

test('after an error, a new change saves without pressing retry', async () => {
  const f = fakeSave(); const q = createSaveQueue(f.save, () => {})
  q.schedule(1); f.calls[0].reject(new Error('x')); await tick()
  q.schedule(2)
  expect(f.calls[1].data).toBe(2)
  q.retry(); q.retry()
  expect(f.calls.length, 'retry during a save does not start a second one').toBe(2)
})
