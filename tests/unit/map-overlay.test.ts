// P8-L0：地图修正层（合成 / 拆分 / 采用新版 / 存回）纯函数。
import { describe, expect, it } from 'vitest'
import { composeMap, deepFreeze, detachRefs, splitMap, type BaseDocs, type Doc } from '../../src/core/map/overlay'
import { docsOfMap, personRefs, reIdDocs } from '../../src/core/map/library/docs'
import { applyPushBack, applyRebase, planPushBack, planRebase } from '../../src/core/map/library/merge'

const feat = (id: string, name: string, extra: Doc = {}): Doc => ({ type: 'Feature', id, geometry: { type: 'Point', coordinates: [1, 2] }, properties: { name, ...extra } })
function base(over: { features?: Doc[]; notes?: Doc[]; sceneName?: string } = {}): BaseDocs {
  return deepFreeze({
    scene: { _id: 'S1', name: over.sceneName ?? '城', width: 1000, height: 800, folder: 'A1', levels: [{ _id: 'lv1', name: '地面', background: { src: 'trpg-asset/x.png' } }], flags: {} },
    layers: [{ id: 'L1', scene: 'S1', name: '地点', kind: 'place', space: 'px', fields: { name: 'name' }, style: {}, data: { type: 'FeatureCollection', features: over.features ?? [feat('f1', '旅店', { note: 'N1' }), feat('f2', '铁匠铺'), feat('f3', '杂货店')] } }],
    notes: over.notes ?? [{ _id: 'N1', name: '旅店笔记', folder: 'F1', pages: [{ _id: 'p1', name: '', type: 'text', flags: { 'trpg-assistant': { entries: ['老板{@link 杜尔南|trpg:person/P7}'] } } }] }],
    nfolders: [{ _id: 'F1', name: '来源 · 城', type: 'JournalEntry', folder: null }],
    sources: [],
  })
}
const V1 = base()
const lookup = (v: string) => (v === 'v1' ? V1 : undefined)
const stored0 = (): Doc => ({ refs: [{ map: 'S1', version: 'v1', name: '城' }], scenes: [], layers: [], journal: [], folders: [{ _id: 'A1', name: '世界', type: 'Scene', folder: null }], positions: [{ who: 'party', scene: 'S1', at: 'L1/f2' }], groups: [] })
const block = (s: Doc) => composeMap(s, lookup).block
const layer = (b: Doc) => (b.layers as Doc[]).find((l) => l.id === 'L1')!
const features = (b: Doc) => ((layer(b).data as Doc).features as Doc[])

