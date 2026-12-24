// P8-4 4A：手动顺序（官方 Scene.sort / Folder.sort）——同级重排、上移下移、指定位置、跨集移到末尾、地图集顺序。预期按设计 A0–A4 手写。
import { describe, expect, it } from 'vitest'
import { moveSceneToAtlas } from '../../src/core/map/atlas'
import { readMap, type FolderData, type SceneData } from '../../src/core/map/data'
import { atlasOrderWith, atlasPositionChoices, atlasStepOrder, placeScene, placeSceneAcross, positionChoices, siblingsUnder, stepSlot } from '../../src/core/map/order'
import { buildTree } from '../../src/core/map/tree'

const sc = (id: string, name: string, parent?: string, sort = 0, folder = 'F'): Record<string, unknown> => ({ _id: id, name, folder, sort, flags: parent ? { 'trpg-assistant': { parent } } : {} })
// 北地全图 ─ 深水城 / 博德之门 / 卡林港；另有顶层 旧仓库。名字拼音序：北地全图 博德之门 旧仓库 卡林港 深水城
const raw = (over: Record<string, unknown>[] = []) => ({
  folders: [{ _id: 'F', name: '集', type: 'Scene', folder: null, sort: 100 }, { _id: 'G', name: '另一集', type: 'Scene', folder: null, sort: 200 }],
  scenes: over.length ? over : [sc('N', '北地全图'), sc('W', '深水城', 'N'), sc('B', '博德之门', 'N'), sc('K', '卡林港', 'N'), sc('O', '旧仓库'), sc('Z', '另集图', undefined, 0, 'G')],
  layers: [], journal: [], positions: [], groups: [],
})
const scenes = (m: unknown) => readMap(m).view.scenes
const inF = (m: unknown) => scenes(m).filter((s) => s.folder === 'F')
const names = (list: readonly SceneData[], parent: string | null) => siblingsUnder(list, parent).map((s) => s.name)

