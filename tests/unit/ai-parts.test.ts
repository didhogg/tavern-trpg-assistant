import { describe, expect, it } from 'vitest'
import { composeEntry, FLUFF_KEY, partMode, type PartCtx } from '../../src/ai/parts'
import { splitOf } from '../../src/ai/texts'
import { dnd5eHolderLevel } from '../../src/rules/dnd5e-ai'

/** 作者导出的样子（P11-2 ④）：正文头 + 各段（带等级）+ 描述，整条 = 正文 + 描述。 */
const pieces = [
  { name: '奥术回想', level: 1, text: '#### 等级 1: 奥术回想\n\n回想正文' },
  { name: '施法', level: 1, text: '#### 等级 1: 施法\n\n施法正文' },
  { name: '戏法公式', level: 3, text: '#### 等级 3: 戏法公式\n\n公式正文' },
]
const body = ['## 法师 Wizard', ...pieces.map((p) => p.text)].join('\n\n')
const fluff = '## 法师\n\n描述正文'
const whole = `${body}\n\n${fluff}`
const split = splitOf({ whole, body, pieces, fluff })
const ai = { partDefaults: { fluff: 'names' as const, overLevel: 'names' as const } }
const ctx = (over: Partial<PartCtx> = {}): PartCtx => ({ settings: { mode: 'auto' }, ai, holder: 2, override: undefined, ...over })

describe('资料条目按作者分块', () => {
  it('段编号 = 段名#第几个同名；没名字的段没有编号', () => {
    const s = splitOf({ whole: 'x', body: 'x', pieces: [{ name: '甲', level: null, text: 'a' }, { name: null, level: null, text: 'b' }, { name: '甲', level: null, text: 'c' }], fluff: null })
    expect(s.pieces!.map((p) => p.key)).toEqual(['甲#0', null, '甲#1'])
  })

  it('手动模式：所有块跟条目，送的就是以前那整条（一字不差）', () => {
    const c = composeEntry(whole, split, ctx({ settings: { mode: 'manual' } }))
    expect(c.text).toBe(whole)
    expect(c.parts.every((p) => p.mode === 'with')).toBe(true)
  })

  it('自动 / 半自动：描述与高于持有者等级的块只给名字，其余原文照送；没送的列在「另有」里', () => {
    const c = composeEntry(whole, split, ctx())
    expect(c.text).toBe('## 法师 Wizard\n\n#### 等级 1: 奥术回想\n\n回想正文\n\n#### 等级 1: 施法\n\n施法正文\n\n（另有：3级戏法公式、描述）')
    expect(c.parts.map((p) => [p.key, p.mode])).toEqual([['奥术回想#0', 'with'], ['施法#0', 'with'], ['戏法公式#0', 'names'], [FLUFF_KEY, 'names']])
  })

  it('没有持有者（开着的库里的）= 带等级的都算高于；手改优先于默认', () => {
    expect(partMode('施法#0', 1, ctx({ holder: null })).mode).toBe('names')
    expect(partMode('戏法公式#0', 3, ctx({ override: { parts: { '戏法公式#0': 'with' } } }))).toEqual({ mode: 'with', overridden: true })
    const c = composeEntry(whole, split, ctx({ override: { parts: { [FLUFF_KEY]: 'with', '施法#0': 'off' } } }))
    expect(c.text).toBe(`## 法师 Wizard\n\n#### 等级 1: 奥术回想\n\n回想正文\n\n${fluff}\n\n（另有：3级戏法公式）`)
  })

  it('不送 = 不出现；提到才送 = 不在条目正文里（单独成条目）', () => {
    const c = composeEntry(whole, split, ctx({ override: { parts: { '施法#0': 'mention', '奥术回想#0': 'off' } } }))
    expect(c.text).not.toContain('施法正文')
    expect(c.text).not.toContain('回想正文')
    expect(c.text).not.toContain('奥术回想')
  })

  it('作者没拆块（怪物、法术、物品……）只分出描述；没有分块信息 = 整条原样', () => {
    const s = splitOf({ whole: `数据块\n\n${fluff}`, body: '数据块', pieces: null, fluff })
    expect(composeEntry(`数据块\n\n${fluff}`, s, ctx()).text).toBe('数据块\n\n（另有：描述）')
    expect(composeEntry('整条', undefined, ctx()).text).toBe('整条')
  })
})

describe('5e 持有者等级', () => {
  const doc = { items: [
    { _id: 'c1', type: 'class', system: { levels: 2, identifier: 'wizard' } },
    { _id: 's1', type: 'subclass', system: { classIdentifier: 'wizard' } },
    { _id: 'w1', type: 'weapon', system: {} },
  ] }
  it('职业 = 它的等级；子职 = 所属职业的等级；别的东西 / 找不到 = null', () => {
    expect(dnd5eHolderLevel(doc, 'c1')).toBe(2)
    expect(dnd5eHolderLevel(doc, 's1')).toBe(2)
    expect(dnd5eHolderLevel(doc, 'w1')).toBeNull()
    expect(dnd5eHolderLevel(doc, 'nope')).toBeNull()
  })
})

describe('只挖掉不送的段，作者另接的内容原样留着', () => {
  it('各段之后另接的一段（种族的身高体重）不丢；找不到原文位置的段当跟条目', () => {
    const ps = [{ name: '年龄', level: null, text: '年龄正文' }, { name: '体型', level: null, text: '体型正文' }]
    const body = '## 人类\n\n年龄正文\n\n体型正文\n\n---\n\n身高体重表'
    const s = splitOf({ whole: body, body, pieces: [...ps, { name: '幽灵段', level: null, text: '原文里没有' }], fluff: null })
    const c = composeEntry(body, s, { settings: { mode: 'auto' }, ai: { partDefaults: { fluff: 'names', overLevel: 'names' } }, holder: null, override: { parts: { '年龄#0': 'off', '幽灵段#0': 'names' } } })
    expect(c.text).toBe('## 人类\n\n体型正文\n\n---\n\n身高体重表')
    expect(c.parts.find((p) => p.key === '幽灵段#0')!.mode).toBe('with')
  })
})
