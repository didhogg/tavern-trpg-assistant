// 从其他战役复制地图（P8-4 4C）：能选哪些存档、只读取出地图、检查结果、复制出来互不串改。
import { describe, expect, it } from 'vitest'
import { checkCopy, hasAnyPick, pickGroupsOf, readSourceMaps, type SourceMaps } from '../../src/core/map/library/campaign-copy'
import { withoutPersonLinks } from '../../src/core/map/library/person-links'
import { instantiateDocs } from '../../src/core/map/library/docs'
import type { SaveSlot } from '../../src/schemas/campaign'

const slot = (id: string, o: Partial<SaveSlot> & { map?: unknown } = {}): SaveSlot => ({
  id, ownerKey: 'card1', ownerLabel: '甲卡', ruleId: 'dnd5e', name: id, note: '', kind: 'manual', createdAt: 1, updatedAt: 10, summary: { partyNames: [], partyCount: 0 },
  snapshot: o.map ? { map: o.map } : {}, hash: 'h', schemaVersion: 1, ...o,
} as SaveSlot)
const hashA = 'a'.repeat(64), hashB = 'b'.repeat(64)
const mapBlock = () => ({
  scenes: [
    { _id: 'S1', name: '十镇全图', folder: 'F', sort: 0, journal: ['N1'], levels: [{ _id: 'L1', name: '一层', background: { src: `trpg-asset/${hashA}.png` }, flags: { 'trpg-assistant': { playerImage: `trpg-asset/${hashB}.png` } } }] },
    { _id: 'S2', name: '下水道', folder: 'F', sort: 100, levels: [{ _id: 'L2', name: '一层' }] },
  ],
  layers: [{ id: 'draw', scene: 'S1', name: '手画', data: { features: [{ id: 'f1', properties: { name: '门', to: ['S2'] } }] } }],
  journal: [{ _id: 'N1', name: '笔记', pages: [{ text: { content: '<p>{@link 邦妮|trpg:person/p1}</p>' } }] }], folders: [{ _id: 'F', name: '冰风谷', type: 'Scene' }], sources: [],
})

describe('从其他战役复制：能选哪些存档', () => {
  const rows = [
    slot('cur1', { name: '本战役', updatedAt: 50 }), slot('cur2', { name: '第三章后', branchedFrom: 'cur1', updatedAt: 60 }),
    slot('oth1', { name: '冰风谷远征', updatedAt: 40 }), slot('oth2', { name: '营地夜袭', branchedFrom: 'oth1', updatedAt: 45 }),
    slot('card2', { name: '深水城谜案', ownerKey: 'card2', ownerLabel: '艾琳', updatedAt: 30 }),
    slot('rule2', { name: '另一套规则', ruleId: 'coc7', updatedAt: 20 }),
    slot('gone', { name: '删了的', deletedAt: 5, updatedAt: 99 }),
    slot('auto1', { name: '自动存档 · 读档前', kind: 'auto', autoReason: '读档前', campaignId: 'oth1', updatedAt: 41 }),
  ]
  const g = pickGroupsOf(rows, { ownerKey: 'card1', ruleId: 'dnd5e', currentSaveId: 'cur2' })
  it('分四组：本战役 → 本角色卡其他战役 → 其他角色卡 → 其他规则；最近删除不出现', () => {
    expect(g.self?.saves.map((s) => s.id)).toEqual(['cur2', 'cur1'])
    expect(g.self?.saves.find((s) => s.id === 'cur2')?.current).toBe(true)
    expect(g.card.map((c) => c.id)).toEqual(['oth1'])
    expect(g.card[0]!.saves.map((s) => s.id).sort()).toEqual(['oth1', 'oth2'])
    expect(g.others.map((c) => c.id)).toEqual(['card2'])
    expect(g.rules.map((r) => r.ruleId)).toEqual(['coc7'])
    expect(JSON.stringify(g)).not.toContain('gone')
  })
  it('自动存档折在各自战役下', () => { expect(g.card[0]!.autos).toMatchObject([{ id: 'auto1', auto: '读档前' }]) })
  it('一个存档都没有才算空', () => {
    expect(hasAnyPick(g)).toBe(true)
    expect(hasAnyPick(pickGroupsOf([], { ownerKey: 'x', ruleId: 'dnd5e', currentSaveId: null }))).toBe(false)
  })
})

describe('从其他战役复制：只读取出一次保存里的地图', () => {
  it('读出每张图的全部条目；没有地图 / 已删除 / 读不出各是各的状态，不换别的存档', () => {
    const r = readSourceMaps(slot('s', { map: mapBlock() }), '冰风谷远征')
    expect(r.state).toBe('ok')
    if (r.state === 'ok') { expect(r.source.items.map((i) => i.id)).toEqual(['S1', 'S2']); expect(r.source.items[0]!.docs.layers).toHaveLength(1) }
    expect(readSourceMaps(slot('s'), 'x').state).toBe('empty')
    expect(readSourceMaps(slot('s', { map: mapBlock(), deletedAt: 3 }), 'x').state).toBe('deleted')
    expect(readSourceMaps(null, 'x').state).toBe('deleted')
  })
  it('读取不改来源存档', () => {
    const row = slot('s', { map: mapBlock() }); const before = JSON.stringify(row)
    readSourceMaps(row, 'x')
    expect(JSON.stringify(row)).toBe(before)
  })
})