describe('同级顺序（手动）', () => {
  it('sort 全相同 = 先按名字排好当起点，不打乱', () => {
    expect(names(inF(raw()), 'N')).toEqual(['博德之门', '卡林港', '深水城'])
    expect(buildTree(inF(raw()), 'manual')[0]!.children.map((c) => c.scene.name)).toEqual(['博德之门', '卡林港', '深水城'])
  })
  it('按名称看只看名字，哪怕 sort 乱序；手动看 sort', () => {
    const m = raw([sc('N', '北地全图'), sc('W', '深水城', 'N', 100), sc('B', '博德之门', 'N', 300), sc('K', '卡林港', 'N', 200)])
    expect(buildTree(inF(m), 'name')[0]!.children.map((c) => c.scene.name)).toEqual(['博德之门', '卡林港', '深水城'])
    expect(buildTree(inF(m), 'manual')[0]!.children.map((c) => c.scene.name)).toEqual(['深水城', '卡林港', '博德之门'])
  })
  it('放到某一级的某张之前：整级重写 sort 为 100、200…，只改变了的图交回', () => {
    const r = placeScene(raw(), 'W', { parent: 'N', before: 'B' })
    expect(names(inF(r.map), 'N')).toEqual(['深水城', '博德之门', '卡林港'])
    const sorts = Object.fromEntries(inF(r.map).map((s) => [s._id, s.sort]))
    expect(sorts).toMatchObject({ W: 100, B: 200, K: 300 })
    expect(r.changed.sort()).toEqual(['B', 'K', 'W'])
  })
  it('放到末尾；位置和上级都没变 = 什么都不改', () => {
    const r = placeScene(raw(), 'B', { parent: 'N', before: null })
    expect(names(inF(r.map), 'N')).toEqual(['卡林港', '深水城', '博德之门'])
    const same = placeScene(raw(), 'B', { parent: 'N', before: 'K' })
    expect(same.changed).toEqual([])
  })
  it('同级重排可以跨上级：同时改上级与顺序（拖到别家的某张之前）', () => {
    const r = placeScene(raw(), 'W', { parent: null, before: 'O' })
    const w = inF(r.map).find((s) => s._id === 'W')!
    expect((w.flags as Record<string, { parent?: string }>)['trpg-assistant']?.parent).toBeUndefined()
    expect(names(inF(r.map), null)).toEqual(['北地全图', '深水城', '旧仓库'].sort((a, b) => 0 * a.length + 0 * b.length))
    expect(names(inF(r.map), 'N')).toEqual(['博德之门', '卡林港'])
  })
  it('拦：挂到自己的子地图下、目标位置已不在这一级、放在自己之前、上级在别的集', () => {
    expect(() => placeScene(raw(), 'N', { parent: 'W', before: null })).toThrow(/子地图/)
    expect(() => placeScene(raw(), 'W', { parent: 'N', before: 'O' })).toThrow(/已经不在这一级/)
    expect(() => placeScene(raw(), 'W', { parent: 'N', before: 'W' })).toThrow(/自己之前/)
    expect(() => placeScene(raw(), 'W', { parent: 'Z', before: null })).toThrow(/同一个地图集/)
  })
  it('上移 / 下移 / 最前 / 最后：到头或只有一个 = null（灰显）', () => {
    const l = inF(raw())
    expect(stepSlot(l, 'B', 'up')).toBeNull()
    expect(stepSlot(l, 'B', 'first')).toBeNull()
    expect(stepSlot(l, 'W', 'down')).toBeNull()
    expect(stepSlot(l, 'W', 'last')).toBeNull()
    expect(stepSlot(l, 'O', 'up')).toEqual({ parent: null, before: 'N' })
    expect(stepSlot(l, 'B', 'down')).toEqual({ parent: 'N', before: 'W' })
    expect(stepSlot(l, 'B', 'last')).toEqual({ parent: 'N', before: null })
    expect(stepSlot(l, 'W', 'first')).toEqual({ parent: 'N', before: 'B' })
    expect(stepSlot(l, 'Z', 'up')).toBeNull() // 不在这批里 / 唯一一个
    expect(stepSlot([sc('S', '独苗') as unknown as SceneData], 'S', 'down')).toBeNull()
  })
  it('菜单照完整同级列表算（含被搜索隐藏的）：下移后真的越过下一个', () => {
    const r1 = placeScene(raw(), 'B', stepSlot(inF(raw()), 'B', 'down')!)
    expect(names(inF(r1.map), 'N')).toEqual(['卡林港', '博德之门', '深水城'])
  })
  it('移到指定位置：首项「放在最前」，其余「放在『X』之后」，标出现在这一项', () => {
    const c = positionChoices(inF(raw()), 'K')
    expect(c.map((x) => x.label)).toEqual(['放在最前', '放在「博德之门」之后', '放在「深水城」之后'])
    expect(c.map((x) => x.here)).toEqual([false, true, false])
    const r = placeScene(raw(), 'K', c[0]!.slot)
    expect(names(inF(r.map), 'N')).toEqual(['卡林港', '博德之门', '深水城'])
    const r2 = placeScene(raw(), 'B', c[2]!.slot)
    expect(names(inF(r2.map), 'N')).toEqual(['卡林港', '深水城', '博德之门'])
  })
  it('移到其他集：放在目标集顶层最后', () => {
    const r = moveSceneToAtlas(raw([sc('N', '北地全图', undefined, 100), sc('W', '深水城', 'N'), sc('Z', '另集图', undefined, 700, 'G'), sc('Y', '另集二', undefined, 300, 'G')]), 'W', 'G', false)
    const g = readMap(r.map).view.scenes.filter((s) => s.folder === 'G')
    expect(names(g, null)).toEqual(['另集二', '另集图', '深水城'])
    expect(g.find((s) => s._id === 'W')!.sort).toBe(800)
  })
})

