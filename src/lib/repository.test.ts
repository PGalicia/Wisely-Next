import { afterEach, describe, expect, test, vi } from 'vitest'
import { apiRepository, authProblem, AuthProblemError, SESSION_EXPIRED } from './repository'
import type { WishlistData } from './types'

const data: WishlistData = {
  budget: { amount: 10000, percent: 50, value: 5000 },
  items: [{ id: 'a1', name: 'Board game', price: 5999, priority: 3, createdAt: 1767225600000 }],
}

function mockFetch(status: number, body: unknown = {}) {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
const sentHeaders = (fetchMock: ReturnType<typeof mockFetch>) => fetchMock.mock.calls[0][1].headers as Record<string, string>

/** The error a promise rejects with; fails the test if it resolves. */
async function rejection(p: Promise<unknown>): Promise<Error> {
  try {
    await p
  } catch (e) {
    return e as Error
  }
  throw new Error('expected the request to fail')
}

afterEach(() => vi.unstubAllGlobals())

describe('apiRepository', () => {
  const repo = apiRepository('http://127.0.0.1:5001/', async () => 'token-123')

  test('200: GET sends the access token and returns the list', async () => {
    const fetchMock = mockFetch(200, data)
    await expect(repo.load()).resolves.toEqual(data)
    expect(fetchMock.mock.calls[0][0]).toBe('http://127.0.0.1:5001/data')
    expect(sentHeaders(fetchMock).Authorization).toBe('Bearer token-123')
  })

  test('200: PUT sends the access token and the list', async () => {
    const fetchMock = mockFetch(200, data)
    await repo.save(data)
    const init = fetchMock.mock.calls[0][1]
    expect(init.method).toBe('PUT')
    expect(sentHeaders(fetchMock).Authorization).toBe('Bearer token-123')
    expect(JSON.parse(init.body as string)).toEqual(data)
  })

  test('401: the sign-in has expired', async () => {
    mockFetch(401, { error: 'Your sign-in has expired.' })
    const loadError = await rejection(repo.load())
    expect(loadError).toBeInstanceOf(AuthProblemError)
    expect(authProblem(loadError)).toBe('session')
    mockFetch(401)
    expect(authProblem(await rejection(repo.save(data)))).toBe('session')
  })

  test('403: this account is not the owner', async () => {
    mockFetch(403, { error: 'This account isn’t allowed to use this Wisely server.' })
    const e = await rejection(repo.save(data))
    expect(e.message).toMatch(/isn’t allowed/)
    expect(authProblem(e)).toBe('forbidden')
  })

  test('no request is sent when there is no token', async () => {
    const fetchMock = mockFetch(200, data)
    const signedOut = apiRepository('http://127.0.0.1:5001', async () => {
      throw new AuthProblemError('session', SESSION_EXPIRED)
    })
    expect(authProblem(await rejection(signedOut.load()))).toBe('session')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  test('other failures are not auth problems', async () => {
    mockFetch(500)
    const e = await rejection(repo.save(data))
    expect(authProblem(e)).toBeNull()
    expect(e.message).toMatch(/error 500/)
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    expect((await rejection(repo.load())).message).toMatch(/Couldn’t reach the Wisely server/)
  })
})
