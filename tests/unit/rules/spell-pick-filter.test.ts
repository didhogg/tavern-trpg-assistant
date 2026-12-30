import { describe, expect, it } from 'vitest'
import {
  activeSpellFilterCount, applySpellFilters, clearSpellFilters, DEFAULT_SPELL_PICK_FILTERS, spellAuthorHash, spellAuthorHash as _h,
  spellFilterConditions, spellIsConcentration, spellIsRitual, spellLevelOptions, spellRemaining, spellRowAuthorKeys, spellRowMeta, spellRowSide,
  spellSchoolLabel, spellSchoolOptions, spellTimeKeys, spellTimeOptions, type SpellPickFilters,
} from '../../../src/ui/person/spell-pick-filter'

const names = {
  levelNames: { '0': '戏法', '1': '1 环', '2': '2 环', '3': '3 环' },
  schoolNames: { abj: '防护系', evo: '塑能系', con: '咒法系' },
  timeNames: { action: '动作', bonus: '附赠动作', reaction: '反应', minute: '分钟', hour: '小时' },
}
const item = (name: string, o: Record<string, unknown> = {}) => ({
  row: { ref: { set: 'cn-official', prop: 'spell', hash: o.hash ?? `%e5%a1%94%e8%8e%8e_phb` }, source: o.source ?? 'PHB', item: { name, source: o.source ?? 'PHB', ...(o.eng ? { ENG_name: o.eng } : {}), level: 1, school: 'V', time: [{ number: 1, unit: 'action' }], duration: [{ type: 'instant' }], ...o } },
  name,
})
const filters = (o: Partial<SpellPickFilters> = {}): SpellPickFilters => ({ ...DEFAULT_SPELL_PICK_FILTERS, ...o })

