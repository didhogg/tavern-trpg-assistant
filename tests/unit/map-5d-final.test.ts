// P8-5D 第二次验收的定向修复：来源对象的引用与笔记往返、多场景 FVTT 图块原件、换图层 / 复制的列转换、混合批量失败只补偿自己写的。
//   这些样本先于修复写出（规划用正式函数复现过）；修复前的失败原样见交付报告。
import { describe, expect, it } from 'vitest'
import { ref, shallowRef } from 'vue'
import { alignColumns, copiedFeature, type CopyItem } from '../../src/core/map/copy-plan'
import { createBatch } from '../../src/core/map/batch-run'
import { docsOfMap, instantiateDocs } from '../../src/core/map/library/docs'
import { placeCopies } from '../../src/core/map/library/place'
import { setFeatureProps } from '../../src/core/map/content/write'
import { sourceLayerId } from '../../src/core/map/content/views'
import { useKeyOf } from '../../src/core/map/sources/records'
import { useMapTileOrigin } from '../../src/stores/map-tile-origin'
import { groupOf, type DrawStep } from '../../src/core/map/draw-history'
import type { BaseDocs } from '../../src/core/map/overlay'

type Doc = Record<string, unknown>
let n = 0
const newId = (): string => `N${String(++n).padStart(15, '0')}`

// ───────── ① 来源对象的引用与笔记往返 ─────────
const S = 'aaaaaaaa-1111-2222-3333-444444444444'
const useA = { as: 'data' as const, scene: 'SA', level: 'L1' }
const useB = { as: 'data' as const, scene: 'SB' }
const layerA = sourceLayerId(S, useKeyOf(useA), 'towns')
const layerB = sourceLayerId(S, useKeyOf(useB), 'towns')
const block = (): Doc => ({
  scenes: [{ _id: 'SA', name: '甲', flags: {} }, { _id: 'SB', name: '乙', flags: {} }],
  layers: [],
  journal: [
    { _id: 'note000000000001', name: '关于酒馆', pages: [{ _id: 'p1', flags: { 'trpg-assistant': { entries: [`见 {@area 铁匠铺|${layerB}/b1}`] } } }] },
    { _id: 'note000000000002', name: '没人挂', pages: [] },
  ],
  folders: [],
  sources: [{ id: S, name: 't.geojson', reader: 'geojson', uses: [useA, useB], files: [], deps: [], entry: 't.geojson', view: {}, edits: {
    'towns/a1': { properties: { note: 'note000000000001', relatedPlaces: [`${layerB}/b1`] } },
    'towns/b1': { properties: { relatedPlaces: [`${layerA}/a1`] } },
  } }],
})

describe('① 来源对象：用途里编码的场景编号跟着换，笔记和关联对得上新对象', () => {
  const docsA = (): BaseDocs => docsOfMap(block(), 'SA')!
  it('instantiateDocs 之后：来源图层键的用途部分换成新场景，写在笔记里的 {@area} 指向新来源图层', () => {
    const d = docsA()
    d.notes = [...d.notes, { _id: 'note000000000009', name: '自己的', pages: [{ _id: 'p', flags: { 'trpg-assistant': { entries: [`{@area 镇|${layerA}/a1}`] } } }] }]
    const out = instantiateDocs(d, newId)
    const src = out.sources[0]!
    const use = (src.uses as Array<Doc>)[0]!
    const fresh = sourceLayerId(String(src.id), useKeyOf(use as never), 'towns')
    expect(String(use.scene)).not.toBe('SA')
    expect(JSON.stringify(out.notes)).toContain(`{@area 镇|${fresh}/a1}`)
    expect(JSON.stringify(out)).not.toContain('SA')
  })
  it('来源对象的笔记（edits 里的 note）：docsOfMap 把这篇笔记一起带走，放回来后挂接换成新笔记编号', () => {
    const d = docsA()
    expect(d.notes.map((x) => x._id)).toContain('note000000000001')
    expect(d.notes.map((x) => x._id)).not.toContain('note000000000002')
    const out = instantiateDocs(d, newId)
    const e = (out.sources[0]!.edits as Doc)['towns/a1'] as { properties: { note: string } }
    const mine = out.notes.find((x) => x.name === '关于酒馆')!
    expect(e.properties.note).toBe(mine._id)
    expect(e.properties.note).not.toBe('note000000000001')
  })
  it('正式写入（setFeatureProps 挂一篇普通战役笔记）之后再取：笔记还在', () => {
    const raw = setFeatureProps(block(), layerB, ['b1'], { note: 'note000000000002' }) as Doc
    const d = docsOfMap(raw, 'SB')!
    expect(d.notes.map((x) => x._id)).toContain('note000000000002')
  })
  it('同一批放两张图：两张图共用同一份来源时，互相的关联各自指向对方的新图层（同包不同图）', () => {
    const b = block()
    const out = placeCopies([{ map: 'SA', version: 'p', docs: docsOfMap(b, 'SA')! }, { map: 'SB', version: 'p', docs: docsOfMap(b, 'SB')! }], { atlas: 'F', parent: null }, [], newId)
    const [a, bb] = out
    const sa = a!.docs.sources[0]!, sb = bb!.docs.sources[0]!
    const newLayerA = sourceLayerId(String(sa.id), useKeyOf((sa.uses as never[])[0]), 'towns')
    const newLayerB = sourceLayerId(String(sb.id), useKeyOf((sb.uses as never[])[0]), 'towns')
    expect(((sa.edits as Doc)['towns/a1'] as { properties: { relatedPlaces: string[] } }).properties.relatedPlaces).toEqual([`${newLayerB}/b1`])
    expect(((sb.edits as Doc)['towns/b1'] as { properties: { relatedPlaces: string[] } }).properties.relatedPlaces).toEqual([`${newLayerA}/a1`])
    expect(JSON.stringify(a!.docs.notes)).toContain(`{@area 铁匠铺|${newLayerB}/b1}`)
  })
})

