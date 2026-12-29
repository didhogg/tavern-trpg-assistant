import { describe, expect, it } from 'vitest'
import { activityColumns, activityIcon, activitySubline, activityVerb, hitText, saveAbilityText, type ActivityRowData } from '../../src/ui/person/activity-row'

const act = (o: Partial<ActivityRowData> = {}): ActivityRowData => ({ id: 'a1', name: '动作', type: 'utility', labels: {}, ...o })

describe('动作行（§7.5）：图标、栏、文字', () => {
  it('图标：cast 和法术的动作 magic-wand，其余按类型，兜底 sparkle', () => {
    expect(activityIcon('attack', 'weapon')).toBe('sword')
    expect(activityIcon('cast', 'weapon')).toBe('magic-wand')
    expect(activityIcon('save', 'spell')).toBe('magic-wand')
    expect(activityIcon('save', 'weapon')).toBe('shield')
    expect(activityIcon('heal', 'feat')).toBe('first-aid')
    expect(activityIcon('damage', 'weapon')).toBe('fire')
    expect(activityIcon('check', 'feat')).toBe('dice-five')
    expect(activityIcon('summon', 'feat')).toBe('users')
    expect(activityIcon('utility', 'weapon')).toBe('sparkle')
  })
  it('没有命中 / 豁免时少那一栏，没有伤害时少那一栏', () => {
    expect(activityColumns([act(), act({ id: 'a2' })])).toEqual({ hitSave: false, damage: false })
    expect(activityColumns([act({ labels: { toHit: '+4' } })])).toEqual({ hitSave: true, damage: false })
    expect(activityColumns([act({ save: { ability: ['dex'], dc: 15 } })])).toEqual({ hitSave: true, damage: false })
    expect(activityColumns([act({ labels: { damages: [{ label: '8d6 火焰' }] } })])).toEqual({ hitSave: false, damage: true })
    expect(activityColumns([act({ labels: { toHit: '+4', damages: [{ label: '1d6+1 钝击' }] } })])).toEqual({ hitSave: true, damage: true })
  })
  it('名字下小字：时间 · 距离 · 范围，空的不写', () => {
    expect(activitySubline({ activation: '动作', range: '150 尺', target: '20 尺球状' })).toBe('动作 · 150 尺 · 20 尺球状')
    expect(activitySubline({ activation: '附赠动作', target: '自身' })).toBe('附赠动作 · 自身')
    expect(activitySubline({})).toBe('')
  })
  it('命中写 +4；豁免写 敏捷 15；cast 和法术写 [施]，其他写 [用]', () => {
    expect(hitText('4')).toBe('+4')
    expect(hitText('+4')).toBe('+4')
    expect(hitText('-1')).toBe('-1')
    const names: Record<string, string> = { dex: '敏捷', wis: '感知' }
    expect(saveAbilityText({ ability: ['dex'], dc: 15 }, (k) => names[k] ?? k)).toBe('敏捷')
    expect(saveAbilityText({ ability: ['dex', 'wis'], dc: 13 }, (k) => names[k] ?? k)).toBe('敏捷/感知')
    expect(saveAbilityText(null, (k) => names[k] ?? k)).toBe('')
    expect(activityVerb({ type: 'cast' }, 'weapon')).toBe('施')
    expect(activityVerb({ type: 'save' }, 'spell')).toBe('施')
    expect(activityVerb({ type: 'attack' }, 'weapon')).toBe('用')
    expect(activityVerb({ type: 'save' }, 'feat')).toBe('用')
  })
})
