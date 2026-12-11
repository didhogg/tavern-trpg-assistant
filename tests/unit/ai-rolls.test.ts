import { describe, expect, it } from 'vitest'
import { actorOutlet, HEAD_IDS, layout, LIBRARY_OUTLET, outletOf } from '../../src/ai/layout'
import { applyMarks, collectMarks, diceMark, hasTables, stripMarks, TABLE_END, tableOpen, unb64, type RollResults } from '../../src/ai/roll-marks'
import { rollMarks } from '../../src/ai/rolls'
import { makeTree, type AiNode } from '../../src/ai/tree'

const dice = { type: 'dice', toRoll: '2d6+3', rollable: true }
const table = { type: 'table', caption: '个性特点', colLabels: ['d8', '特点'], rows: [['1', '甲'], ['2', '乙']] }
const text = `造成 2d6+3${diceMark('cn', dice)} 点伤害。\n${tableOpen('cn', table)}\n| d8 | 特点 |\n| 1 | 甲 |\n${TABLE_END}\n后文`

describe('给 AI 的骰子 / 骰表记号（P7-12 ④）', () => {
  it('记号按内容编码：同一颗骰子出现几次就掷几次，同一张表只掷一次', () => {
    const w = collectMarks([text, text])
    expect(w.dice.get('cn')).toHaveLength(2)
    expect(w.tables.get('cn')).toHaveLength(1)
    expect(unb64(w.dice.get('cn')![0])).toEqual(dice)
    expect(hasTables(text)).toBe(true)
  })

  it('骰式后跟本次骰出；骰表三种显示；掷不了的表整张送', () => {
    const w = collectMarks([text])
    const got = (): RollResults => ({ dice: new Map([[w.dice.get('cn')![0], ['11']]]), tables: new Map([[w.tables.get('cn')![0], '【随机表·个性特点】本次骰出 2：乙']]) })
    expect(applyMarks(text, got(), { dice: true, table: 'result' })).toBe('造成 2d6+3（本次骰出 11） 点伤害。\n【随机表·个性特点】本次骰出 2：乙\n后文')
    expect(applyMarks(text, got(), { dice: true, table: 'full' })).toContain('| 1 | 甲 |')
    const both = applyMarks(text, got(), { dice: false, table: 'both' })
    expect(both).toContain('| 1 | 甲 |\n【随机表·个性特点】本次骰出 2：乙')
    expect(both).not.toContain('本次骰出 11')
    // 表没掷成（例如要用户填数）：哪怕设了只给结果，也整张送，不丢内容
    const noTable: RollResults = { dice: got().dice, tables: new Map() }
    expect(applyMarks(text, noTable, { dice: true, table: 'result' })).toContain('| 1 | 甲 |')
    expect(stripMarks(text)).not.toMatch(/[]/)
  })

  it('发送前掷：按小窗分批、骰表结果写成「本次骰出」一行', async () => {
    const calls: Array<[string, string[], string[]]> = []
    const got = await rollMarks([text, text], async (set, d, t) => {
      calls.push([set, d, t])
      return {
        dice: d.map((_k, i) => ({ total: 31 + i, outcome: '失败' })),
        tables: Object.fromEntries(t.map((k) => [k, { status: 'complete' as const, mode: 1, nameGenerator: false, rolls: [{ label: null, formula: '1d8', total: 2, used: [], detail: null, rowIndex: 1, cells: ['乙'] }], inline: [] }])),
      }
    })
    expect(calls).toHaveLength(1)
    expect([...got.dice.values()]).toEqual([['31，失败', '32，失败']])
    // 两处同样的骰式各自一个结果
    const two = applyMarks(`${text}\n${text}`, got, { dice: true, table: 'full' })
    expect(two).toContain('（本次骰出 31，失败）')
    expect(two).toContain('（本次骰出 32，失败）')
    expect([...got.tables.values()]).toEqual(['【随机表·个性特点】本次骰出 2：乙'])
  })
})

describe('送给 AI 的排版（P7-12，驾驶员 12-12）', () => {
  const nodes: AiNode[] = [
    { id: 'people', label: '人物', kind: 'group', parent: null },
    { id: 'people/party', label: '队伍', kind: 'group', parent: 'people' },
    { id: 'roster/party', label: '队伍名单', kind: 'block', parent: 'people/party', nameList: true },
    { id: 'actor/a', label: '爱丽丝', kind: 'item', parent: 'people/party' },
    { id: 'actor/a/core', label: '核心', kind: 'block', parent: 'actor/a' },
    { id: 'actor/a/spells', label: '法术', kind: 'block', parent: 'actor/a' },
    { id: 'actor/b', label: '盖尔', kind: 'item', parent: 'people/party' },
    { id: 'actor/b/core', label: '核心', kind: 'block', parent: 'actor/b' },
    { id: 'people/npc', label: 'NPC', kind: 'group', parent: 'people' },
    { id: 'people/enemy', label: '敌人', kind: 'group', parent: 'people' },
    { id: 'roster/enemy', label: '敌人名单', kind: 'block', parent: 'people/enemy', nameList: true },
    { id: 'entry', label: '资料', kind: 'group', parent: null },
    { id: 'ref:x|spell|fireball', label: '火球术', kind: 'block', parent: 'entry' },
    { id: 'book/b:adventure:x/0/_intro', label: '序', kind: 'block', parent: 'book/b:adventure:x/0' },
  ]
  const tree = makeTree(nodes)
  const pick = (ids: string[]): AiNode[] => ids.map((id) => tree.byId.get(id)!)

  it('开头说明 → 持久数据（名单排头、一人一组、他的提到才送落在他那格）→ 敌人 → 触发资料（资料、书）', () => {
    const plan = { constant: pick(['ref:x|spell|fireball', 'actor/b/core', 'roster/enemy', 'actor/a/core', 'roster/party', 'book/b:adventure:x/0/_intro']), mention: pick(['actor/a/spells']), names: new Map() }
    const constants = new Map(plan.constant.map((b) => [b.id, `【${b.label}】`]))
    const outlets = new Set([outletOf('actor/a/spells'), outletOf('ref:x|spell|fireball#施法')])
    const slots = layout({ tree, plan, constants, names: [], outlets, withDice: true })
    expect(slots.map((s) => s.id)).toEqual([
      HEAD_IDS.intro, HEAD_IDS.persist,
      'roster/party', 'actor/a/core', `outlet/${actorOutlet('a')}`, 'actor/b/core',
      'roster/enemy',
      HEAD_IDS.trigger, 'ref:x|spell|fireball', `outlet/${LIBRARY_OUTLET}`, 'book/b:adventure:x/0/_intro',
    ])
    expect((slots[0] as { text: string }).text).toContain('不代表任何人物已有的特征')
  })

  it('什么都不送就什么都不排；关掉骰出结果时说明里不提骰点', () => {
    expect(layout({ tree, plan: { constant: [], mention: [], names: new Map() }, constants: new Map(), names: [], outlets: new Set(), withDice: true })).toEqual([])
    const plan = { constant: pick(['ref:x|spell|fireball']), mention: [], names: new Map() }
    const slots = layout({ tree, plan, constants: new Map([['ref:x|spell|fireball', '【火球术】']]), names: [], outlets: new Set(), withDice: false })
    expect((slots[0] as { text: string }).text).not.toContain('本次骰出')
    expect(slots.map((s) => s.id)).toEqual([HEAD_IDS.intro, HEAD_IDS.trigger, 'ref:x|spell|fireball'])
  })
})