// ───────── ② 多场景 FVTT 图块原件 ─────────
describe('② 一份来源两张场景：按原场景身份（part）取，不取第一个', () => {
  const H = (c: string): string => c.repeat(64)
  const file = (path: string, h: string) => ({ hash: H(h), name: path.split('/').pop()!, path, size: 1, mime: 'image/png', asset: `trpg-asset/${H(h)}.png` })
  const doc = (scene: string, part?: string) => ({ id: 'SRC', name: '两场景.json', reader: 'fvtt', entry: 'world.json', files: [file('world.json', '0'), file('a/桌子.png', '1'), file('b/酒桶.png', '2')], uses: [{ as: 'data', scene, ...(part ? { part } : {}) }] })
  const sceneA = { _id: 'orgA', name: 'A', walls: [], tiles: [{ _id: 'same', x: 1, y: 1, width: 10, height: 10, texture: { src: 'a/桌子.png' } }] }
  const sceneB = { _id: 'orgB', name: 'B', walls: [], tiles: [{ _id: 'same', x: 99, y: 99, width: 20, height: 20, texture: { src: 'b/酒桶.png' } }] }
  const api = (d: ReturnType<typeof doc>) => {
    const loaded = { objects: new Map([['scenes', [{ value: sceneA }, { value: sceneB }]]]) }
    return useMapTileOrigin({ sources: ref([d] as never), loaded: () => new Map([[d.id, loaded as never]]), svc: () => ({ open: async () => loaded, withItem: async (l: unknown) => l }) as never })
  }
  it('库里放入后场景编号换了：按 part 取到对应那一张的同编号图块和贴图', async () => {
    const forB = api(doc('NEWB', 'orgB'))
    const t = (await forB.originalTileOf('NEWB', 'same'))!
    expect(t.x).toBe(99)
    expect((await forB.ownTileResources('NEWB')).list.map((x) => x.name)).toEqual(['酒桶'])
    const forA = api(doc('NEWA', 'orgA'))
    expect(((await forA.originalTileOf('NEWA', 'same'))!).x).toBe(1)
    expect((await forA.ownTileResources('NEWA')).list.map((x) => x.name)).toEqual(['桌子'])
  })
  it('没写 part 又分不清是哪张（两张场景、编号也对不上）：不猜，没有依据', async () => {
    const vague = api(doc('NEWX'))
    expect(await vague.originalTileOf('NEWX', 'same')).toBeNull()
    expect((await vague.ownTileResources('NEWX')).list).toEqual([])
  })
  it('part 在来源里找不到场景：不退回「取第一个」', async () => {
    const lost = api(doc('NEWB', 'gone'))
    expect(await lost.originalTileOf('NEWB', 'same')).toBeNull()
  })
})