describe('法术筛选纯函数（真条目形状）', () => {
  const burning = item('燃烧之手', { level: 1, school: 'V', eng: 'Burning Hands', hash: '%e7%87%83%e7%83%a7%e4%b9%8b%e6%89%8b_phb' })
  const shield = item('护盾术', { level: 1, school: 'A', eng: 'Shield', time: [{ number: 1, unit: 'reaction', condition: '当你被攻击命中时' }], hash: '%e6%8a%a4%e7%9b%be%e6%9c%af_phb' })
  const fireball = item('火球术', { level: 3, school: 'V', eng: 'Fireball', time: [{ number: 1, unit: 'action' }], hash: '%e7%81%ab%e7%90%83%e6%9c%af_phb' })
  const tasha = item('塔莎狂笑术', { level: 1, school: 'E', eng: "Tasha's Hideous Laughter", duration: [{ type: 'timed', duration: { type: 'minute', amount: 1 }, concentration: true }], time: [{ number: 1, unit: 'action' }], meta: { ritual: true }, hash: '%e5%a1%94%e8%8e%8e%e7%8b%82%e7%ac%91%e6%9c%af_phb' })
  const ritual = item('警报术', { level: 1, school: 'A', eng: 'Alarm', time: [{ number: 10, unit: 'minute' }], meta: { ritual: true }, hash: '%e8%ad%a6%e6%8a%a5%e6%9c%af_phb' })
  const all = [burning, shield, fireball, tasha, ritual]

  it('学派的 5etools 字母能换成官方名字表的键，中文名取译名入口', () => {
    expect(spellSchoolLabel({ school: 'V' }, names)).toBe('塑能系')
    expect(spellSchoolLabel({ school: 'A' }, names)).toBe('防护系')
    expect(spellSchoolLabel({ school: 'Q' }, names)).toBe('Q')
    expect(spellSchoolOptions(all, names).map((o) => o.value).sort()).toEqual(['abj', 'enc', 'evo'])
  })

  it('环阶、学派、施法时间选项从现有行算；已学不含戏法、戏法固定只有 0 环', () => {
    const cantrip = item('火焰箭', { level: 0, hash: '%e7%81%ab%e7%84%b0%e7%ae%ad_phb' })
    const rows = [...all, cantrip]
    expect(spellLevelOptions(rows, names).map((o) => o.value)).toEqual(['0', '1', '3'])
    expect(spellLevelOptions(rows, names, 'cantrips')).toEqual([{ value: '0', label: '戏法' }])
    expect(spellLevelOptions(rows, names, 'known').map((o) => o.value)).toEqual(['1', '3'])
    expect(spellTimeKeys(burning.row.item)).toEqual(['1:action'])
    expect(spellTimeKeys(shield.row.item)).toEqual(['1:reaction'])
    expect(spellTimeOptions(rows, names).map((o) => o.label)).toEqual(expect.arrayContaining(['1 动作', '1 反应', '10 分钟']))
    // 条件文字不进选项
    expect(spellTimeOptions(rows, names)).toHaveLength(3)
  })

  it('环阶 / 学派 / 施法时间 / 专注 / 仪式筛选，保持原次序', () => {
    expect(applySpellFilters(all, filters({ level: '1' }))).toEqual([burning, shield, tasha, ritual])
    expect(applySpellFilters(all, filters({ school: 'evo' }))).toEqual([burning, fireball])
    expect(applySpellFilters(all, filters({ time: '1:reaction' }))).toEqual([shield])
    expect(applySpellFilters(all, filters({ concentration: 'include' }))).toEqual([tasha])
    expect(applySpellFilters(all, filters({ concentration: 'exclude' }))).toEqual([burning, shield, fireball, ritual])
    expect(applySpellFilters(all, filters({ ritual: 'include' }))).toEqual([tasha, ritual])
    expect(applySpellFilters(all, filters({ ritual: 'exclude' }))).toEqual([burning, shield, fireball])
    expect(applySpellFilters(all, filters(), { mode: 'known' })).toEqual(all)
    expect(applySpellFilters([...all, item('火焰箭', { level: 0 })], filters(), { mode: 'known' })).toEqual(all)
    expect(applySpellFilters(all, filters(), { mode: 'cantrips' })).toEqual([])
  })

  it('专注看 duration[].concentration，仪式看 meta.ritual', () => {
    expect(spellIsConcentration({ duration: [{ type: 'timed', concentration: true }] })).toBe(true)
    expect(spellIsConcentration({ duration: [{ type: 'instant' }] })).toBe(false)
    expect(spellIsRitual({ meta: { ritual: true } })).toBe(true)
    expect(spellIsRitual({})).toBe(false)
  })

  it('库里行的编号：中文库用 ENG_name 按作者同一公式算出英文编号，ref.hash 也保留；自制无英文名时用 ref.hash', () => {
    expect(burning.row.ref.hash).toBe('%e7%87%83%e7%83%a7%e4%b9%8b%e6%89%8b_phb')
    expect(spellAuthorHash('Burning Hands', 'PHB')).toBe('phb|burning%20hands_phb')
    expect(spellRowAuthorKeys(burning)).toEqual(expect.arrayContaining(['phb|burning%20hands_phb', 'phb|%e7%87%83%e7%83%a7%e4%b9%8b%e6%89%8b_phb']))
    const brew = item('测试术', { eng: undefined, source: 'TEST', hash: '%e6%b5%8b%e8%af%95%e6%9c%af_test' })
    expect(spellRowAuthorKeys(brew)).toContain('test|%e6%b5%8b%e8%af%95%e6%9c%af_test')
    expect(_h('Tasha\'s Hideous Laughter', 'PHB')).toBe("phb|tasha's%20hideous%20laughter_phb")
  })

  it('只看可学按作者编号对上，中文库也能对上；去掉勾不拦', () => {
    const keys = new Set(['phb|burning%20hands_phb', 'phb|fireball_phb'])
    expect(applySpellFilters(all, filters(), { allowedKeys: keys, learnActive: true })).toEqual([burning, fireball])
    expect(applySpellFilters(all, { ...filters(), learnOnly: false }, { allowedKeys: keys, learnActive: false })).toEqual(all)
    // 中文库行 + 中文 hash 或 ENG_name 任意一种对上都行
    const keysZh = new Set(['phb|%e7%81%ab%e7%90%83%e6%9c%af_phb'])
    expect(applySpellFilters(all, filters(), { allowedKeys: keysZh, learnActive: true })).toEqual([fireball])
  })

  it('行小字写环阶和学派；清空筛选清掉条件但不动只看可学 / 归属；空列表写出条件', () => {
    expect(spellRowMeta(burning.row.item, names)).toBe('1 环 塑能系')
    expect(spellRowSide(fireball, names)).toBe('3 环 塑能系')
    const f = { ...filters({ level: '1', school: 'abj', time: '10:minute', concentration: 'include', ritual: 'exclude' }), ownerId: 'cls' }
    expect(activeSpellFilterCount(f)).toBe(5)
    expect(spellFilterConditions(f, names)).toEqual(['环阶「1 环」', '学派「防护系」', '施法时间「10 分钟」', '只看专注', '排除仪式'])
    const clear = clearSpellFilters(f, 'known')
    expect(clear).toMatchObject({ level: '', school: '', time: '', concentration: 'any', ritual: 'any', learnOnly: true, ownerId: 'cls' })
    expect(clearSpellFilters({ ...f, level: '0' }, 'cantrips').level).toBe('0')
  })

  it('还能学 N 个：没满按差算，学满 0，超了也写 0', () => {
    expect(spellRemaining(2, 3)).toBe(1)
    expect(spellRemaining(3, 3)).toBe(0)
    expect(spellRemaining(4, 3)).toBe(0)
  })
})
