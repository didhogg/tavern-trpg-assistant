// P8-5E 跨包身份六类样本（规划 §0.3 第 7 条、差额卡 6）：A→B、B→A、重复导入、异源同号、跨分支、经第三库再导出。
//   每一类都同时断言：关联还在（没被删）、原始目标身份还在 ext 里、失联时说得出原因、恢复时精确对上本地对象、同名同号 / 分支冲突时不误连。
import { createPinia, setActivePinia } from 'pinia'
import { computed } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { useMapOverlay } from '../../src/stores/map-overlay'
import { sliceForExport } from '../../src/core/map/library/export'
import { docsOfMap } from '../../src/core/map/library/docs'
import { compatible, extWhy, localIndex, parseExt, type Lineage } from '../../src/core/map/lineage'
import { readLineage } from '../../src/core/saves/lineage-read'
import type { Doc } from '../../src/core/map/overlay'

const F = 'trpg-assistant'
const noteDoc = (id: string): Doc => ({ _id: id, name: `笔记${id}`, folder: null, pages: [{ _id: 'p1', name: 'p1', type: 'text', sort: 0, flags: { [F]: { entries: ['正文'] } } }], flags: { [F]: { manual: true } } })
/** 战役 X 里的两张图：A 里的点关联 B 里的点、挂着 B 里的笔记。 */
function campaignX(): Doc {
  return {
    folders: [{ _id: 'F1', name: '集', type: 'Scene', sort: 1 }],
    scenes: [{ _id: 'SA', name: '图A', folder: 'F1', width: 100, height: 100, levels: [{ _id: 'a1', name: '地面' }], flags: { [F]: {} } }, { _id: 'SB', name: '图B', folder: 'F1', width: 100, height: 100, levels: [{ _id: 'b1', name: '地面' }], flags: { [F]: {} } }],
    layers: [
      { id: 'LA', scene: 'SA', name: '点A', data: { features: [{ id: 'f1', properties: { name: '甲', relatedPlaces: ['LB/fB', 'scene:SB'], note: ['NB', 'NGONE'] } }] } },
      { id: 'LB', scene: 'SB', name: '点B', data: { features: [{ id: 'fB', properties: { name: '乙' } }] } },
    ],
    journal: [noteDoc('NB')], sources: [],
  }
}
const lin = (campaign: string, ...saves: string[]): Lineage => ({ campaign, saves })
const exportPack = (b: Doc, id: string, l: Lineage | null): Doc => sliceForExport(b, [{ id, base: false, notes: true, state: false }], () => undefined, l).block
/** 一个战役 Y（可有现成内容、有自己的存档线）。 */
function campaignY(l: Lineage | null, start?: Doc) {
  let block: unknown = start
  const o = useMapOverlay({ raw: computed(() => block), composition: computed(() => ({ block: block ?? {}, missing: [] })), write: (fn: (m: unknown) => Doc) => { block = fn(block) }, writeStored: () => undefined, stored: () => block, lineage: () => l } as never)
  const take = (pack: Doc, id: string): void => { o.addCopies([{ map: id, version: 'package', docs: docsOfMap(pack, id)! }], {}, pack) }
  return { take, get: () => block as { scenes: Doc[]; layers: Doc[]; journal: Doc[] } }
}
const featureOf = (y: ReturnType<typeof campaignY>, layerName: string): Doc => ((y.get().layers.find((l) => l.name === layerName)!.data as { features: Array<{ properties: Doc }> }).features[0]!).properties
const layerId = (y: ReturnType<typeof campaignY>, name: string): string => String(y.get().layers.find((l) => l.name === name)!.id)
const sceneIdOf = (y: ReturnType<typeof campaignY>, name: string): string => String(y.get().scenes.find((s) => s.name === name)!._id)
const X = lin('camp-X', 'S1', 'S0')

beforeEach(() => setActivePinia(createPinia()))