// ───────── ③ 列转换 ─────────
describe('③ 换图层 / 复制：名称、类型列交叉互换，保留字段不丢', () => {
  it('交叉列名：a=名称、b=类型 换成 b=名称、a=类型 —— 值各归各位', () => {
    expect(alignColumns({ a: '酒馆', b: '场所' }, { name: 'a', category: 'b' }, { name: 'b', category: 'a' })).toEqual({ b: '酒馆', a: '场所' })
  })
  it('已有「name（来源）」不被盖掉：旧值另起不重名的备注名', () => {
    const out = alignColumns({ title: '酒馆', name: '旧值', 'name（来源）': '原有内容' }, { name: 'title' }, { name: 'name' })
    expect(out.name).toBe('酒馆')
    expect(out['name（来源）']).toBe('原有内容')
    expect(Object.values(out)).toContain('旧值')
    expect(Object.keys(out)).not.toContain('title')
    expect(Object.keys(out)).toHaveLength(3)
  })
  it('无关属性一个不丢', () => {
    const out = alignColumns({ a: '酒馆', x: 1, y: { k: 2 } }, { name: 'a' }, { name: 'b' })
    expect(out).toEqual({ b: '酒馆', x: 1, y: { k: 2 } })
  })
  const item = (props: Doc, name = '酒馆', category: string | null = '场所'): CopyItem => ({ key: 'L/1', geom: 'point', name, category, props, px: { type: 'Point', coordinates: [1, 1] }, srcLayerName: '源', srcLayerId: 'L' })
  it('复制：交叉列名同样各归各位（名称进目标名称列、类型进目标类型列）', () => {
    const f = copiedFeature(item({ a: '酒馆', b: '场所' }), { type: 'Point', coordinates: [1, 1] }, 'N', { name: 'b', category: 'a' }, ['a', 'b'])
    expect(f.properties).toMatchObject({ b: '酒馆', a: '场所' })
  })
  it('复制：目标列被无关属性占着、且已有「（来源）」备注：都留着，不覆盖', () => {
    const f = copiedFeature(item({ title: '酒馆', name: '旧值', 'name（来源）': '原有内容' }, '酒馆', null), { type: 'Point', coordinates: [1, 1] }, 'N', { name: 'name' }, ['title'])
    const p = f.properties as Doc
    expect(p.name).toBe('酒馆')
    expect(p['name（来源）']).toBe('原有内容')
    expect(Object.values(p)).toContain('旧值')
  })
})

// ───────── ④ 混合批量失败 ─────────
describe('④ 混合批量失败：只补偿本次动作写的，不整份覆盖别的修改', () => {
  const step = (id: string, before: Doc | null, after: Doc | null): DrawStep => ({ target: { type: 'feature', layer: 'L', id }, before, after })
  const mk = () => {
    const data = shallowRef<Doc>({ a: 0, other: 0 })
    const pushed: DrawStep[] = []
    const compensated: DrawStep[] = []
    const b = createBatch({ push: (s) => pushed.push(s), compensate: async (s) => { compensated.push(s); data.value = { ...data.value, a: 0 } } })
    return { b, data, pushed, compensated }
  }
  it('失败：只退回这一批自己写的（交给补偿的是这批的各件），期间别处的修改原样保留；历史不加', async () => {
    const x = mk()
    await expect(x.b.run(async () => { x.data.value = { ...x.data.value, a: 1 }; x.b.collect(step('1', { v: 0 }, { v: 1 })); x.data.value = { ...x.data.value, other: 5 }; throw new Error('后半失败') })).rejects.toThrow('后半失败')
    expect(x.data.value).toEqual({ a: 0, other: 5 })
    expect(x.compensated).toHaveLength(1)
    expect(groupOf(x.compensated[0]!.parts ?? [x.compensated[0]!])).not.toBeNull()
    expect(x.pushed).toHaveLength(0)
  })
  it('一件都没写就失败：不需要补偿', async () => {
    const x = mk()
    await expect(x.b.run(() => { throw new Error('校验不过') })).rejects.toThrow('校验不过')
    expect(x.compensated).toHaveLength(0)
  })
  it('补偿也失败：把写进去的部分记成一步历史（可撤销），错误里如实说明', async () => {
    const pushed: DrawStep[] = []
    const b = createBatch({ push: (s) => pushed.push(s), compensate: async () => { throw new Error('退回失败') } })
    await expect(b.run(() => { b.collect(step('1', null, { v: 1 })); throw new Error('后半失败') })).rejects.toThrow(/后半失败.*退回.*撤销/s)
    expect(pushed).toHaveLength(1)
  })
})