describe('地图集顺序（Folder.sort）', () => {
  const at = (id: string, name: string, sort: number) => ({ _id: id, name, type: 'Scene', folder: null, sort }) as FolderData
  const list = [at('a', '甲', 100), at('b', '乙', 200), at('c', '丙', 300)]
  it('放到某集之前 / 末尾；原样 = null', () => {
    expect(atlasOrderWith(list, 'c', 'a')).toEqual(['c', 'a', 'b'])
    expect(atlasOrderWith(list, 'a', null)).toEqual(['b', 'c', 'a'])
    expect(atlasOrderWith(list, 'b', 'c')).toBeNull()
  })
  it('上移 / 下移 / 最前 / 最后 到头 = null', () => {
    expect(atlasStepOrder(list, 'a', 'up')).toBeNull()
    expect(atlasStepOrder(list, 'c', 'down')).toBeNull()
    expect(atlasStepOrder(list, 'b', 'up')).toEqual(['b', 'a', 'c'])
    expect(atlasStepOrder(list, 'b', 'down')).toEqual(['a', 'c', 'b'])
    expect(atlasStepOrder(list, 'c', 'first')).toEqual(['c', 'a', 'b'])
    expect(atlasStepOrder(list, 'a', 'last')).toEqual(['b', 'c', 'a'])
  })
  it('指定位置候选', () => {
    expect(atlasPositionChoices(list, 'b').map((x) => [x.label, x.here])).toEqual([['放在最前', false], ['放在「甲」之后', true], ['放在「丙」之后', false]])
  })
})

import { keepText, levelImpactText, mergeImpactText, takeText } from '../../src/ui/map-next/level-op-text'
describe('确认窗文字（A5）：某类为 0 就不写', () => {
  const f = { versions: 2, player: true, georef: true, objects: [{ kind: 'walls', label: '墙', n: 4 }, { kind: 'lights', label: '灯', n: 2 }], layers: 3, features: 15, positions: 1, sources: 2, keptShared: 1, keptSplit: 2 }
  it('带走 / 留下', () => {
    expect(takeText(f)).toBe('底图和 2 个版本、玩家版、对齐设置、3 个图层（共 15 个要素）、2 份数据来源、只属于这一层的 4 个墙、只属于这一层的 2 个灯')
    expect(keepText(f)).toBe('整张图共用的 1 份数据；跨几层的 2 个物件在原图留一份')
    expect(takeText({ ...f, versions: 1, player: false, georef: false, objects: [], layers: 0, features: 0, sources: 0 })).toBe('底图')
    expect(keepText({ ...f, keptShared: 0, keptSplit: 0 })).toBe('')
  })
  it('提示：队伍跟着走、同名改名、搬过去放最上面；拆出不写目标图名', () => {
    const t = levelImpactText(f, { levelName: '二层', toName: '深水城下水道', renamed: { from: '1F', to: '1F（2）' }, warnings: ['两张图尺寸不同'], moved: true })
    expect(t.infos).toEqual(['队伍 / 人物现在在这一层，会跟着到「深水城下水道」。', '笔记里指向这一层的链接会自动改指新位置。', '目标图已有「1F」，搬过去后叫「1F（2）」。', '搬过去放在最上面，可以在地图设置里再调楼层顺序。'])
    expect(t.warns).toEqual(['两张图尺寸不同'])
    expect(levelImpactText({ ...f, positions: 0, sources: 0, layers: 0 }, { levelName: '二层', renamed: null, warnings: [], moved: false }).infos).toEqual([])
  })
  it('并入：有子图写去向（上级名 / 集顶层）', () => {
    expect(mergeImpactText({ fromName: '旧仓库', intoName: '深水城', kids: 2, newParent: '北地全图', atlasName: '剑湾北地', renamed: null, warnings: [] })[2]).toBe('「旧仓库」从地图树里消失；它的 2 张子地图改挂到「北地全图」下。')
    expect(mergeImpactText({ fromName: '旧仓库', intoName: '深水城', kids: 1, newParent: null, atlasName: '剑湾北地', renamed: null, warnings: [] })[2]).toBe('「旧仓库」从地图树里消失；它的 1 张子地图留在「剑湾北地」顶层。')
    expect(mergeImpactText({ fromName: '旧仓库', intoName: '深水城', kids: 0, newParent: null, atlasName: 'x', renamed: { from: '旧仓库', to: '旧仓库（2）' }, warnings: [] })[0]).toContain('一层「旧仓库（2）」')
  })
})

