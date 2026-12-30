// 自动认字、药丸小窗（稿 §5.4.3，开发指令 §1.4 那张表）。
import { describe, expect, it } from 'vitest'
import { findPills } from '../../src/core/map/note-autopill'
import { checkGroups, checkOf, pillNames, readPill, rollOf, writePill, type PillModel } from '../../src/core/map/note-pill-edit'
import { pillText } from '../../src/core/map/note-pill'
import { entriesToDoc } from '../../src/core/map/note-doc'
import { systemNotes } from '../../src/rules/system-modules'

const spec = systemNotes('dnd5e')!
/** 一段字认完以后写成的样子。 */
const to = (s: string, sp = spec as typeof spec | null): string => { let out = '', at = 0; for (const f of findPills(s, sp)) { out += s.slice(at, f.from) + f.raw; at = f.to } return out + s.slice(at) }
/** 屏幕上看到的字（空格不计）。 */
const seen = (raw: string): string => (entriesToDoc([raw]).content[0]!.content ?? []).map((n) => (n.type === 'pill' ? pillText(String(n.attrs!.raw), null, pillNames(spec)) : n.text ?? '')).join('').replace(/\s/g, '')

describe('开发指令 §1.4 的表：打什么 → 存成什么', () => {
  const table: Array<[string, string]> = [
    ['2d6+3', '{@dice 2d6+3}'], ['d20', '{@dice d20}'], ['2d6+3 火焰伤害', '{@damage 2d6+3|2d6+3 火焰伤害|fire}'], ['命中 +5', '{@hit 5|命中 +5}'], ['先攻 +2', '{@initiative 2|先攻 +2}'], ['DC 15', '{@dc 15}'],
    ['DC 15 察觉', '{@dc 15} {@skill Perception||察觉}'], ['DC 13 敏捷豁免', '{@dc 13} {@actSave dex}'], ['DC 15 力量检定', '{@dc 15|15 力量检定|ability:str}'], ['DC 15 盗贼工具检定', '{@dc 15|15 盗贼工具检定|tool:thief}'], ['25% 几率', '{@chance 25|25% 几率}'], ['5–6 恢复', '{@recharge 5}'], ['6 恢复', '{@recharge 6}'],
  ]
  it.each(table)('%s', (typed, stored) => { expect(to(typed)).toBe(stored); expect(seen(stored)).toBe(typed.replace(/\s/g, '')) })
  it('充能文字：旧写法“充能 5-6”也认，显示新写法“5–6 恢复 / 6 恢复”；恢复骰登记名也换了', () => {
    expect(to('充能 5-6')).toBe('{@recharge 5}')
    expect(seen(to('充能 5-6'))).toBe('5–6恢复')
    expect(to('充能 6')).toBe('{@recharge 6}')
    expect(seen(to('充能 6'))).toBe('6恢复')
    expect(seen(to('5–6 恢复'))).toBe('5–6恢复')
    expect(seen(to('6 恢复'))).toBe('6恢复')
    expect(spec.pills.find((p) => p.id === 'recharge')).toMatchObject({ label: '恢复骰', sample: '5–6 恢复' })
    expect(to('充能 3 次')).toBe('充能 3 次')
  })
  it('书上的长写法：只把数和技能变成药丸，前后的字留着', () => {
    expect(to('通过DC 15 的感知（察觉）检定才能发现')).toBe('通过{@dc 15} 的感知（{@skill Perception||察觉}）检定才能发现')
    expect(to('进行一次 DC 13 的敏捷豁免检定')).toBe('进行一次 {@dc 13} 的{@actSave dex}检定')
  })
  it('一句话里好几处；挨着字也认；紧挨着写也认', () => {
    expect(to('火油罐炸开2d6火焰伤害，DC15察觉能发现引线。')).toBe('火油罐炸开{@damage 2d6|2d6火焰伤害|fire}，{@dc 15} {@skill Perception||察觉}能发现引线。')
    expect(to('受到 1d8 + 2 点挥砍伤害或 3d6 伤害')).toBe('受到 {@damage 1d8 + 2|1d8 + 2 点挥砍伤害|slashing}或 {@damage 3d6|3d6 伤害}')
  })
  it('不该变的不变：百分数、单个技能、编号、英文词、超出范围', () => {
    for (const s of ['打了 25% 的折', '察觉和敏捷', '房间 A2d6x', 'HP 12/18', 'add20ed', '101% 几率', '充能 3 次', '难度 15', '命中 5', '力量检定', '盗贼工具检定']) expect(to(s)).toBe(s)
  })
  it('没登记规则体系的战役：只认骰式和几率', () => { expect(to('2d6 火焰伤害，DC 15 察觉，25% 几率', null)).toBe('{@dice 2d6} 火焰伤害，DC 15 察觉，{@chance 25|25% 几率}') })
  it('每个技能、每种属性、每种伤害类型都认得，显示的还是那几个字', () => {
    for (const s of spec.skills) expect(seen(to(`DC 12 ${s.label}`))).toBe(`DC12${s.label}`)
    for (const a of spec.abilities) expect(to(`DC 12 ${a.label}豁免`)).toBe(`{@dc 12} {@actSave ${a.tag}}`)
    for (const a of [...spec.abilities.map((x) => ({ ...x, g: 'ability' })), ...spec.tools.map((x) => ({ ...x, g: 'tool' }))]) { const s = to(`DC 12 ${a.label}检定`); expect(s).toBe(`{@dc 12|12 ${a.label}检定|${a.g}:${a.tag}}`); expect(seen(s)).toBe(`DC12${a.label}检定`) }
    expect(to('DC 15 力量（运动）检定')).toBe('{@dc 15} 力量（{@skill Athletics||运动}）检定'); expect(to('DC 15 力量豁免检定')).toBe('{@dc 15} {@actSave str}检定')
    for (const d of spec.damageTypes) expect(to(`1d4 ${d.label}伤害`)).toContain(`|${d.tag}}`)
  })
})

