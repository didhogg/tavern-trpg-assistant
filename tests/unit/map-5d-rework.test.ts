// P8-5D 返工：换图层撞号与引用重映射、复制的关联重映射与来源保真、限知下图块用途、图块原件依据、撤销提示只管自己那一步用的历史标记、属性格子规则、批量失败不盖别人的修改。
import { describe, expect, it } from 'vitest'
import { computed, ref, shallowRef } from 'vue'
import type { Feature } from 'geojson'
import { useMapBatch } from '../../src/stores/map-batch'
import { addFeatures, deleteFeatures, rawFeature, readLayers } from '../../src/core/map/layers'
import { inversePairs, rekeyRefs, uniqueIds, type KeyPair } from '../../src/core/map/feature-keys'
import { alignColumns, copiedFeature, type CopyItem } from '../../src/core/map/copy-plan'
import { createBatch } from '../../src/core/map/batch-run'
import { emptyHistory, pushStep, type DrawStep } from '../../src/core/map/draw-history'
import { cellEdit, cellLocked, cellStart } from '../../src/core/map/cell-edit'
import { changedTileParts, namesByHash, originalTile, ownTilesOf, restorePatch } from '../../src/core/map/tile-origin'
import { pathAgrees, tileUsages } from '../../src/core/map/tile-usage'
import { bandElevation, bandOf, foregroundElevation } from '../../src/core/map/tile-edit'
import { placeCopies } from '../../src/core/map/library/place'
import { rekeyLayerRefs } from '../../src/core/map/feature-keys'
import { WriteError, written } from '../../src/core/map/write-result'

type Doc = Record<string, unknown>
const pt = (id: string, name: string, props: Doc = {}): Doc => ({ type: 'Feature', id, geometry: { type: 'Point', coordinates: [10, 10] }, properties: { name, ...props } })
const layerDoc = (id: string, features: Doc[]): Doc => ({ id, scene: 'S', name: `层${id}`, kind: 'place', space: 'px', fields: { name: 'name' }, data: { type: 'FeatureCollection', features } })
const seed = (): Doc => ({
  layers: [layerDoc('A', [pt('1', '酒馆', { relatedPlaces: ['B/1'] })]), layerDoc('B', [pt('1', '铁匠铺')]), layerDoc('C', []), layerDoc('D', [pt('9', '门卫', { relatedPlaces: ['A/1', 'A/10'] })])],
  scenes: [{ _id: 'S', flags: { 'trpg-assistant': { relatedPlaces: ['B/1'] } } }],
  journal: [{ _id: 'n1', pages: [{ _id: 'p', flags: { 'trpg-assistant': { entries: ['去 {@area 酒馆|A/1} 或 {@area 别处|A/10}'] } } }] }],
  positions: [{ who: 'party', at: 'B/1', scene: 'S' }],
})