describe('① 补：导出时不带笔记，来源对象上的笔记挂接一并清掉；取回时带上', () => {
  it('sliceForExport 不选笔记：edits 里的 note 清空，别的修改还在', async () => {
    const { sliceForExport } = await import('../../src/core/map/library/export')
    const b = block()
    const { block: out } = sliceForExport(b, [{ id: 'SA', base: true, notes: false, state: false }], () => undefined)
    const e = ((out.sources as Doc[])[0]!.edits as Doc)['towns/a1'] as { properties: { note: unknown[]; relatedPlaces: string[] } }
    expect(e.properties.note).toEqual([])
    expect(e.properties.relatedPlaces).toHaveLength(1)
    const withNotes = sliceForExport(b, [{ id: 'SA', base: true, notes: true, state: false }], () => undefined).block
    expect((withNotes.journal as Doc[]).map((n) => n._id)).toContain('note000000000001')
  })
})

describe('⑤ 复制排除清单里的图块名：图库里的哈希文件名换成已有的贴图名', () => {
  const HASH = 'ab'.repeat(32)
  it('哈希文件名 → 来源原件表里的名字；对不上 → 「图库里的图」；普通文件名照旧', async () => {
    const { useMapBatch } = await import('../../src/stores/map-batch')
    const { computed } = await import('vue')
    const mk = (src: string, names: (s: string) => string | null) => {
      const api = useMapBatch({
        readOnly: ref(false), current: ref({ _id: 'S', width: 100, height: 100 } as never), level: ref(null), scenes: ref([{ _id: 'S', name: 'S', width: 100, height: 100 }] as never), base: ref(null), allLayers: computed(() => []) as never,
        featureItems: computed(() => ({ markers: [], streets: [], regions: [] })) as never, raw: ref({}) as never, featureAt: (() => null) as never, tileOf: () => ({ texture: { src } }), limited: () => false, undoMark: () => null,
        assetNameOf: names, deleteTiles: async () => ({ status: 'written' }) as never, batchStep: async (f: () => unknown) => f(), commitMany: (() => undefined) as never, write: () => undefined, rememberStep: () => undefined,
        clearSelection: () => undefined, select: () => undefined, selected: computed(() => null), open: () => undefined, openLevel: () => undefined, guide: ref(null), setGuide: () => undefined, afterCopy: () => undefined,
      } as never)
      api.openCopy([{ kind: 'tile', id: 't' }])
      return api.copyFlow.value!.excluded[0]!.name
    }
    expect(mk(`trpg-asset/${HASH}.png`, () => '桌子')).toBe('桌子')
    expect(mk(`trpg-asset/${HASH}.png`, () => null)).toBe('图库里的图')
    expect(mk('assets/木箱.png', () => '不该用')).toBe('木箱')
  })
})

describe('⑤ 前景高度：官方 v14 写在楼层的 elevation.top（vendor foundry.mjs _configureLevelTextures），渲染器和上层 / 下层读同一个值', () => {
  it('官方写法：数字 = 前景高度，null = 无穷高没有上层；新写法缺失才认旧写法', async () => {
    const { foregroundElevation } = await import('../../src/core/map/tile-edit')
    expect(foregroundElevation({ levels: [{ _id: 'L', elevation: { bottom: 0, top: 20 } }] }, 'L')).toBe(20)
    expect(foregroundElevation({ levels: [{ _id: 'L', elevation: { bottom: 0, top: 35 }, foreground: { elevation: 99 } }], foregroundElevation: 7 }, 'L')).toBe(35)
    expect(foregroundElevation({ levels: [{ _id: 'L', elevation: { bottom: 0, top: null } }], foregroundElevation: 7 }, 'L')).toBeNull()
    expect(foregroundElevation({ levels: [{ _id: 'L' }], foregroundElevation: 7 }, 'L')).toBe(7)
  })
  it('渲染器：前景画在 elevation.top；图块高度到了它就盖在前景上面，没到就在下面', async () => {
    const { sceneTilesOf } = await import('../../src/core/map/scene-frame')
    const sc = { width: 1000, height: 800, levels: [{ _id: 'L1', elevation: { bottom: 0, top: 20 }, foreground: { src: 'fg.png' } }], tiles: [
      { _id: 'low', x: 0, y: 0, width: 50, height: 50, elevation: 0, texture: { src: 'a.png', anchorX: 0, anchorY: 0 } },
      { _id: 'up', x: 0, y: 0, width: 50, height: 50, elevation: 20, texture: { src: 'b.png', anchorX: 0, anchorY: 0 } },
    ] }
    const order = sceneTilesOf(sc as never).sort((a, b) => a.order[0] - b.order[0] || a.order[1] - b.order[1]).map((t) => t.id)
    const fg = order.findIndex((x) => x.startsWith('foreground'))
    expect(fg).toBeGreaterThanOrEqual(0)
    expect(order.indexOf('low')).toBeLessThan(fg)
    expect(fg).toBeLessThan(order.indexOf('up'))
  })
})
