import { describe, expect, it } from 'vitest'
import { CHECK_KIND_OPTIONS, CHECK_SPECS, CONTEST_CHECK_KINDS, GROUP_CHECK_KINDS, STANDARD_DCS, modeHint, signedNum } from '../../src/ui/dice/check-spec'

describe('人物检定模式登记表', () => {
  it('覆盖全部 7 种检定模式且声明一致', () => {
    expect(CHECK_KIND_OPTIONS.map((o) => o.value)).toEqual([
      'ability', 'save', 'skill', 'tool', 'initiative', 'concentration', 'death',
    ])
    expect(CHECK_SPECS.initiative.label).toBe('先攻')
    expect(GROUP_CHECK_KINDS).toEqual(['ability', 'save', 'skill', 'tool', 'initiative'])
    expect(CONTEST_CHECK_KINDS).toEqual(['ability', 'skill', 'tool', 'save'])
    expect(STANDARD_DCS.map((d) => d.value)).toEqual([5, 10, 15, 20, 25, 30])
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