/** 批量换图层的真实代码（stores/map-batch.ts）接上最小的底座：写入用真实的图层读写函数和引用重映射。 */
function harness(raw0: Doc) {
  const raw = shallowRef<Doc>(raw0)
  const history = shallowRef(emptyHistory())
  const allLayers = computed(() => readLayers(raw.value).layers)
  const featureAt = (key: string) => { const i = key.indexOf('/'); const layer = allLayers.value.find((l) => l.id === key.slice(0, i)); const feature = layer?.features.find((f) => f.id === key.slice(i + 1)); return layer && feature ? { layer, feature } : null }
  const steps: DrawStep[] = []
  const api = useMapBatch({
    readOnly: ref(false), current: ref({ _id: 'S' } as never), level: ref(null), scenes: ref([{ _id: 'S', name: 'S' }] as never), base: ref(null), allLayers: allLayers as never,
    featureItems: computed(() => ({ markers: [], streets: [], regions: [] })) as never, raw: raw as never, featureAt: featureAt as never, tileOf: () => null, limited: () => false, undoMark: () => null,
    deleteTiles: async () => written(), batchStep: async (f) => f(), batchWrote: () => undefined, write: (fn) => { raw.value = fn(raw.value) }, rememberStep: (s) => { if (s) { steps.push(s); history.value = pushStep(history.value, s) } },
    clearSelection: () => undefined, select: () => undefined, selected: computed(() => null), open: () => undefined, openLevel: () => undefined, guide: ref(null), setGuide: () => undefined, afterCopy: () => undefined,
    commitMany: (groups, opts) => {
      let m: unknown = raw.value
      for (const g of groups) m = g.run(m, g.layerId)
      const rk = (opts?.rekey ?? []).filter(([a, b]) => a !== b)
      m = rekeyRefs(m, rk)
      raw.value = m as Doc
      steps.push({ target: { type: 'rekey', pairs: rk.map(([a, b]) => [a, b] as [string, string]) }, before: null, after: null })
      return written(groups[0]!.layerId)
    },
  })
  return { raw, api, steps, allLayers }
}
const ids = (raw: unknown, layer: string): string[] => (raw as { layers: Array<{ id: string; data: { features: Array<{ id: string }> } }> }).layers.find((l) => l.id === layer)!.data.features.map((f) => f.id)

describe('R1 批量换图层：编号撞了不共用身份，引用跟着换', () => {
  it('A/1 和 B/1 一起搬到空的 C：两个对象各有自己的编号；删其中一个不会连带删另一个', () => {
    const h = harness(seed())
    h.api.setMulti([{ kind: 'feature', id: 'A/1' }, { kind: 'feature', id: 'B/1' }])
    h.api.batchMoveToLayer('C')
    const cs = ids(h.raw.value, 'C')
    expect(cs).toHaveLength(2)
    expect(new Set(cs).size).toBe(2)
    expect(cs).toContain('1') // 先到的保留原编号
    // 选择跟着新键走：两个键各不相同
    const keys = h.api.multi.value.map((x) => x.id)
    expect(new Set(keys).size).toBe(2)
    expect(keys.every((k) => k.startsWith('C/'))).toBe(true)
    // 删掉其中一个：另一个还在
    h.raw.value = deleteFeatures(h.raw.value, 'C', [keys[0]!.slice(2)])
    expect(ids(h.raw.value, 'C')).toHaveLength(1)
  })
  it('目标层里已经有同编号：搬来的那个换新编号，已有的不动', () => {
    const raw = seed()
    ;(raw.layers as Doc[])[2] = layerDoc('C', [pt('1', '原来就在')])
    const h = harness(raw)
    h.api.setMulti([{ kind: 'feature', id: 'A/1' }])
    h.api.batchMoveToLayer('C')
    const cs = ids(h.raw.value, 'C')
    expect(cs).toHaveLength(2)
    expect(rawFeature(h.raw.value, 'C', '1')!.properties).toMatchObject({ name: '原来就在' })
    const moved = h.api.multi.value[0]!.id
    expect(moved).not.toBe('C/1')
    expect(rawFeature(h.raw.value, 'C', moved.slice(2))!.properties).toMatchObject({ name: '酒馆' })
  })
  it('写着旧键的手动关联、场景关联、笔记里的 {@area}、队伍位置都换成新键；前缀相同的别的键不动', () => {
    const h = harness(seed())
    h.api.setMulti([{ kind: 'feature', id: 'A/1' }, { kind: 'feature', id: 'B/1' }])
    h.api.batchMoveToLayer('C')
    const to = new Map(h.api.multi.value.map((x, i) => [i === 0 ? 'A/1' : 'B/1', x.id]))
    const raw = h.raw.value as { layers: Array<{ id: string; data: { features: Array<{ properties: { relatedPlaces?: string[] } }> } }>; scenes: Array<{ flags: Record<string, { relatedPlaces: string[] }> }>; journal: unknown; positions: Array<{ at: string }> }
    expect(raw.layers.find((l) => l.id === 'D')!.data.features[0]!.properties.relatedPlaces).toEqual([to.get('A/1'), 'A/10']) // A/10 不是 A/1
    expect(raw.scenes[0]!.flags['trpg-assistant']!.relatedPlaces).toEqual([to.get('B/1')])
    expect(JSON.stringify(raw.journal)).toContain(`{@area 酒馆|${to.get('A/1')}}`)
    expect(JSON.stringify(raw.journal)).toContain('{@area 别处|A/10}')
    expect(raw.positions[0]!.at).toBe(to.get('B/1'))
    // 搬走的 A/1 自己带着的关联（指向 B/1）也跟着换成 B 的新键
    const moved = raw.layers.find((l) => l.id === 'C')!.data.features.find((f) => (f as unknown as { properties: { name: string } }).properties.name === '酒馆')!
    expect(moved.properties.relatedPlaces).toEqual([to.get('B/1')])
  })
  it('撤销：反向换回（新键 → 旧键），关联回到原样', () => {
    const h = harness(seed())
    h.api.setMulti([{ kind: 'feature', id: 'A/1' }, { kind: 'feature', id: 'B/1' }])
    const before = JSON.stringify(h.raw.value)
    h.api.batchMoveToLayer('C')
    const pairs: KeyPair[] = h.api.multi.value.map((x, i) => [i === 0 ? 'A/1' : 'B/1', x.id])
    const back = rekeyRefs(h.raw.value, inversePairs(pairs)) as Doc
    expect(JSON.stringify((back.layers as Array<{ id: string; data: { features: Array<{ properties: unknown }> } }>).find((l) => l.id === 'D')!.data.features[0]!.properties)).toBe(JSON.stringify((JSON.parse(before) as { layers: Array<{ id: string; data: { features: Array<{ properties: unknown }> } }> }).layers.find((l) => l.id === 'D')!.data.features[0]!.properties))
    expect(JSON.stringify(back.journal)).toBe(JSON.stringify((JSON.parse(before) as Doc).journal))
  })
  it('uniqueIds：没撞的原样，撞了（已有 / 批内）才换，换出来的也互不相同', () => {
    let n = 0
    const out = uniqueIds(['1', '1', '2', '3'], new Set(['3']), () => `N${++n}`)
    expect(out).toEqual(['1', 'N1', '2', 'N2'])
  })
  it('rekeyRefs 没有任何变化时交回同一个对象', () => {
    const raw = seed()
    expect(rekeyRefs(raw, [['Z/1', 'Z/2']])).toBe(raw)
    expect(rekeyRefs(raw, [])).toBe(raw)
  })
})