describe('从其他战役复制：检查结果', () => {
  const src = (): SourceMaps => { const r = readSourceMaps(slot('s', { map: mapBlock() }), '冰风谷远征'); if (r.state !== 'ok') throw new Error('样本读不出'); return r.source }
  const env = (have: string[], rule = 'dnd5e') => ({ hasFile: (h: string) => have.includes(h), targetRuleId: rule })
  it('带走：地图 / 楼层 / 玩家版 / 笔记 / 手画内容', () => {
    const c = checkCopy(src(), ['S1', 'S2'], env([hashA, hashB]))
    expect(c).toMatchObject({ maps: 2, levels: 2, players: 1, notes: 1, edited: 1, otherRule: null })
  })
  it('只选一张：指向没选的图的链接要报，并带上没选的那张', () => {
    const c = checkCopy(src(), ['S1'], env([hashA, hashB]))
    expect(c.dangling).toEqual([{ scene: 'S1', name: '十镇全图', count: 1, missing: [{ id: 'S2', name: '下水道' }] }])
    expect(checkCopy(src(), ['S1', 'S2'], env([hashA, hashB])).dangling).toEqual([])
  })
  it('笔记提到那边的人物：只报名字，不指向任何本战役的人', () => {
    expect(checkCopy(src(), ['S1'], env([hashA, hashB])).people).toEqual({ notes: 1, names: ['邦妮'] })
    expect(checkCopy(src(), ['S2'], env([hashA, hashB])).people).toEqual({ notes: 0, names: [] })
  })
  it('图片在来源存档里就缺：按图报缺几个；不同规则写出来', () => {
    const c = checkCopy(src(), ['S1', 'S2'], env([hashA], 'coc7'))
    expect(c.missingFiles).toEqual([{ scene: 'S1', name: '十镇全图', count: 1 }])
    expect(c.otherRule).toBe('dnd5e')
  })
})

describe('从其他战役复制：人物链接', () => {
  it('笔记里指向那边人物的链接只留名字，不再带编号', () => {
    const r = readSourceMaps(slot('s', { map: mapBlock() }), 'x'); if (r.state !== 'ok') throw new Error('x')
    const out = withoutPersonLinks(r.source.items[0]!.docs)
    expect(JSON.stringify(out.notes)).toContain('邦妮')
    expect(JSON.stringify(out.notes)).not.toContain('trpg:person')
    expect(JSON.stringify(r.source.items[0]!.docs.notes)).toContain('trpg:person/p1')
  })
})

describe('从其他战役复制：手动关联', () => {
  it('说明、秘密跟着走；指着那边人物、物品的不带，免得连到这边同编号的人', () => {
    const f1 = { kind: 'feature', layer: 'draw', feature: 'f1' }, keep = [{ holder: f1, type: 'entity', to: { kind: 'entry', set: 'cn', prop: 'item', hash: 'x_dmg' }, say: '柜台下', secret: true }, { holder: f1, type: 'url', url: 'https://a.b', say: '来历' }]
    const r = readSourceMaps(slot('s', { map: { ...mapBlock(), relLinks: [...keep, { holder: f1, type: 'entity', to: { kind: 'actor', actor: 'p1' }, say: '老板' }, { holder: f1, type: 'entity', to: { kind: 'item', actor: 'p1', item: 'i' } }] } }), 'x'); if (r.state !== 'ok') throw new Error('x')
    expect(withoutPersonLinks(r.source.items[0]!.docs).links!.rels).toEqual(keep)
  })
})

describe('从其他战役复制：复制出来是独立的一份', () => {
  it('同一张图复制两次，编号各自换新，改一份不影响另一份和来源', () => {
    const r = readSourceMaps(slot('s', { map: mapBlock() }), 'x'); if (r.state !== 'ok') throw new Error('x')
    const docs = r.source.items[0]!.docs
    let n = 0
    const a = instantiateDocs(docs, () => `a${++n}`), b = instantiateDocs(docs, () => `b${++n}`)
    expect(a.scene._id).not.toBe(b.scene._id)
    expect(a.scene._id).not.toBe('S1')
    ;(a.layers[0] as { name: string }).name = '改过'
    expect((b.layers[0] as { name: string }).name).toBe('手画')
    expect((docs.layers[0] as { name: string }).name).toBe('手画')
  })
})

describe('从其他战役复制：带依赖文件的来源取得全', () => {
  it('工程（父）和它引用的数据文件（子）的记录、修改一起带走，复制后子记录仍指向新编号的父记录', () => {
    const b = mapBlock() as Record<string, unknown>
    b.sources = [
      { id: 'P1', reader: 'x', name: 'proj.qgz', entry: 'proj.qgz', files: [], uses: [{ as: 'data', scene: 'S1', level: 'L1' }], edits: { 'a|1': { properties: { name: '改' } } } },
      { id: 'C1', parent: 'P1', reader: 'x', name: 'c.json', entry: 'c.json', files: [], uses: [{ as: 'data', scene: 'S1', level: 'L1' }] },
    ]
    const r = readSourceMaps(slot('s', { map: b }), 'x'); if (r.state !== 'ok') throw new Error('x')
    const docs = r.source.items.find((i) => i.id === 'S1')!.docs
    expect(docs.sources.map((x) => x.id)).toEqual(['P1', 'C1'])
    expect(checkCopy(r.source, ['S1'], { hasFile: () => true, targetRuleId: 'dnd5e' }).data).toBe(1)
    let n = 0
    const copy = instantiateDocs(docs, () => `n${++n}`)
    const newP = String(copy.sources[0]!.id)
    expect(newP).not.toBe('P1')
    expect(copy.sources[1]!.parent).toBe(newP)
    expect(Object.keys(copy.sources[0]!.edits as object)).toEqual(['a|1'])
  })
})
