import { describe, expect, it } from 'vitest'
import { CHECK_KIND_OPTIONS, CHECK_SPECS, modeHint, signedNum } from '../../src/ui/dice/check-spec'

describe('人物检定模式登记表', () => {
  it('覆盖全部 7 种检定模式且声明一致', () => {
    expect(CHECK_KIND_OPTIONS.map((o) => o.value)).toEqual([
      'ability', 'save', 'skill', 'tool', 'initiative', 'concentration', 'death',
    ])
    expect(CHECK_SPECS.death.canQuickRoll).toBe(false)
    expect(CHECK_SPECS.death.canAlterActor).toBe(true)
    expect(CHECK_SPECS.concentration.canQuickRoll).toBe(false)
    expect(CHECK_SPECS.concentration.canAlterActor).toBe(true)
    expect(CHECK_SPECS.skill.supportsAbilityOverride).toBe(true)
    expect(CHECK_SPECS.tool.supportsAbilityOverride).toBe(true)
    expect(CHECK_SPECS.initiative.supportsDc).toBe(false)
  })

  it('数值符号与规则优劣势提示格式正确', () => {
    expect(signedNum(3)).toBe('+3')
    expect(signedNum(0)).toBe('+0')
    expect(signedNum(-2)).toBe('−2')
    expect(modeHint(1)).toContain('优势')
    expect(modeHint(-1)).toContain('劣势')
    expect(modeHint(0)).toBe('')
  })
})