describe('R2 跨图复制：关联重映射、外观烘进副本、来源标记、列名冲突', () => {
  const item = (key: string, props: Doc, o: Partial<CopyItem> = {}): CopyItem => ({ key, geom: 'point', name: '酒馆', category: '酒馆类', props, px: { type: 'Point', coordinates: [1, 2] }, srcLayerName: '来源层', srcLayerId: 'L0', ...o })
  const geom = { type: 'Point', coordinates: [5, 5] } as never
  it('一起复制的两个互相关联：副本指向对方的副本；没复制的外部关联保持原样', () => {
    const rel = new Map([['L0/a', 'N/a2'], ['L0/b', 'N/b2']])
    const f = copiedFeature(item('L0/a', { name: '酒馆', relatedPlaces: ['L0/b', 'X/外面'], note: ['book'] }), geom, 'a2', { name: 'name' }, [], { rel })
    expect(f.properties!.relatedPlaces).toEqual(['N/b2', 'X/外面'])
    expect(f.properties!.note).toEqual(['book'])
  })
  it('单独复制其中一个：关联仍指回原对象（可追溯）', () => {
    const f = copiedFeature(item('L0/a', { relatedPlaces: ['L0/b'] }), geom, 'a2', { name: 'name' }, [], { rel: new Map([['L0/a', 'N/a2']]) })
    expect(f.properties!.relatedPlaces).toEqual(['L0/b'])
  })
  it('来源图层 / 分类 / 地图自带带来的图标、颜色烘进副本自己的外观；副本自己已有的优先', () => {
    const icon = { src: 'trpg-asset/aa.svg' }
    const f = copiedFeature(item('L0/a', { _style: { color: '#111111' } }, { display: { icon, pointSize: 'md', color: '#ff0000' } }), geom, 'a2', { name: 'name' }, [])
    expect(f.properties!._style).toEqual({ icon, pointSize: 'md', color: '#111111' })
  })
  it('同一图层里复制（bake: false）不烘外观，图层 / 分类规则照样管它', () => {
    const f = copiedFeature(item('L0/a', {}, { display: { icon: { src: 'x' }, color: '#fff' } }), geom, 'a2', { name: 'name' }, [], { bake: false })
    expect(f.properties!._style).toBeUndefined()
  })
  it('副本记「复制自」；原形状标记不带；来源自己的名称列不再带，无关的同名属性不被覆盖', () => {
    const f = copiedFeature(item('L0/a', { title: '旧名', name: '无关的同名属性', 'trpg-assistant': { origin: { type: 'Point', coordinates: [0, 0] } } }), geom, 'a2', { name: 'name' }, ['title'])
    expect(f.properties!.name).toBe('酒馆')
    expect(f.properties!['name（来源）']).toBe('无关的同名属性')
    expect(f.properties!.title).toBeUndefined()
    expect(f.properties!['trpg-assistant']).toEqual({ copiedFrom: { layer: '来源层', key: 'L0/a' } })
  })
  it('复制进已有图层：写进数组后新对象互不相同、能独立删', () => {
    let raw: unknown = seed()
    const fs: Feature[] = [copiedFeature(item('A/1', {}), geom, 'x1', { name: 'name' }, []), copiedFeature(item('B/1', {}), geom, 'x2', { name: 'name' }, [])]
    raw = addFeatures(raw, 'C', fs)
    expect(ids(raw, 'C')).toEqual(['x1', 'x2'])
    expect(ids(deleteFeatures(raw, 'C', ['x1']), 'C')).toEqual(['x2'])
  })
})

