import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RESULT_KINDS, reloadAutoFill, useAutoFill } from '../../src/ui/person/auto-fill'

function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() { return data.size },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => void data.set(k, v),
  }
}

describe('抽屉结果一并填入酒馆输入框的持久记忆', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage())
    reloadAutoFill()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('四项开关默认关闭、彼此独立且跨重载持久化', () => {
    const shortRest = useAutoFill('shortRest')
    const longRest = useAutoFill('longRest')
    const inspiration = useAutoFill('inspiration')
    const hitDice = useAutoFill('hitDice')

    expect([shortRest.value, longRest.value, inspiration.value, hitDice.value]).toEqual([false, false, false, false])

    shortRest.value = true
    hitDice.value = true
    expect(longRest.value).toBe(false)
    expect(inspiration.value).toBe(false)

    reloadAutoFill()
    expect(shortRest.value).toBe(true)
    expect(longRest.value).toBe(false)
    expect(inspiration.value).toBe(false)
    expect(hitDice.value).toBe(true)

    inspiration.value = true
    longRest.value = true
    shortRest.value = false
    reloadAutoFill()
    expect([shortRest.value, longRest.value, inspiration.value, hitDice.value]).toEqual([false, true, true, true])
  })

  it('登记表里的每一种结果都有自己的勾选，互不影响；登记表外的旧键读进来被忽略', () => {
    localStorage.setItem('trpg-assistant:auto-fill-input', JSON.stringify({ experience: true, gone: true }))
    reloadAutoFill()
    const on = RESULT_KINDS.filter((k) => useAutoFill(k.id).value).map((k) => k.id)
    expect(on).toEqual(['experience'])
    useAutoFill('level').value = true
    expect(JSON.parse(localStorage.getItem('trpg-assistant:auto-fill-input')!)).toMatchObject({ experience: true, level: true })
    expect(Object.keys(JSON.parse(localStorage.getItem('trpg-assistant:auto-fill-input')!))).not.toContain('gone')
  })
})
