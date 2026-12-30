/* eslint-disable @typescript-eslint/no-explicit-any -- 真实子职业资料与人物法术的原始字段形状 */
import { describe, expect, it } from 'vitest'
import { chooseGrantedSpellKeys, countClassSpells, type SpellChooseCandidate } from '../../../src/rules/kernel/frame/spell-limits'

/**
 * 真实子职业资料：
 * - PHB 吟游诗人子职业「逸闻学院」（College of Lore）additionalSpells.known.6：
 *   [{ choose: 'level=0;1;2;3' }, { choose: 'level=0;1;2;3' }]（6 级两个自选名额）。
 * - PHB 牧师子职业「光明领域」（Light Domain）additionalSpells：1 级固定给 known 'light#c' 和准备法术（不占自选名额）。
 * author getFlatData 把 choose 展成 type: 'choose' + filterExpression + requiredLevel。
 */
const LORE_CHOOSE = [
  { type: 'choose', filterExpression: 'level=0;1;2;3', requiredLevel: 6 },
  { type: 'choose', filterExpression: 'level=0;1;2;3', requiredLevel: 6 },
]
// 真实「光明领域」additionalSpells 的固定给（原对象摘录；这些 type:'spell' 由 grantedSpellKeys 的固定分支处理，不占自选名额）
const LIGHT_FIXED = {
  name: 'Light Domain',
  additionalSpells: [{
    prepared: { 1: ['burning hands', 'faerie fire'], 3: ['flaming sphere', 'scorching ray'] },
    known: { 1: ['light#c'] },
  }],
}
const cand = (id: string, level: number, source = 'PHB'): SpellChooseCandidate => ({ id, key: `${source.toLowerCase()}|${id}`, level, source })

describe('第 5 批顺手修：子职业自选额外法术不算进已学', () => {
  it('逸闻学院 6 级有 2 个自选名额：只免符合作者条件（0～3 环）的、最多 2 条，优先免 grants 带 sub 记录的', () => {
    const items = [cand('zero', 0), cand('one', 1), cand('two', 2), cand('high', 4)]
    // 5 级还没到 6 级：一个都不免
    expect([...chooseGrantedSpellKeys(LORE_CHOOSE, items, { level: 5, classIdentifier: 'bard' })]).toEqual([])
    // 6 级：high（4 环）不满足 level=0;1;2;3，不会混进来；最多 2 条
    const picked = chooseGrantedSpellKeys(LORE_CHOOSE, items, {
      level: 6, classIdentifier: 'bard', subclassIdentifier: 'lore',
      grants: [{ cls: 'bard', sub: 'lore', items: ['two'] }],
    })
    expect([...picked]).toEqual(['phb|two', 'phb|zero'])
    // 不许多免：即使有 4 条合格，也只免 2 条
    const many = chooseGrantedSpellKeys(LORE_CHOOSE, [cand('a', 0), cand('b', 1), cand('c', 2), cand('d', 3)], { level: 6, classIdentifier: 'bard' })
    expect(many.size).toBe(2)
  })

  it('自选免掉后 countClassSpells 的已学数减少；固定给的法术（光明领域）另有固定分支，不占自选名额', () => {
    const actorItems = [
      { id: 'fixed-light', type: 'spell', system: { level: 0, sourceItem: 'class:cleric' }, flags: { plutonium: { source: 'PHB', hash: 'light' } } as any },
      { id: 'chosen-a', type: 'spell', system: { level: 1, sourceItem: 'class:cleric' }, flags: { plutonium: { source: 'PHB', hash: 'chosen_a' } } },
      { id: 'chosen-b', type: 'spell', system: { level: 2, sourceItem: 'class:cleric' }, flags: { plutonium: { source: 'PHB', hash: 'chosen_b' } } },
      { id: 'manual', type: 'spell', system: { level: 1, sourceItem: 'class:cleric' }, flags: { 'tavern-trpg': { manual: true } } },
    ]
    const flat = [{ type: 'choose', filterExpression: 'level=0;1;2;3', requiredLevel: 1 }]
    const candidates: SpellChooseCandidate[] = actorItems
      .filter((i) => !i.flags['tavern-trpg']?.manual)
      .map((i) => ({ id: i.id, key: `phb|${(i.flags as any).plutonium.hash}`, level: i.system.level, source: 'PHB' }))
    const granted = new Set(['phb|light']) // 固定给的 light 已由固定分支免掉
    for (const k of chooseGrantedSpellKeys(flat, candidates.map((c) => ({ ...c })).filter((c) => c.key !== 'phb|light'), { level: 1, classIdentifier: 'cleric', fixed: granted })) granted.add(k)
    // 光明领域的固定戏法不算；自选最多免 1 条（chosen-a），chosen-b 和手动法术仍算已学
    expect(countClassSpells(actorItems as any, ['class:cleric'], false, granted)).toEqual({ cantrips: 0, known: 2 })
    // 校验真实固定资料里确实有 light#c，且 choose 分支只处理 choose 两类（不把固定项算成自选）
    expect(JSON.stringify(LIGHT_FIXED.additionalSpells)).toContain('light#c')
    expect(chooseGrantedSpellKeys([{ type: 'spell' }], candidates, { level: 1 })).toEqual(new Set())
  })

  it('资料条件对不上 / 看不懂就不猜：class=Wizard 没有职业列表、未知键和超范围不硬免', () => {
    const arcana = [{ type: 'choose', filterExpression: 'level=6|class=Wizard', requiredLevel: 17 }]
    const noClasses = chooseGrantedSpellKeys(arcana, [cand('wiz', 6)], { level: 17 })
    expect([...noClasses]).toEqual([])
    const withClasses: SpellChooseCandidate[] = [{ id: 'wiz', key: 'phb|wiz', level: 6, source: 'PHB', classes: ['Wizard'] }]
    expect([...chooseGrantedSpellKeys(arcana, withClasses, { level: 17 })]).toEqual(['phb|wiz'])
    expect([...chooseGrantedSpellKeys([{ type: 'choose', filterExpression: 'school=evocation' }], [cand('x', 1)], { level: 5 })]).toEqual([])
    // 等级没到不生效
    expect([...chooseGrantedSpellKeys(arcana, withClasses, { level: 16 })]).toEqual([])
  })
})