describe('换图层：名称 / 类型列对齐', () => {
  it('来源列叫 title、目标列叫 name：值挪过去；目标列被无关属性占着时改名留着', () => {
    expect(alignColumns({ title: '酒馆', kind: 'x' }, { name: 'title' }, { name: 'name' })).toEqual({ name: '酒馆', kind: 'x' })
    expect(alignColumns({ title: '酒馆', name: '别的' }, { name: 'title' }, { name: 'name' })).toEqual({ name: '酒馆', 'name（来源）': '别的' })
    expect(alignColumns({ name: 'a' }, { name: 'name' }, { name: 'name' })).toEqual({ name: 'a' })
    expect(alignColumns({ kind: 'k' }, { category: 'kind' }, { category: 'category' })).toEqual({ category: 'k' })
  })
})

describe('R3 限知：隐藏的图块不进素材页的用途', () => {
  const scene = { _id: 'S', name: '图', tiles: [
    { _id: 't1', x: 0, y: 0, width: 10, height: 10, texture: { src: 'trpg-asset/aa.png' }, hidden: true },
    { _id: 't2', x: 20, y: 0, width: 10, height: 10, texture: { src: 'trpg-asset/bb.png' } },
  ] }
  it('完整视角看得到全部；限知视角隐藏的那张不出现、不计数', () => {
    expect(tileUsages([scene as never]).map((u) => u.src).sort()).toEqual(['trpg-asset/aa.png', 'trpg-asset/bb.png'])
    expect(tileUsages([scene as never], { limited: true }).map((u) => u.src)).toEqual(['trpg-asset/bb.png'])
  })
})

