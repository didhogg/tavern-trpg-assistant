import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

const append = vi.fn<(text: string) => boolean>()
vi.mock('../../src/host/input', () => ({ appendToInput: (text: string) => append(text) }))
vi.mock('../../src/host/clipboard', () => ({ copyText: async () => true }))

import { useDicePrefsStore } from '../../src/stores/dice-prefs'
import { HISTORY_MAX, useDiceStore } from '../../src/stores/dice'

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

describe('自由掷骰 Store（本地引擎、目标/对抗、历史与持久化）', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage())
    setActivePinia(createPinia())
    append.mockReset()
    append.mockReturnValue(true)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('点多面骰拼装骰式，不会直接出结果', () => {
    const dice = useDiceStore()
    dice.addOne(20)
    dice.addOne(6)
    dice.addOne(6)
    dice.addOne(2)
    expect(dice.text).toBe('1d2 + 2d6 + 1d20')
    expect(dice.last).toBeNull()
    expect(dice.history).toHaveLength(0)
  })

  it('不合法或无骰子骰式阻止掷骰并立即报错', async () => {
    const dice = useDiceStore()
    expect(dice.canRoll).toBe(false)
    expect(await dice.roll()).toBeNull()
    dice.setText('abc')
    expect(dice.error).toContain('骰式看不懂')
    expect(dice.canRoll).toBe(false)
    expect(await dice.roll()).toBeNull()
    dice.setText('(2d6+4)*1.5')
    expect(dice.error).toBe('')
    expect(dice.canRoll).toBe(true)
  })

  it('任意单骰与多颗骰池都支持取高/取低与留 N 颗', async () => {
    const dice = useDiceStore()
    dice.addOne(8)
    dice.setKeepMode('kh')
    expect(dice.text).toBe('2d8kh1')
    dice.setPoints([2, 7])
    const adv = (await dice.roll())!
    expect(adv.total).toBe(7)
    dice.setKeepMode('normal')
    expect(dice.text).toBe('1d8')

    dice.setText('4d6')
    dice.setKeepMode('kh')
    dice.setKeepCount(3)
    expect(dice.text).toBe('4d6kh3')
  })

  it('开启目标判定与双方对抗，记录快照并支持快速重复', async () => {
    const dice = useDiceStore()
    const prefs = useDicePrefsStore()
    prefs.targetOn = true
    prefs.applyPreset('coc7')
    prefs.targetValue = 60
    dice.setText('1d100')
    dice.setNote('图书馆')
    dice.setPoints([10])
    const rec = (await dice.roll())!
    expect(dice.lastFree?.target?.label).toBe('极难成功')
    expect(rec.line).toContain('极难成功')

    prefs.targetMode = 'opposed'
    prefs.oppKind = 'roll'
    prefs.oppNote = '守卫'
    prefs.oppFormula = '1d20+2'
    dice.setText('1d20+4')
    dice.setNote('隐匿')
    dice.setPoints([15, 10]) // 我方 15+4=19 vs 对方 10+2=12
    const vs = (await dice.roll())!
    expect(dice.lastFree?.kind).toBe('opposed')
    expect(dice.lastFree?.opposed?.outcome.winner).toBe('self')
    expect(vs.line).toContain('我方胜 (+7)')

    expect(dice.fill()).toBe(true)
    expect(append).toHaveBeenCalledWith(expect.stringContaining('<!-- [掷骰] 隐匿：'))
  })

  it('记录最多 20 条且快速重复胶囊不篡改旧状态', async () => {
    const dice = useDiceStore()
    dice.addOne(6)
    for (let i = 0; i < HISTORY_MAX + 5; i++) await dice.roll()
    expect(dice.history).toHaveLength(HISTORY_MAX)
    expect(dice.recentFree).toHaveLength(8)
    dice.clear()
    expect(dice.text).toBe('')
    dice.loadRecord(dice.recentFree[0])
    expect(dice.text).toBe('1d6')
  })

  it('常用骰式与历史按聊天 owner 隔离持久化', async () => {
    const dice = useDiceStore()
    const prefs = useDicePrefsStore()
    dice.setOwner('char:a')
    dice.setText('1d20+5')
    dice.setNote('游说')
    prefs.targetOn = true
    prefs.targetValue = 18
    const p = dice.savePreset('游说专精')
    expect(p?.name).toBe('游说专精')
    await dice.roll()

    dice.setOwner('char:b')
    expect(dice.history).toHaveLength(0)
    expect(dice.text).toBe('')

    dice.setOwner('char:a')
    expect(dice.text).toBe('1d20+5')
    expect(dice.history).toHaveLength(1)

    prefs.targetOn = false
    prefs.targetValue = 10
    expect(dice.loadPreset(p!.id)).toBe(true)
    expect(prefs.targetOn).toBe(true)
    expect(prefs.targetValue).toBe(18)
  })

  it('每个目标判定预设独立保存参数且单独恢复默认互不干扰', () => {
    const prefs = useDicePrefsStore()
    prefs.applyPreset('dnd20')
    prefs.targetValue = 18
    prefs.critMin = 19
    prefs.persist()

    prefs.applyPreset('coc7')
    prefs.targetValue = 75
    prefs.tiered = false
    prefs.persist()

    prefs.applyPreset('pool')
    prefs.targetValue = 4
    prefs.poolCritMargin = 5
    prefs.poolBotchFumble = false
    prefs.persist()

    prefs.applyPreset('dnd20')
    expect(prefs.targetValue).toBe(18)
    expect(prefs.critMin).toBe(19)

    prefs.applyPreset('coc7')
    expect(prefs.targetValue).toBe(75)
    expect(prefs.tiered).toBe(false)

    prefs.applyPreset('pool')
    expect(prefs.targetValue).toBe(4)
    expect(prefs.poolCritMargin).toBe(5)
    expect(prefs.poolBotchFumble).toBe(false)

    prefs.resetPreset('dnd20')
    prefs.applyPreset('dnd20')
    expect(prefs.targetValue).toBe(15)
    expect(prefs.critMin).toBe(20)
    prefs.applyPreset('coc7')
    expect(prefs.targetValue).toBe(75)
  })

  it('资料骰子带来的成败门槛（P7-12）：只对填进来的那条骰式有效，用户改了骰式就作废', async () => {
    const dice = useDiceStore()
    dice.setText('1d6')
    dice.setOutcome('1d6', { atLeast: 5, successText: '已充能！', failureText: '未能充能' })
    dice.setPoints([6])
    const ok = await dice.roll()
    expect(ok?.line).toContain('已充能！')
    dice.setPoints([2])
    expect((await dice.roll())?.line).toContain('未能充能')
    dice.setText('1d6+1')
    expect(dice.outcome).toBeNull()
    dice.setPoints([6])
    expect((await dice.roll())?.line).not.toMatch(/充能/)
  })
})