describe('读存档线（只读）', () => {
  it('不写库、不补编号：有战役编号用编号，没有按存档树根算；沿 branchedFrom 取祖先', () => {
    const rows = [{ id: 'S0', kind: 'manual', ownerKey: 'o', ruleId: 'r' }, { id: 'S1', kind: 'manual', branchedFrom: 'S0' }, { id: 'S2', kind: 'manual', branchedFrom: 'S1' }] as never[]
    expect(readLineage(rows, { campaignId: 'C', currentSaveId: 'S2' })).toEqual({ campaign: 'C', saves: ['S2', 'S1', 'S0'] })
    expect(readLineage(rows, { campaignId: undefined, currentSaveId: 'S2' })).toEqual({ campaign: 'S0', saves: ['S2', 'S1', 'S0'] })
    expect(readLineage(rows, { campaignId: undefined, currentSaveId: null })).toBeNull()
    expect(readLineage(rows, null)).toBeNull()
  })
  it('兼容 = 同一战役且一方的存档是另一方的祖先或自己；两条分支互不兼容', () => {
    expect(compatible(lin('C', 'S1', 'S0'), lin('C', 'S3', 'S1', 'S0'))).toBe(true)
    expect(compatible(lin('C', 'S1', 'S0'), lin('C', 'S2', 'S0'))).toBe(false)
    expect(compatible(lin('C', 'S1'), lin('D', 'S1'))).toBe(false)
    expect(compatible(lin('', 'S1'), lin('', 'S1'))).toBe(false)
  })
})

describe('A→B：先导入 A，后导入 B', () => {
  it('A 里的关联、笔记挂接保留成失联（带原始身份和原因）；B 来了之后精确恢复到 B 的新编号，不影响别的对象', () => {
    const x = campaignX()
    const y = campaignY(lin('camp-Y', 'Y1'))
    y.take(exportPack(x, 'SA', X), 'SA')
    const p = featureOf(y, '点A')
    expect(p.relatedPlaces).toHaveLength(2)
    expect(parseExt(String((p.relatedPlaces as string[])[0]))).toMatchObject({ campaign: 'camp-X', kind: 'feature', key: 'LB/fB' })
    expect(parseExt(String((p.relatedPlaces as string[])[1]))).toMatchObject({ kind: 'scene', key: 'SB' })
    // 挂在 A 要素上的 NB 随 A 带过来，是 A 自己的（包里有）；已经不存在的 NGONE 保留成失联
    expect(y.get().journal.map((n) => n._id)).toContain((p.note as string[])[0])
    expect(parseExt(String((p.note as string[])[1]))).toMatchObject({ kind: 'note', key: 'NGONE' })
    expect(extWhy(String((p.relatedPlaces as string[])[0]), localIndex(y.get() as Doc, lin('camp-Y', 'Y1')), lin('camp-Y', 'Y1'))).toBe('那张地图还没导入')
    y.take(exportPack(x, 'SB', X), 'SB')
    const q = featureOf(y, '点A')
    expect(q.relatedPlaces).toEqual([`${layerId(y, '点B')}/fB`, `scene:${sceneIdOf(y, '图B')}`])
    expect((q.note as string[])[0]).toBe((p.note as string[])[0])
    expect(parseExt(String((q.note as string[])[1]))).toMatchObject({ key: 'NGONE' })
  })
})

describe('B→A：先导入 B，后导入 A', () => {
  it('A 落地时就恢复到 B 的新编号', () => {
    const x = campaignX()
    const y = campaignY(lin('camp-Y', 'Y1'))
    y.take(exportPack(x, 'SB', X), 'SB')
    y.take(exportPack(x, 'SA', X), 'SA')
    const p = featureOf(y, '点A')
    expect(p.relatedPlaces).toEqual([`${layerId(y, '点B')}/fB`, `scene:${sceneIdOf(y, '图B')}`])
    expect(y.get().journal.map((n) => n._id)).toContain((p.note as string[])[0])
  })
})

describe('重复导入：同一来源出现两份', () => {
  it('B 导入了两次再导入 A：不止一个候选，保持失联（原因 ambiguous），不挑第一个', () => {
    const x = campaignX()
    const y = campaignY(lin('camp-Y', 'Y1'))
    const pb = exportPack(x, 'SB', X)
    y.take(pb, 'SB'); y.take(pb, 'SB')
    y.take(exportPack(x, 'SA', X), 'SA')
    const p = featureOf(y, '点A')
    const e = parseExt(String((p.relatedPlaces as string[])[0]))
    expect(e).toMatchObject({ kind: 'feature', key: 'LB/fB' })
    expect(extWhy(String((p.relatedPlaces as string[])[0]), localIndex(y.get() as Doc, lin('camp-Y', 'Y1')), lin('camp-Y', 'Y1'))).toBe('有好几份，不知道是哪一份')
  })
})