describe('R3 图块的原件依据：本图自带、起名、恢复原样', () => {
  const H = (c: string): string => c.repeat(64)
  const file = (path: string, hash: string) => ({ hash: H(hash), name: path.split('/').pop()!, path, size: 1, mime: 'image/png', asset: `trpg-asset/${H(hash)}.png` })
  const doc = { id: 'S1', name: '酒馆.json', entry: 'scene.json', files: [file('scene.json', '0'), file('assets/桌子.png', '1'), file('assets/木箱.png', '2'), file('assets/酒桶.png', '3'), file('assets/火焰.png', '4')] }
  const author = { _id: 'S', name: '酒馆', walls: [], tiles: [
    { _id: 'a', x: 1, y: 1, width: 100, height: 100, rotation: 0, texture: { src: 'assets/桌子.png' } },
    { _id: 'b', x: 5, y: 5, width: 50, height: 50, texture: { src: 'assets/木箱.png' } },
    { _id: 'c', x: 9, y: 9, width: 50, height: 50, texture: { src: 'assets/酒桶.png' } },
  ], notes: [{ texture: { src: 'assets/火焰.png' } }] }
  it('本图自带 = 作者图块用到的全部贴图（含现在一处没摆的）；图钉图标不算；名字用作者原文件名', () => {
    const own = ownTilesOf(doc as never, author)
    expect(own.map((o) => o.name).sort()).toEqual(['木箱', '桌子', '酒桶'])
    expect(own.find((o) => o.name === '酒桶')!.src).toBe(`trpg-asset/${H('3')}.png`)
    expect(own.find((o) => o.name === '桌子')!.path).toBe('assets/桌子.png')
  })
  it('只在隐藏图块里用过的贴图带 hiddenOnly（限知视角不列）', () => {
    const own = ownTilesOf(doc as never, { ...author, tiles: [...author.tiles, { _id: 'z', x: 0, y: 0, width: 1, height: 1, hidden: true, texture: { src: 'assets/火焰.png' } }] })
    expect(own.find((o) => o.name === '火焰')!.hiddenOnly).toBe(true)
    expect(own.find((o) => o.name === '桌子')!.hiddenOnly).toBe(false)
  })
  it('同名多份分不清就不配，不猜', () => {
    const dup = { ...doc, files: [...doc.files, file('other/桌子.png', '9')] }
    const vague = { ...author, tiles: [{ _id: 'a', x: 1, y: 1, width: 1, height: 1, texture: { src: 'worlds/桌子.png' } }] }
    expect(ownTilesOf(dup as never, vague).map((o) => o.name)).toEqual([]) // 路径对不上、文件名有两份：不配
    expect(ownTilesOf(dup as never, author).map((o) => o.name)).toContain('桌子') // 完整路径对得上：认
  })
  it('按文件内容哈希给「本战役在用」的贴图起名', () => {
    expect(namesByHash([doc as never]).get(H('2'))).toBe('木箱')
  })
  it('恢复原样：取作者原样的图块，贴图换成本机地址；改过哪些按人话分组；补丁把多出来的字段清掉', () => {
    const o = originalTile(doc as never, author, 'a')!
    expect((o.texture as { src: string }).src).toBe(`trpg-asset/${H('1')}.png`)
    const cur = { ...o, x: 99, rotation: 45, texture: { src: `trpg-asset/${H('1')}.png` }, hidden: true, levels: ['L'], _id: 'a' }
    expect(changedTileParts(o, cur)).toEqual(['位置', '旋转', '隐藏'])
    const p = restorePatch(o, cur)
    expect(p.x).toBe(1)
    expect('hidden' in p && p.hidden === undefined).toBe(true) // 作者没写、现在多出来的：清掉
    expect('_id' in p || 'levels' in p).toBe(false) // 编号、导入时整理过的楼层归属不动
    expect(originalTile(doc as never, author, 'zzz')).toBeNull()
  })
  it('找回原贴图：只有文件名对得上 ≠ 有路径佐证', () => {
    expect(pathAgrees('worlds/x/assets/桌子.png', '桌子.png')).toBe(false)
    expect(pathAgrees('worlds/x/assets/桌子.png', 'assets/桌子.png')).toBe(true)
    expect(pathAgrees('桌子.png', undefined)).toBe(false)
  })
})

