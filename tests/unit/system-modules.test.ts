import { describe, expect, it } from 'vitest'
import { hasSystemModule, resolveSystemModules } from '../../src/rules/system-modules'

describe('规则体系模块登记与切换', () => {
  it('dnd5e 且内核就绪时，成对启用人物与人物掷骰', () => {
    const mods = resolveSystemModules('dnd5e', true)
    expect(mods.has('people')).toBe(true)
    expect(mods.has('diceCheck')).toBe(true)
    expect(hasSystemModule('dnd5e', true, 'people')).toBe(true)
    expect(hasSystemModule('dnd5e', true, 'diceCheck')).toBe(true)
  })

  it('无战役、内核未就绪或切换到未登记体系时，同步停用人物与人物掷骰', () => {
    expect(hasSystemModule(null, false, 'people')).toBe(false)
    expect(hasSystemModule(null, false, 'diceCheck')).toBe(false)
    expect(hasSystemModule('dnd5e', false, 'people')).toBe(false)
    expect(hasSystemModule('dnd5e', false, 'diceCheck')).toBe(false)
    expect(hasSystemModule('coc7', true, 'people')).toBe(false)
    expect(hasSystemModule('coc7', true, 'diceCheck')).toBe(false)
  })
})