describe('异源同号同名：另一个战役 Z 里恰好有同号同名的 B', () => {
  it('来源战役不同，不认领；A 保持失联', () => {
    const x = campaignX()
    const z = campaignX()
    const y = campaignY(lin('camp-Y', 'Y1'))
    y.take(exportPack(z, 'SB', lin('camp-Z', 'Z1')), 'SB')
    y.take(exportPack(x, 'SA', X), 'SA')
    const p = featureOf(y, '点A')
    expect(parseExt(String((p.relatedPlaces as string[])[0]))).toMatchObject({ campaign: 'camp-X' })
    expect(extWhy(String((p.relatedPlaces as string[])[0]), localIndex(y.get() as Doc, lin('camp-Y', 'Y1')), lin('camp-Y', 'Y1'))).toBe('那张地图还没导入')
  })
})

describe('跨分支：同一战役的两条分支', () => {
  it('A 从分支甲导出、B 从另一条分支乙导出：不是同一条线，保持失联；B 从甲的后代存档导出才恢复', () => {
    const x = campaignX()
    const packA = exportPack(x, 'SA', lin('camp-X', 'S1', 'S0'))
    const y = campaignY(lin('camp-Y', 'Y1'))
    y.take(exportPack(x, 'SB', lin('camp-X', 'S2', 'S0')), 'SB')
    y.take(packA, 'SA')
    expect(String((featureOf(y, '点A').relatedPlaces as string[])[0])).toMatch(/^ext:/)
    const y2 = campaignY(lin('camp-Y', 'Y1'))
    y2.take(exportPack(x, 'SB', lin('camp-X', 'S3', 'S1', 'S0')), 'SB')
    y2.take(packA, 'SA')
    expect(String((featureOf(y2, '点A').relatedPlaces as string[])[0])).toBe(`${layerId(y2, '点B')}/fB`)
  })
})

describe('经第三库再导出', () => {
  it('Y 只带着 A 再导出（B 不在 Y）：ext 原样保留来源身份，不被 Y 的存档线覆盖；Z 之后拿到 B 就能恢复', () => {
    const x = campaignX()
    const y = campaignY(lin('camp-Y', 'Y1'))
    y.take(exportPack(x, 'SA', X), 'SA')
    const packFromY = exportPack(y.get() as Doc, sceneIdOf(y, '图A'), lin('camp-Y', 'Y1'))
    const z = campaignY(lin('camp-Z', 'Z1'))
    z.take(packFromY, sceneIdOf(y, '图A'))
    const e = parseExt(String((featureOf(z, '点A').relatedPlaces as string[])[0]))
    expect(e).toMatchObject({ campaign: 'camp-X', saves: ['S1', 'S0'], kind: 'feature', key: 'LB/fB' })
    z.take(exportPack(x, 'SB', X), 'SB')
    expect(featureOf(z, '点A').relatedPlaces).toEqual([`${layerId(z, '点B')}/fB`, `scene:${sceneIdOf(z, '图B')}`])
  })
  it('Y 同时带着 A 和 B（B 的来源章不变）：再导入第四处仍认得来源', () => {
    const x = campaignX()
    const y = campaignY(lin('camp-Y', 'Y1'))
    y.take(exportPack(x, 'SB', X), 'SB'); y.take(exportPack(x, 'SA', X), 'SA')
    const packB = exportPack(y.get() as Doc, sceneIdOf(y, '图B'), lin('camp-Y', 'Y1'))
    const w = campaignY(lin('camp-W', 'W1'))
    w.take(exportPack(x, 'SA', X), 'SA')
    w.take(packB, sceneIdOf(y, '图B'))
    expect(featureOf(w, '点A').relatedPlaces).toEqual([`${layerId(w, '点B')}/fB`, `scene:${sceneIdOf(w, '图B')}`])
  })
})

describe('导出再导入回同一个战役', () => {
  it('B 本来就在 X 里（没盖过章）：A 的关联按 X 的存档线对回原来的 B，唯一才连', () => {
    const x = campaignX()
    const pack = exportPack(x, 'SA', X)
    // 只带 A 的包放回已经有 A、B 的战役 X
    const back = campaignY(X, { ...x })
    back.take(pack, 'SA')
    const copy = (back.get().layers.filter((l) => l.name === '点A')[1]!.data as { features: Array<{ properties: Doc }> }).features[0]!.properties
    expect(copy.relatedPlaces).toEqual(['LB/fB', 'scene:SB'])
  })
})