describe('R3 上层 / 下层：依据前景高度（和渲染器同一个读法）', () => {
  it('楼层前景高度优先，没有用场景的，都没写 = null（不猜）', () => {
    expect(foregroundElevation({ levels: [{ _id: 'L', foreground: { elevation: 30 } }], foregroundElevation: 20 }, 'L')).toBe(30)
    expect(foregroundElevation({ levels: [{ _id: 'L', foreground: {} }], foregroundElevation: 20 }, 'L')).toBe(20)
    expect(foregroundElevation({ levels: [] }, null)).toBeNull()
  })
  it('不低于前景高度 = 上层；换层写的高度对得上', () => {
    expect(bandOf(0, 20)).toBe('lower')
    expect(bandOf(20, 20)).toBe('upper')
    expect(bandOf(5, null)).toBeNull()
    expect(bandOf(bandElevation('upper', 20), 20)).toBe('upper')
    expect(bandOf(bandElevation('lower', 20), 20)).toBe('lower')
    expect(bandOf(bandElevation('lower', 0), 0)).toBe('lower')
  })
})

describe('第三批：属性格子规则', () => {
  it('没动过 ≠ 清空：null / undefined 开始编辑后原样失焦不写；字符串清空要写', () => {
    expect(cellEdit(null, cellStart(null))).toEqual({ kind: 'same' })
    expect(cellEdit(undefined, '')).toEqual({ kind: 'same' })
    expect(cellEdit('abc', 'abc')).toEqual({ kind: 'same' })
    expect(cellEdit('abc', '')).toEqual({ kind: 'set', value: '' })
    expect(cellEdit(null, '新值')).toEqual({ kind: 'set', value: '新值' })
  })
  it('数字格子不悄悄变文字；真假格子只收 true / false', () => {
    expect(cellEdit(3, '4.5')).toEqual({ kind: 'set', value: 4.5 })
    expect(cellEdit(3, 'abc').kind).toBe('bad')
    expect(cellEdit(3, '').kind).toBe('bad')
    expect(cellEdit(true, 'false')).toEqual({ kind: 'set', value: false })
    expect(cellEdit(true, 'yes').kind).toBe('bad')
  })
  it('作者编号和插件登记的结构字段不能当普通文字改', () => {
    for (const k of ['id', 'OBJECTID', 'relatedPlaces', 'links', 'libRefs', 'note', 'images', '_style', 'trpg-assistant']) expect(cellLocked(k), k).toBeTruthy()
    expect(cellLocked('description')).toBeNull()
  })
})

describe('第三批：批量失败不盖别人的修改', () => {
  const mk = () => {
    let state: Doc = { v: 0 }
    const pushed: DrawStep[] = []
    const b = createBatch<Doc>({ snapshot: () => state, restore: (s) => { state = s }, push: (s) => pushed.push(s), same: (a, c) => a === c })
    return { b, pushed, get: () => state, set: (s: Doc) => { state = s } }
  }
  it('没有别的修改：失败整批退回、历史不加', async () => {
    const x = mk()
    await expect(x.b.run(async () => { x.set({ v: 1 }); x.b.wrote(); throw new Error('后半失败') })).rejects.toThrow('后半失败')
    expect(x.get()).toEqual({ v: 0 })
    expect(x.pushed).toHaveLength(0)
  })
  it('这期间别处也改了：不整份退回去盖掉，已写入的部分记成一步历史让用户撤销，并如实说明', async () => {
    const x = mk()
    const part: DrawStep = { target: { type: 'feature', layer: 'A', id: '1' }, before: null, after: { id: '1' } }
    await expect(x.b.run(async () => { x.b.collect(part); x.set({ v: 1 }); x.b.wrote(); x.set({ v: 2, other: true }); throw new Error('后半失败') })).rejects.toThrow('没有自动退回')
    expect(x.get()).toEqual({ v: 2, other: true })
    expect(x.pushed).toHaveLength(1)
  })
})