describe('合成 / 拆分', () => {
  it('只有引用：合成出底本原样，拆回去还是只有引用（没有修正）', () => {
    const s = stored0()
    const b = block(s)
    expect((b.scenes as Doc[])[0]).toBe(V1.scene)
    expect(features(b).map((f) => f.id)).toEqual(['f1', 'f2', 'f3'])
    expect((b.journal as Doc[])[0]).toBe(V1.notes[0])
    expect((b.folders as Doc[]).map((f) => f._id)).toEqual(['A1', 'F1'])
    expect(splitMap(b, lookup)).toEqual(s)
  })
  it('旧存档（没有 refs）：合成和拆分都原样', () => {
    const legacy = { scenes: [{ _id: 'X', name: '旧图' }], layers: [], journal: [], folders: [], positions: [], groups: [], other: 1 }
    expect(composeMap(legacy, lookup).block).toEqual(legacy)
    expect(splitMap(legacy, lookup)).toEqual(legacy)
  })
  it('改一个要素：只记这一条差别；没改的条目还是底本那个对象', () => {
    const b = block(stored0())
    const next = { ...b, layers: [{ ...layer(b), data: { ...(layer(b).data as Doc), features: features(b).map((f) => (f.id === 'f2' ? { ...f, properties: { ...(f.properties as Doc), name: '武器铺' } } : f)) } }] }
    const s = splitMap(next, lookup)
    expect(s.patches).toEqual({ S1: { docs: { 'feature:L1/f2': { properties: { name: '武器铺' } } } } })
    const again = block(s)
    expect(features(again).map((f) => (f.properties as Doc).name)).toEqual(['旅店', '武器铺', '杂货店'])
    expect(features(again)[0]).toBe(V1.layers[0]!.data && ((V1.layers[0]!.data as Doc).features as Doc[])[0])
    // 合成结果再拆：差别一样（按对象认出没改，不重复算）
    expect(splitMap(again, lookup)).toEqual(s)
  })
  it('增、删、改名、换顺序、删笔记都能拆开再合回', () => {
    const b = block(stored0())
    const fs = features(b)
    const next: Doc = {
      ...b,
      scenes: [{ ...(b.scenes as Doc[])[0], name: '新城' }],
      layers: [{ ...layer(b), name: '地点们', data: { ...(layer(b).data as Doc), features: [fs[2], fs[0], feat('f9', '新店')] } }],
      journal: [],
    }
    const s = splitMap(next, lookup)
    expect(s.patches).toMatchObject({ S1: { scene: { name: '新城' }, removed: expect.arrayContaining(['feature:L1/f2', 'note:N1']), added: { L1: [expect.objectContaining({ id: 'f9' })] }, order: { 'f:L1': ['f3', 'f1', 'f9'] } } })
    const again = block(s)
    expect((again.scenes as Doc[])[0]!.name).toBe('新城')
    expect(layer(again).name).toBe('地点们')
    expect(features(again).map((f) => f.id)).toEqual(['f3', 'f1', 'f9'])
    expect(again.journal).toEqual([])
    expect(splitMap(again, lookup)).toEqual(s)
  })
  it('两个分支各改各的，不串', () => {
    const a = splitMap({ ...block(stored0()), scenes: [{ ...V1.scene, name: 'A 的城' }] }, lookup)
    const b = splitMap({ ...block(stored0()), scenes: [{ ...V1.scene, name: 'B 的城' }] }, lookup)
    expect(((block(a).scenes as Doc[])[0]!).name).toBe('A 的城')
    expect(((block(b).scenes as Doc[])[0]!).name).toBe('B 的城')
    expect(V1.scene.name).toBe('城')
  })
  it('底本条目深冻结：原地改会报错（改动都得是纯函数）', () => {
    expect(() => { (features(block(stored0()))[0]!.properties as Doc).name = 'x' }).toThrow()
  })
  it('缺底本：那张图不出现，修正原样留着；本分支新建的照常', () => {
    const s = { ...splitMap({ ...block(stored0()), scenes: [{ ...V1.scene, name: '改过' }] }, lookup), scenes: [{ _id: 'S2', name: '新图' }] }
    const c = composeMap(s, () => undefined)
    expect(c.missing.map((r) => r.map)).toEqual(['S1'])
    expect((c.block.scenes as Doc[]).map((x) => x._id)).toEqual(['S2'])
    expect(splitMap(c.block, () => undefined, (s as Doc).patches as Record<string, never>)).toEqual(s)
  })
  it('整张图从本分支移出：记成 gone，合成时不出现；去掉标记就回来', () => {
    const b = block(stored0())
    const s = splitMap({ ...b, scenes: [], layers: [] }, lookup)
    expect((s.patches as Doc).S1).toEqual({ gone: true })
    expect((block(s).scenes as Doc[]).length).toBe(0)
    expect(((block({ ...s, patches: {} }).scenes as Doc[])[0]!)._id).toBe('S1')
  })
})

describe('一张图的条目、换编号、人物引用', () => {
  it('笔记跟着挂它的要素 / 来源走，文件夹带上级', () => {
    const b = block(stored0())
    const loose = { _id: 'N9', name: '没挂的', folder: null }
    const d = docsOfMap({ ...b, journal: [...(b.journal as Doc[]), loose] }, 'S1')!
    expect(d.notes.map((n) => n._id)).toEqual(['N1'])
    expect(d.nfolders.map((f) => f._id)).toEqual(['F1'])
  })
  it('另存新底本：整份换新编号，挂接和文件夹跟着换', () => {
    let n = 0
    const d = reIdDocs(V1, () => `id${++n}`)
    expect(d.scene._id).not.toBe('S1')
    expect(d.layers[0]!.scene).toBe(d.scene._id)
    const note = ((d.layers[0]!.data as Doc).features as Doc[])[0]!.properties as Doc
    expect(note.note).toBe(d.notes[0]!._id)
    expect(d.notes[0]!.folder).toBe(d.nfolders[0]!._id)
  })
  it('笔记里引用了本战役人物', () => { expect(personRefs(V1.notes[0])).toEqual(['P7']) })
})

