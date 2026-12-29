import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const KEY = 'trpg-assistant.detail-fold'
const store = new Map<string, string>()
const setItem = vi.fn((k: string, v: string) => { store.set(k, String(v)) })
const getItem = vi.fn((k: string) => (store.has(k) ? store.get(k)! : null))
let warn: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  store.clear()
  setItem.mockClear(); getItem.mockClear()
  vi.stubGlobal('localStorage', { getItem, setItem })
  vi.resetModules()
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

async function load() {
  return import('../../src/ui/person/detail-fold')
}

describe('detail-fold：动作和说明各自折叠，本机全页共用', () => {
  it('默认都展开，没有存过也不写', async () => {
    const { useDetailFold } = await load()
    const fold = useDetailFold()
    expect(fold.isOpen('actions')).toBe(true)
    expect(fold.isOpen('desc')).toBe(true)
    expect(setItem).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
  })

  it('按住键 trpg-assistant.detail-fold 记住两个开关，重开后照旧', async () => {
    const { useDetailFold } = await load()
    useDetailFold().toggle('actions')
    expect(store.has(KEY)).toBe(true)
    expect(useDetailFold().isOpen('actions')).toBe(false)
    expect(useDetailFold().isOpen('desc')).toBe(true)
    vi.resetModules()
    const again = (await load()).useDetailFold()
    expect(again.isOpen('actions')).toBe(false)
    expect(again.isOpen('desc')).toBe(true)
    again.toggle('desc')
    expect(again.isOpen('actions')).toBe(false)
    expect(again.isOpen('desc')).toBe(false)
  })

  it('两处同时用同一份：一处改了，另一处马上跟着变', async () => {
    const { useDetailFold } = await load()
    const a = useDetailFold()
    const b = useDetailFold()
    a.toggle('desc')
    expect(b.isOpen('desc')).toBe(false)
    b.setOpen('desc', true)
    expect(a.isOpen('desc')).toBe(true)
  })

  it('坏数据当默认（不是 JSON、不是对象、值不是布尔），读写失败只警告', async () => {
    for (const bad of ['not json', '[]', 'null', '"closed"', '{"actions":"no","desc":1}']) {
      vi.resetModules()
      store.set(KEY, bad)
      const { useDetailFold } = await load()
      expect(useDetailFold().isOpen('actions'), bad).toBe(true)
      expect(useDetailFold().isOpen('desc'), bad).toBe(true)
    }
    vi.resetModules()
    store.set(KEY, '{"actions":false}')
    const partial = (await load()).useDetailFold()
    expect(partial.isOpen('actions')).toBe(false)
    expect(partial.isOpen('desc')).toBe(true)

    vi.resetModules()
    getItem.mockImplementation(() => { throw new Error('读不了') })
    expect((await load()).useDetailFold().isOpen('actions')).toBe(true)
    expect(warn).toHaveBeenCalled()
    vi.resetModules()
    getItem.mockImplementation((k: string) => (store.has(k) ? store.get(k)! : null))
    setItem.mockImplementation(() => { throw new Error('写不了') })
    const fold = (await load()).useDetailFold()
    fold.toggle('desc')
    expect(fold.isOpen('desc')).toBe(false)
    expect(warn).toHaveBeenCalled()
  })
})