describe('放到别的集里某张图下面（一次算完）', () => {
  it('连子地图一起过去，挂在那张图下面、排在指定位置；原来的集里没有它了', () => {
    const m = { ...raw(), scenes: [...raw().scenes, sc('Q', '另集二', 'Z', 100, 'G')] }, r = placeSceneAcross(m, 'N', { atlas: 'G', parent: 'Z', before: 'Q', withKids: true }), inG = scenes(r.map).filter((s) => s.folder === 'G')
    expect(names(inG, 'Z')).toEqual(['北地全图', '另集二']); expect(names(inG, 'N')).toEqual(['博德之门', '卡林港', '深水城']); expect(inF(r.map).map((s) => s.name)).toEqual(['旧仓库'])
  })
  it('只带自己：子地图留在原来的集里；同一个集里 = 普通的挪位置；不能挂到自己的子地图下、不在那个集里的图下', () => {
    const r = placeSceneAcross(raw(), 'N', { atlas: 'G', parent: 'Z', before: null, withKids: false }); expect(names(inF(r.map), null).sort()).toEqual(['博德之门', '卡林港', '旧仓库', '深水城'].sort())
    expect(placeSceneAcross(raw(), 'W', { atlas: 'F', parent: 'N', before: 'B', withKids: true })).toEqual(placeScene(raw(), 'W', { parent: 'N', before: 'B' }))
    expect(() => placeSceneAcross(raw(), 'N', { atlas: 'F', parent: 'W', before: null, withKids: true })).toThrow(/自己的子地图/); expect(() => placeSceneAcross(raw(), 'N', { atlas: 'G', parent: 'O', before: null, withKids: true })).toThrow(/同一个地图集/)
  })
})

describe('章节（地图集里的下级文件夹）', () => {
  const sc = (id: string, folder: string, sort: number): Record<string, unknown> => ({ _id: id, name: id, folder, sort, levels: [], flags: {} })
  const raw = { folders: [{ _id: 'A', name: '集', type: 'Scene', folder: null }, { _id: 'C1', name: '一', type: 'Scene', folder: 'A' }, { _id: 'C2', name: '二', type: 'Scene', folder: 'A' }, { _id: 'Z', name: '别的集', type: 'Scene', folder: null }], scenes: [sc('a', 'C1', 100), sc('b', 'C1', 200), sc('c', 'C2', 300), sc('z', 'Z', 100)] }
  const list = raw.scenes.slice(0, 3) as never
  it('上移下移、指定位置只在同一章里算', () => {
    expect([stepSlot(list, 'b', 'down'), stepSlot(list, 'c', 'up'), stepSlot(list, 'a', 'down')]).toEqual([null, null, { parent: null, before: null }]); expect(positionChoices(list, 'a').map((c) => c.label)).toEqual(['放在最前', '放在「b」之后'])
  })
  it('放进另一章：只换它的文件夹；别的集里的章节不收', () => {
    const r = placeScene(raw, 'a', { parent: null, before: 'c', folder: 'C2' }), s = r.map.scenes as Array<Record<string, unknown>>
    expect(s.filter((x) => x._id !== 'z').sort((x, y) => Number(x.sort) - Number(y.sort)).map((x) => [x._id, x.folder])).toEqual([['b', 'C1'], ['a', 'C2'], ['c', 'C2']]); expect(() => placeScene(raw, 'a', { parent: null, before: null, folder: 'Z' })).toThrow('章节'); expect(placeScene(raw, 'a', { parent: null, before: 'b', folder: 'C1' }).changed).toEqual([])
  })
  it('换集时直接放进那边的章节', () => { const r = placeSceneAcross(raw, 'z', { atlas: 'A', parent: null, before: 'b', folder: 'C1', withKids: true }); expect((r.map.scenes as Array<Record<string, unknown>>).find((x) => x._id === 'z')!.folder).toBe('C1') })
})