describe('第三批：撤销提示条只认自己那一步（历史标记）', () => {
  it('最近一步还是同一个对象才算；新操作之后旧标记失效', () => {
    const step = (id: string): DrawStep => ({ target: { type: 'feature', layer: 'A', id }, before: null, after: { id } })
    let h = emptyHistory()
    const s1 = step('1'), s2 = step('2')
    h = pushStep(h, s1)
    const mine = h.past.at(-1)
    h = pushStep(h, s2)
    expect(h.past.at(-1) === mine).toBe(false)
  })
})

describe('错误类型保持', () => {
  it('WriteError 可用', () => { expect(new WriteError('invalid', 'x').status).toBe('invalid') })
})

describe('第四批：地图包 / 书架放进来时整层换新编号，关联和笔记提及跟着换（本图的和同一批里别的图的）', () => {
  const doc = (scene: string, layerId: string, feats: Doc[], notes: Doc[] = []) => ({ scene: { _id: scene, name: scene, flags: {} }, layers: [layerDoc(layerId, feats)], notes, nfolders: [], sources: [] })
  let n = 0
  const mk = () => `NEW${++n}`
  it('同一批两张图互相指着对方的对象：放进来后各自指向对方的新键；本图内部的也换', () => {
    const a = doc('S1', 'LA', [pt('1', '甲', { relatedPlaces: ['LA/2', 'LB/9', 'LX/1'] }), pt('2', '乙')], [{ _id: 'n1', name: '笔记', pages: [{ _id: 'p1', flags: { 'trpg-assistant': { entries: ['见 {@area 丙|LB/9}'] } } }], flags: {} }])
    const b = doc('S2', 'LB', [pt('9', '丙', { relatedPlaces: ['LA/1'] })])
    const out = placeCopies([{ map: 'S1', version: 'v', docs: a as never }, { map: 'S2', version: 'v', docs: b as never }], { atlas: 'F', parent: null }, [], mk)
    const la = (out[0]!.docs.layers[0] as { id: string; data: { features: Array<{ properties: { relatedPlaces?: string[] } }> } })
    const lb = (out[1]!.docs.layers[0] as { id: string; data: { features: Array<{ properties: { relatedPlaces?: string[] } }> } })
    expect(la.id).not.toBe('LA')
    expect(la.data.features[0]!.properties.relatedPlaces).toEqual([`${la.id}/2`, `${lb.id}/9`, 'LX/1'])
    expect(lb.data.features[0]!.properties.relatedPlaces).toEqual([`${la.id}/1`])
    expect(JSON.stringify(out[0]!.docs.notes)).toContain(`{@area 丙|${lb.id}/9}`)
  })
  it('同一张图在一批里放了两份：旧编号分不清指哪份，各自只换自己内部的', () => {
    const a = doc('S1', 'LA', [pt('1', '甲', { relatedPlaces: ['LA/2'] }), pt('2', '乙')])
    const out = placeCopies([{ map: 'S1', version: 'v', docs: a as never }, { map: 'S1', version: 'v', docs: a as never }], { atlas: 'F', parent: null }, [], mk)
    const ids = out.map((o) => (o.docs.layers[0] as { id: string }).id)
    expect(new Set(ids).size).toBe(2)
    out.forEach((o, i) => expect((o.docs.layers[0] as { data: { features: Array<{ properties: { relatedPlaces?: string[] } }> } }).data.features[0]!.properties.relatedPlaces).toEqual([`${ids[i]}/2`]))
  })
  it('rekeyLayerRefs：只换图层部分，没提到的图层不动', () => {
    const v = { layers: [{ data: { features: [{ properties: { relatedPlaces: ['A/1', 'B/2'] } }] } }] }
    expect(JSON.stringify(rekeyLayerRefs(v, new Map([['A', 'Z']])))).toContain('["Z/1","B/2"]')
  })
})
