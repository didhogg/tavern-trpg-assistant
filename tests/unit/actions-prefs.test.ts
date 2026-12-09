import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defaultActionsBucket, useActionsPrefsStore } from '../../src/stores/actions-prefs'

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

describe('行动页三分类独立偏好与持久记忆', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage())
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('三类角色默认值符合规格：队伍按类别，NPC/敌人按动作经济，被动特性默认均开启', () => {
    const store = useActionsPrefsStore()

    expect(store.prefsFor('party')).toEqual({
      view: 'category',
      showSubOrigins: true,
      foldZeroDice: true,
      inclusion: 'auto',
      includeCombatConsumables: true,
      includeUtilityConsumables: false,
      hideContainerItems: true,
      includePassive: true,
      spellScope: 'combat',
    })
    expect(store.prefsFor('npc').view).toBe('economy')
    expect(store.prefsFor('enemy').view).toBe('economy')
    expect(store.prefsFor('npc').includePassive).toBe(true)
    expect(store.prefsFor('enemy').includePassive).toBe(true)
  })

  it('修改某分类视图与开关不会污染另外两类，且跨 reload 持久化', () => {
    const store = useActionsPrefsStore()

    store.setView('party', 'origin')
    store.patch('party', { includeUtilityConsumables: true, foldZeroDice: false })
    store.setView('enemy', 'category')
    store.patch('enemy', { includePassive: false, spellScope: 'all' })

    expect(store.prefsFor('npc')).toEqual(defaultActionsBucket('npc'))

    store.reload()
    expect(store.prefsFor('party').view).toBe('origin')
    expect(store.prefsFor('party').includeUtilityConsumables).toBe(true)
    expect(store.prefsFor('party').foldZeroDice).toBe(false)

    expect(store.prefsFor('npc').view).toBe('economy')
    expect(store.prefsFor('npc').includePassive).toBe(true)

    expect(store.prefsFor('enemy').view).toBe('category')
    expect(store.prefsFor('enemy').includePassive).toBe(false)
    expect(store.prefsFor('enemy').spellScope).toBe('all')
  })

  it('reset 仅恢复指定分类默认值，损坏 JSON 可安全回退', () => {
    const store = useActionsPrefsStore()
    store.setView('party', 'economy')
    store.setView('npc', 'category')

    store.reset('party')
    expect(store.prefsFor('party')).toEqual(defaultActionsBucket('party'))
    expect(store.prefsFor('npc').view).toBe('category')

    localStorage.setItem('trpg-assistant:actions-prefs', '{broken json')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    store.reload()
    warn.mockRestore()
    expect(store.prefsFor('party')).toEqual(defaultActionsBucket('party'))
    expect(store.prefsFor('npc')).toEqual(defaultActionsBucket('npc'))
  })
})