describe('小窗', () => {
  const ok = (f: string): string | null => (/^\d*d\d+/.test(f) ? null : '这不像骰式')
  const again = (m: PillModel): PillModel | null => { const r = writePill(m, spec, ok); return 'raw' in r ? readPill(r.raw, r.text) : null }
  it('每一种：读出来几格，不改再写回去还是原来那句', () => {
    for (const raw of ['{@dice 2d6+3}', '{@damage 2d6+3|2d6+3 火焰伤害|fire}', '{@dc 15} {@skill Perception||察觉}', '{@dc 13} {@actSave dex}', '{@dc 15}', '{@dc 15|15 力量检定|ability:str}', '{@dc 15|15 盗贼工具检定|tool:thief}', '{@hit 5|命中 +5}', '{@initiative -1|先攻 -1}', '{@recharge 5}', '{@chance 25|25% 几率}', '{@chance 25|25% 几率||找到暗门|什么也没有}', '{@link 老管家|trpg:person/p1}', '{@area 旧塔|L1/a}']) {
      const m = readPill(raw)!, out = writePill(m, spec, ok); expect('raw' in out && out.raw).toBe(raw)
    }
  })
  it('改了哪格，显示的字跟着变', () => {
    expect(writePill({ ...(readPill('{@damage 2d6|2d6 火焰伤害|fire}') as Extract<PillModel, { kind: 'dice' }>), formula: '3d6' }, spec, ok)).toEqual({ raw: '{@damage 3d6|3d6 火焰伤害|fire}', text: null })
    expect(writePill({ kind: 'check', dc: 20, what: 'save:wis', label: '' }, spec, ok)).toEqual({ raw: '{@dc 20} {@actSave wis}', text: null })
  })
  it('填错了说哪里不对，不写', () => {
    for (const m of [{ kind: 'dice', formula: '你好', damage: null, label: '' }, { kind: 'dice', formula: '', damage: null, label: '' }, { kind: 'check', dc: null, what: null, label: '' }, { kind: 'chance', value: 0, yes: '', no: '', label: '' }, { kind: 'link', text: ' ', to: 'x' }] as PillModel[]) expect(writePill(m, spec, ok)).toHaveProperty('why')
  })
  it('显示的字里有记号用的符号：原文换全角，真正的字另记', () => {
    const r = writePill({ kind: 'link', text: '灰|桥', to: 'trpg:person/p' }, spec, ok); expect(r).toEqual({ raw: '{@link 灰｜桥|trpg:person/p}', text: '灰|桥' }); expect(again({ kind: 'link', text: '灰|桥', to: 'trpg:person/p' })).toEqual({ kind: 'link', text: '灰|桥', to: 'trpg:person/p' })
  })
  it('掷什么：命中、先攻是 d20 加这个数；几率、充能带成没成', () => {
    expect(rollOf(readPill('{@hit 5|命中 +5}')!)).toEqual({ formula: '1d20+5' }); expect(rollOf(readPill('{@initiative -1}')!)).toEqual({ formula: '1d20-1' })
    expect(rollOf(readPill('{@chance 25|25% 几率||找到|没有}')!)).toEqual({ formula: '1d100', success: { atLeast: 76, successText: '找到', failureText: '没有' } })
    expect(rollOf(readPill('{@recharge 5}')!)).toMatchObject({ formula: '1d6', success: { atLeast: 5 } }); expect(rollOf(readPill('{@dc 15}')!)).toBeNull()
  })
  it('查什么：四组都照登记列；开检定页交的是骰盘要的编号和难度', () => {
    expect(checkGroups(spec).map((g) => [g.id, g.options.length])).toEqual([['skill', spec.skills.length], ['ability', spec.abilities.length], ['save', spec.abilities.length], ['tool', spec.tools.length]]); expect(checkGroups(null)).toEqual([])
    const bare = (r: ReturnType<typeof checkOf>) => { if (!r) return r; const { label: _l, ...rest } = r; return rest }, of = (raw: string) => bare(checkOf(readPill(raw)!, spec))
    expect(of('{@dc 15} {@skill Perception||察觉}')).toEqual({ kind: 'skill', key: 'prc', dc: 15 }); expect(of('{@dc 13} {@actSave dex}')).toEqual({ kind: 'save', key: 'dex', dc: 13 }); expect(of('{@skill perception}')).toEqual({ kind: 'skill', key: 'prc' })
    expect(of('{@dc 15|15 力量检定|ability:str}')).toEqual({ kind: 'ability', key: 'str', dc: 15 }); expect(of('{@dc 15|15 盗贼工具检定|tool:thief}')).toEqual({ kind: 'tool', key: 'thief', dc: 15 }); expect(of('{@dc 15}')).toBeNull(); expect(checkOf(readPill('{@skill Perception}')!, null)).toBeNull()
    for (const g of checkGroups(spec)) for (const o of g.options) { const out = writePill({ kind: 'check', dc: 11, what: o.what, label: '' }, spec, ok); expect('raw' in out && checkOf(readPill(out.raw)!, spec)).toEqual({ kind: g.id, key: o.check, label: o.label, dc: 11 }) }
    expect(writePill({ kind: 'check', dc: null, what: 'tool:thief', label: '' }, spec, ok)).toHaveProperty('why')
  })
})