describe('采用新版', () => {
  const V2 = base({ sceneName: '大城', features: [feat('f1', '旅店（翻新）', { note: 'N1' }), feat('f3', '杂货店')] })
  it('冲突：两边都改了同一条；新版删了本分支改过 / 还在用的', () => {
    const b = block(stored0())
    const s = splitMap({ ...b, scenes: [{ ...V1.scene, name: '我的城' }], layers: [{ ...layer(b), data: { ...(layer(b).data as Doc), features: features(b).map((f) => (f.id === 'f1' ? { ...f, properties: { ...(f.properties as Doc), name: '我的旅店' } } : f)) } }] }, lookup)
    const patch = (s.patches as Doc).S1 as never
    const c = planRebase(V1, V2, patch, new Set(['feature:L1/f2']))
    expect(c.map((x) => `${x.kind}:${x.key}`).sort()).toEqual(['both:feature:L1/f1', 'both:scene', 'gone:feature:L1/f2'])
    // 默认留本分支的：名字用我的；f2 新版删了但位置还指着 → 留成本分支新加的要素
    const r = applyRebase(V1, V2, patch, {}, () => 'NEW', new Set(['feature:L1/f2']))
    expect(r.patch.docs?.['feature:L1/f1']).toEqual({ properties: { name: '我的旅店' } })
    expect(r.patch.added?.L1?.map((f) => f.id)).toEqual(['f2'])
    // 选用新版的：差别丢掉
    const t = applyRebase(V1, V2, patch, { scene: 'theirs', 'feature:L1/f1': 'theirs', 'feature:L1/f2': 'theirs' }, () => 'NEW', new Set(['feature:L1/f2']))
    expect(t.patch).toEqual({})
  })
})

describe('存回地图库', () => {
  it('只按编号对：同名不同编号算新增；底本有、本战役没有的列为 removed', () => {
    const mine = { ...V1, layers: [{ ...V1.layers[0]!, data: { type: 'FeatureCollection', features: [feat('f1', '旅店（改）', { note: 'N1' }), feat('fX', '铁匠铺')] } }] } as BaseDocs
    const plan = planPushBack(mine, V1)
    const st = Object.fromEntries(plan.items.map((i) => [i.key, i.status]))
    expect(st['feature:L1/f1']).toBe('changed')
    expect(st['feature:L1/fX']).toBe('new')
    expect(st['feature:L1/f2']).toBe('removed')
    expect(plan.items.find((i) => i.key === 'note:N1')!.persons).toEqual(['P7'])
    // 默认不同步删除；f1 选「两者都留」
    const out = applyPushBack(mine, V1, { 'feature:L1/f1': 'both' }, new Set(), () => 'COPY')
    const ids = ((out.layers[0]!.data as Doc).features as Doc[]).map((f) => f.id)
    expect(ids).toEqual(['f1', 'f2', 'f3', 'fX', 'COPY'])
  })
  it('底图种类不同 / 长宽比不同 = 不能合', () => {
    const tiles = { ...V1, scene: { ...V1.scene, levels: [{ _id: 'lv1', name: '地面', flags: { 'trpg-assistant': { tiles: { projection: 'webmercator', worldBounds: { minX: 0, maxX: 1, minY: 0, maxY: 1 } } } } }] } } as BaseDocs
    expect(planPushBack(tiles, V1).blockers.length).toBe(1)
    expect(planPushBack({ ...V1, scene: { ...V1.scene, width: 500 } } as BaseDocs, V1).blockers.length).toBe(1)
    expect(planPushBack(V1, null).blockers).toEqual([])
  })
})

describe('旧存档里「书架引用 + 补丁」转成独立图（detachRefs）', () => {
  const edited = (): Doc => { const b = block(stored0()); return splitMap({ ...b, scenes: [{ ...(b.scenes as Doc[])[0], name: '我改过的城' }] }, lookup) }
  it('底本读得到：本战役的修改带着，变成独立图——引用、补丁都去掉，之后书架删了也照常', () => {
    const r = detachRefs(edited(), lookup)
    expect(r.missing).toEqual([])
    expect(r.detached.map((x) => x.map)).toEqual(['S1'])
    expect(r.stored.refs).toBeUndefined()
    expect(r.stored.patches).toBeUndefined()
    expect(((r.stored.scenes as Doc[])[0]!).name).toBe('我改过的城')
    expect(features(r.stored).map((f) => f.id)).toEqual(['f1', 'f2', 'f3'])
    // 再用「书架里什么都没有」读回，图还在、内容一样（不再依赖书架）
    expect(composeMap(r.stored, () => undefined).block).toEqual(r.stored)
  })
  it('底本缺（版本读不到）：引用和补丁原样留着，不丢本战役的修改，交回缺的清单', () => {
    const s = edited()
    const r = detachRefs(s, () => undefined)
    expect(r.detached).toEqual([])
    expect(r.missing.map((x) => x.map)).toEqual(['S1'])
    expect(r.stored.refs).toEqual(s.refs)
    expect(r.stored.patches).toEqual(s.patches)
  })
  it('没有引用的存档原样交回；不改传进来的对象', () => {
    const legacy = { scenes: [{ _id: 'X' }], layers: [], journal: [], folders: [] }
    expect(detachRefs(legacy, lookup).stored).toBe(legacy)
    const s = edited(); const before = JSON.stringify(s)
    detachRefs(s, lookup)
    expect(JSON.stringify(s)).toBe(before)
  })
})
