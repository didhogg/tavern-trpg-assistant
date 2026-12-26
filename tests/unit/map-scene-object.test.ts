/* eslint-disable @typescript-eslint/no-explicit-any -- 存档和界面结果按原样读 */
// 单元 3A §5.6「一个对象，一处解析」：真实导入的书图钉、场景图钉、导入绘图、用户图钉，各入口打开的是同一个对象，
//   改到同一处、各出口跟着变、撤销逐字还原、重开还在。测试里不给导入的图钉加任何记号。
import { existsSync, readFileSync } from 'node:fs'
import { SCENE_NEARBY } from '../../src/core/map/scene-view'
import { putFile } from '../../src/core/map/file-ops'
import { useKeyOf } from '../../src/core/map/sources/records'
import { describe, expect, it } from 'vitest'
import { effectScope, nextTick } from 'vue'
import { getActivePinia, setActivePinia, type Pinia } from 'pinia'
import { bench } from '../helpers/map-bench'
import { importPicks } from '../../src/ui/libview/map-actions'

type Row = Record<string, any>
type B = Awaited<ReturnType<typeof bench>>
const id = (tag: string): string => `${tag}${'0'.repeat(16)}`.slice(0, 16)
const img = (name: string, areas: string[]): Row => ({ type: 'image', imageType: 'map', id: name, title: `图${name}`, href: { type: 'internal', path: `adventure/X/${name}.webp` }, width: 800, height: 600, mapRegions: areas.map((area) => ({ area, points: [[10, 10], [60, 10], [60, 60]] })) })
const data = [{ type: 'section', id: '000', name: '章', entries: [img('甲', ['s1']), { type: 'entries', id: 's1', name: '陷阱', entries: ['正文'] }] }]
const shelf = { 'cn-official|adventure|X': { head: { id: 'X', name: '小书', source: 'X', contents: [{ name: '章' }] }, data } }
const SCENE = 'sceneFoundry0001'
const foundry = (): Row => ({
  _id: SCENE, name: '营地', width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5, units: 'ft' }, levels: [{ _id: 'a', name: '一层', background: { src: 'bg.png' } }], walls: [], lights: [], sounds: [], tiles: [], tokens: [], regions: [],
  notes: [{ _id: id('pinF'), x: 300, y: 300, text: '篝火', levels: [] }],
  drawings: [{ _id: id('drawF'), x: 500, y: 500, shape: { type: 'r', width: 100, height: 40 }, text: '警戒线', fontSize: 30, hidden: false, levels: ['a'] }],
})
const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0))

/** 每个台子认准自己的 pinia：别的台子残留的计时器会把当前的切走。 */
const PINIA = new WeakMap<object, Pinia>()
const mine = (b: B): void => { setActivePinia(PINIA.get(b)!) }
const started = async (s: Parameters<typeof bench>[0]): Promise<B> => { const b = await bench(s); PINIA.set(b, getActivePinia()!); return b }
/** 一本书的图钉和一张 Foundry 场景。 */
async function world(): Promise<{ b: B; book: { scene: string; id: string } }> {
  const b = await started(shelf)
  await importPicks(b.map, [{ set: 'cn-official', prop: 'adventure', corpus: 'X', maps: [], whole: true } as never], { atlas: { name: '小书' }, parent: null } as never)
  const files = [new File([JSON.stringify(foundry())], 'camp.scene.json', { type: 'application/json' }), new File([png], 'bg.png', { type: 'image/png' })]
  const a = (await b.map.analyzeBatch(files.map((f) => ({ file: f, path: f.name })) as never)).analysis!
  await b.map.placePlan(a, b.map.buildPlan(a, { mode: 'new', atlas: { name: '营地集' }, parent: null, name: '' } as never), { open: false })
  const s = b.raw().scenes.find((x: Row) => x.notes.length && x._id !== SCENE && x.name !== '营地')!
  return { b, book: { scene: s._id, id: s.notes[0]._id } }
}
const campId = (b: B): string => b.raw().scenes.find((x: Row) => x.name === '营地')!._id
async function stand(b: B, scene: string): Promise<void> { await b.map.ensureSources(scene); b.map.open(scene); await nextTick(); await new Promise((r) => setTimeout(r, 30)) }
/** 右栏现在出的那一份说明。 */
async function pane(b: B): Promise<{ kind: string; id: string; model: Row } | null> {
  const what = b.map.paneOf(b.map.selected)
  if (!what) return null
  const make = what.kind === 'feature' ? (await import('../../src/ui/map-next/object/feature')).useFeatureModel : what.kind === 'pin' ? (await import('../../src/ui/map-next/object/pin')).usePinModel : (await import('../../src/ui/map-next/object/scene')).useSceneModel
  mine(b)
  const scope = effectScope(), model = scope.run(() => make(what.id))!
  await nextTick()
  const out = { kind: what.kind, id: what.id, model: model.value as Row }
  scope.stop()
  return out
}
type Target = { scene: string; collection: 'notes' | 'drawings'; id: string; name: string }
const targets = (b: B, book: { scene: string; id: string }): Target[] => [
  { scene: book.scene, collection: 'notes', id: book.id, name: '' },
  { scene: campId(b), collection: 'notes', id: id('pinF'), name: '篝火' },
  { scene: campId(b), collection: 'drawings', id: id('drawF'), name: '警戒线' },
]
const thing = (b: B, t: Target): Row | undefined => b.map.thingsOf(t.scene).byKey.get(`${t.collection}:${t.id}`)
const oldKey = (b: B, t: Target): string => { const l = b.map.allLayers.find((x: Row) => x.scene === t.scene && x.id.endsWith(`%2F${t.collection}`) && x.features.some((f: Row) => f.id === t.id))!; return `${l.id}/${t.id}` }

/** 每个入口都走界面真正调用的那个函数。 */
const ENTRIES: Array<[string, (b: B, t: Target) => Promise<void>]> = [
  ['左栏和画布（叠选、单击）', async (b, t) => { b.map.openSceneObject(t.collection, t.id, t.scene) }],
  ['附近', async (b, t) => { b.map.openThing(`${t.collection}:${t.id}`) }],
  ['搜索', async (_b, t) => { const { useMapNav } = await import('../../src/ui/map-next/nav'); await useMapNav().goFeature({ key: `${t.collection}:${t.id}`, label: '', layer: SCENE_NEARBY, layerName: '场景物件', scene: t.scene } as never) }],
  ['笔记和关联', async (_b, t) => { const { goToObject } = await import('../../src/ui/map-next/notes/open-target'); goToObject({ scene: t.scene, field: t.collection, id: t.id }) }],
  ['旧链接、旧挂接', async (b, t) => { b.map.goToFeature(oldKey(b, t)) }],
]

describe('各入口打开的是同一个对象', () => {
  it.each(ENTRIES)('%s', async (_name, enter) => {
    const { b, book } = await world()
    for (const t of targets(b, book)) {
      await stand(b, t.scene); b.map.clearSelection()
      mine(b); await enter(b, t); await nextTick()
      const p = (await pane(b))!
      expect([p?.kind, p?.id], `${t.collection}:${t.id}`).toEqual(['feature', oldKey(b, t)])
      expect(p.model.holder).toEqual({ kind: 'embedded', scene: t.scene, field: t.collection, id: t.id })
      expect(p.model.name).toBe(thing(b, t)!.name)
    }
  }, 30_000)
  it('书图钉右栏读得到那一节正文；导入来的图钉还能再放几篇', async () => {
    const { b, book } = await world()
    await stand(b, book.scene); b.map.openSceneObject('notes', book.id, book.scene)
    const p = (await pane(b))!, rows = b.map.heldRowsOf(p.model.holder)
    expect(rows).toHaveLength(1)
    expect(JSON.stringify(b.raw().journal.find((n: Row) => n._id === rows[0]!.note))).toContain('正文')
    const { imported, noPlace } = await import('../../src/ui/map-next/notes/pick-notes')
    expect(noPlace(p.model.holder, imported)).toBeNull()
    const more = await b.map.createNote({ name: '另一篇' }); b.map.attachScope(p.model.holder, more, 'whole')
    expect(b.map.heldRowsOf(p.model.holder).map((r: Row) => r.note)).toEqual([rows[0]!.note, more])
  }, 30_000)
  it('左栏【笔记】里一个图钉只有一行', async () => {
    const { b, book } = await world()
    await stand(b, book.scene)
    const { useNotePlaces } = await import('../../src/ui/map-next/notes/use-places')
    mine(b)
    const scope = effectScope(), places = scope.run(() => useNotePlaces())!
    await nextTick()
    const rows: string[] = []
    const walk = (n: Row): void => { if (String(n.key).includes(book.id)) rows.push(n.key); n.kids.forEach(walk) }
    places.groups.value.maps.forEach(walk)
    scope.stop()
    expect(rows).toHaveLength(1)
  }, 30_000)
  it('一张图几百个图钉都挂着笔记：左栏【笔记】不卡', async () => {
    const b = await started(shelf), N = 800, big = foundry()
    big.notes = Array.from({ length: N }, (_, i) => ({ _id: id(`n${i}x`), x: i, y: i, text: `钉${i}`, levels: [] }))
    const a = (await b.map.analyzeBatch([{ file: new File([JSON.stringify(big)], 'big.scene.json'), path: 'big.scene.json' }] as never)).analysis!
    await b.map.placePlan(a, b.map.buildPlan(a, { mode: 'new', atlas: { name: '大' }, parent: null, name: '' } as never), { open: false })
    b.touch((m) => { m.journal = big.notes.map((_x: Row, i: number) => ({ _id: `j${String(i).padStart(15, '0')}`, name: `笔记${i}`, pages: [] })); m.noteLinks = big.notes.map((x: Row, i: number) => ({ holder: { kind: 'embedded', scene: m.scenes[0]._id, field: 'notes', id: x._id }, note: `j${String(i).padStart(15, '0')}` })) })
    await stand(b, b.raw().scenes[0]._id)
    const { useNotePlaces } = await import('../../src/ui/map-next/notes/use-places')
    mine(b)
    const scope = effectScope(), places = scope.run(() => useNotePlaces())!, from = performance.now()
    let rows = 0
    const walk = (n: Row): void => { if (n.kind === 'spot') rows++; n.kids.forEach(walk) }
    places.groups.value.maps.forEach(walk)
    const spent = performance.now() - from; scope.stop()
    expect(rows).toBe(N)
    expect(spent).toBeLessThan(1500)
  }, 30_000)
  it('书图钉右栏有出处；用户自己放的图钉照旧', async () => {
    const { b, book } = await world()
    await stand(b, book.scene); b.map.openSceneObject('notes', book.id, book.scene)
    expect((await pane(b))!.model.source).toBeTruthy()
    await stand(b, campId(b))
    const mine = await b.map.addNotePin(campId(b), await b.map.createNote({ name: '我的' }), null, { x: 700, y: 700 })
    await nextTick(); b.map.openSceneObject('notes', mine.id, campId(b))
    expect((await pane(b))!.kind).toBe('pin')
  }, 30_000)
})

describe('改到来源那一处，各出口跟着变，撤销逐字还原，重开还在', () => {
  it.each([0, 1, 2])('第 %i 件：改名、图标 / 类型、秘密、挪位置、删除', async (i) => {
    const { b, book } = await world(), t = targets(b, book)[i]!
    await stand(b, t.scene); b.map.openSceneObject(t.collection, t.id, t.scene)
    const key = oldKey(b, t), sceneRaw = JSON.stringify(b.raw().scenes)
    const steps: Array<[string, () => Promise<void> | void, () => Promise<void> | void]> = [
      ['改名', async () => { await (await pane(b))!.model.rename('改过的名字') }, () => expect(thing(b, t)!.name).toBe('改过的名字')],
      ...(t.collection === 'notes' ? [['图标', () => { b.map.setFeatureIcon(key, { src: 'https://x/fire.svg' } as never) }, () => expect(thing(b, t)!.look?.icon.src).toBe('https://x/fire.svg')] as [string, () => void, () => void]] : []),
      ['挪位置', () => { b.map.reshapeFeature(key, (t.collection === 'notes' ? { type: 'Point', coordinates: [640, 480] } : { type: 'Polygon', coordinates: [[[600, 600], [700, 600], [700, 640], [600, 640], [600, 600]]] }) as never) },
        () => { if (t.collection === 'notes') expect(thing(b, t)!.shape).toMatchObject({ x: 640, y: 480 }); else expect(thing(b, t)!.drawing.box).toMatchObject({ x: 650, y: 620 }) }],
      ['设为秘密', async () => { (await pane(b))!.model.act('secret') }, () => { expect(thing(b, t)!.secret).toBe(true); b.map.setSight('limited'); expect(thing(b, t)).toBeUndefined(); expect(b.map.thingState({ scene: t.scene, field: t.collection, id: t.id }).state).toBe('hidden'); b.map.setSight('full') }],
      ['删除', () => { b.map.deleteFeatureAt(key) }, () => { expect(thing(b, t)).toBeUndefined(); expect(b.map.thingState({ scene: t.scene, field: t.collection, id: t.id }).state).toBe('gone') }],
    ]
    for (const [name, run, check] of steps) {
      const before = JSON.stringify(b.raw())
      await run(); await nextTick()
      expect(JSON.stringify(b.raw()), `${name}要写进去`).not.toBe(before)
      await check()
      expect(JSON.stringify(b.raw().scenes), `${name}不写场景原件`).toBe(sceneRaw)
      // 重开：同一份存档换一次载入，结果一样
      const kept = thing(b, t)?.name
      b.load(b.raw()); await stand(b, t.scene)
      expect(thing(b, t)?.name).toBe(kept)
    }
  }, 60_000)
  it.each([0, 1, 2])('第 %i 件：撤销逐字还原', async (i) => {
    const { b, book } = await world(), t = targets(b, book)[i]!
    await stand(b, t.scene); b.map.openSceneObject(t.collection, t.id, t.scene)
    const before = JSON.stringify(b.raw())
    await (await pane(b))!.model.rename('改过的名字'); await b.map.undoDraw()
    expect(JSON.stringify(b.raw())).toBe(before)
    b.map.deleteFeatureAt(oldKey(b, t)); await b.map.undoDraw()
    expect(JSON.stringify(b.raw())).toBe(before)
  }, 30_000)
  it('挂在场景对象上的笔记和关联：右栏读得到，删的时候一起断、撤销接回', async () => {
    const { b, book } = await world(), t = targets(b, book)[1]!
    await stand(b, t.scene)
    const holder = { kind: 'embedded', scene: t.scene, field: t.collection, id: t.id } as never
    const note = await b.map.createNote({ name: '守夜记' }); b.map.attachScope(holder, note, 'whole')
    b.map.addRels({ kind: 'scene', scene: t.scene }, [holder])
    const feature = { kind: 'feature', layer: oldKey(b, t).split('/')[0]!, feature: t.id } as never
    expect(b.map.heldOf(feature).map((x: Row) => x.note)).toContain(note)
    const before = JSON.stringify(b.raw())
    b.map.deleteFeatureAt(oldKey(b, t))
    expect(b.map.relsOf({ kind: 'scene', scene: t.scene })).toEqual([])
    await b.map.undoDraw()
    expect(JSON.stringify(b.raw())).toBe(before)
  }, 30_000)
  it('整类都是秘密、或整类删光：左栏不另冒出一行', async () => {
    const { b, book } = await world(), t = targets(b, book)[2]!
    await stand(b, t.scene); b.map.openSceneObject(t.collection, t.id, t.scene)
    ;(await pane(b))!.model.act('secret')
    b.map.setSight('limited'); expect(b.map.sceneLayers).toEqual([]); b.map.setSight('full')
    b.map.deleteFeatureAt(oldKey(b, t)); expect(b.map.sceneLayers).toEqual([])
  }, 30_000)
  it('只读不能改；限知看不见的打不开', async () => {
    const { b } = await world(), t = targets(b, { scene: '', id: '' })[1]!
    await stand(b, t.scene); b.map.openSceneObject(t.collection, t.id, t.scene)
    const key = oldKey(b, t)
    ;(await pane(b))!.model.act('secret'); b.map.setSight('limited'); b.map.clearSelection()
    expect(b.map.openSceneObject(t.collection, t.id, t.scene)).toBe(false)
    expect(b.map.selected).toBeNull()
    b.map.setSight('full')
    b.campaign.readOnly = true
    const was = JSON.stringify(b.raw())
    expect(() => b.map.renameFeature(key, 'x')).toThrow()
    expect(JSON.stringify(b.raw())).toBe(was)
  }, 30_000)
})

describe('不认错图', () => {
  /** 营地场景的来源记录和它那一处用途。 */
  const landing = (b: B, scene: string): { source: string; use: string } => { const s = b.raw().sources.find((x: Row) => x.reader === 'fvtt' && x.uses.some((u: Row) => u.scene === scene))!; return { source: s.id, use: useKeyOf(s.uses.find((u: Row) => u.scene === scene)) } }
  it('同一份来源另放到别的图：改一张，另一张不动', async () => {
    const { b, book } = await world(), t = targets(b, book)[1]!, was = b.raw(), ref = { kind: 'source', ...landing(b, t.scene) } as const
    b.load(putFile(was, ref, { scene: t.scene, level: null }, { scene: book.scene, level: null, as: 'data' }, 'also'))
    await stand(b, book.scene)
    const copy = b.map.sceneLayers.find((l: Row) => l.features.some((f: Row) => f.id === t.id))! // 那张图的场景原件里没有它：照普通数据图层看得见
    b.map.renameFeature(`${copy.id}/${t.id}`, '副本改名')
    expect(thing(b, t)!.name).toBe('篝火')
    await stand(b, t.scene); b.map.renameFeature(oldKey(b, t), '原件改名')
    expect(thing(b, t)!.name).toBe('原件改名')
    expect(b.map.featureLabel(`${copy.id}/${t.id}`)).toBe('副本改名')
  }, 30_000)
  it('同一个文件再导一次、另存为新：两张图同编号，各改各的', async () => {
    const { b } = await world(), first = campId(b)
    const files = [new File([JSON.stringify(foundry())], 'camp.scene.json', { type: 'application/json' }), new File([png], 'bg.png', { type: 'image/png' })]
    const a = (await b.map.analyzeBatch(files.map((f) => ({ file: f, path: f.name })) as never)).analysis!, plan: Row = b.map.buildPlan(a, { mode: 'new', atlas: { name: '第二份' }, parent: null, name: '' } as never)
    plan.vtt = Object.fromEntries(plan.maps.map((m: Row) => [m.key, 'copy']))
    await b.map.placePlan(a, plan as never, { open: false })
    const second = b.raw().scenes.map((s: Row) => s._id).find((x: string) => x !== first && b.raw().scenes.find((s: Row) => s._id === x).drawings?.length)!
    const one: Target = { scene: first, collection: 'notes', id: id('pinF'), name: '' }, twoId = b.raw().scenes.find((s: Row) => s._id === second).notes[0]._id, two: Target = { ...one, scene: second, id: twoId }
    await stand(b, second); b.map.openSceneObject('notes', twoId, second)
    await (await pane(b))!.model.rename('第二张改名')
    expect([thing(b, one)!.name, thing(b, two)!.name]).toEqual(['篝火', '第二张改名'])
    await stand(b, first); b.map.renameFeature(oldKey(b, one), '第一张改名')
    expect([thing(b, one)!.name, thing(b, two)!.name]).toEqual(['第一张改名', '第二张改名'])
  }, 30_000)
  it('来源挪到另一层：改动跟着，还是同一件', async () => {
    const { b, book } = await world(), t = targets(b, book)[1]!
    await stand(b, t.scene); b.map.renameFeature(oldKey(b, t), '改过')
    const level = b.raw().scenes.find((s: Row) => s._id === t.scene).levels[0]._id
    b.load(putFile(b.raw(), { kind: 'source', ...landing(b, t.scene) }, { scene: t.scene, level: null }, { scene: t.scene, level, as: 'data' }, 'move'))
    await stand(b, t.scene)
    expect(thing(b, t)!.name).toBe('改过')
    expect(b.map.sceneObject({ scene: t.scene, collection: t.collection, id: t.id }).write).toEqual({ to: 'source', key: oldKey(b, t) })
  }, 30_000)
  it('没有来源的：改场景自己那一条，能撤销', async () => {
    const { b, book } = await world(), t = targets(b, book)[2]!
    b.touch((m) => { m.sources = m.sources.filter((s: Row) => !s.uses.some((u: Row) => u.scene === t.scene)) })
    await stand(b, t.scene); b.map.openSceneObject(t.collection, t.id, t.scene)
    const p = (await pane(b))!, before = JSON.stringify(b.raw())
    expect(p.kind).toBe('object')
    await p.model.rename('场景里改的'); expect(thing(b, t)!.name).toBe('场景里改的')
    await b.map.undoDraw(); expect(b.raw()).toEqual(JSON.parse(before))
  }, 30_000)
  it('旧键对不上用途：认不出，不指到第一条', async () => {
    const { b } = await world(), t = targets(b, { scene: '', id: '' })[1]!
    await stand(b, t.scene)
    const key = oldKey(b, t), wrong = key.replace(encodeURIComponent(`data:${t.scene}:`), encodeURIComponent('data:elsewhere:'))
    expect(wrong).not.toBe(key)
    const [layer, feature] = wrong.split('/')
    expect(b.map.objectRef({ kind: 'feature', layer, feature })).toEqual({ kind: 'feature', layer, feature })
    b.map.clearSelection()
    b.map.goToFeature(wrong); await new Promise((r) => setTimeout(r, 50))
    expect(b.map.selected).toBeNull()
  }, 30_000)
  it('拆出一层成新图：改过的跟过去，两张图各改各的', async () => {
    const { b, book } = await world(), t = targets(b, book)[2]!, raw = b.raw(), camp = raw.scenes.find((s: Row) => s._id === t.scene)
    camp.levels.push({ _id: 'b', name: '二层', background: { src: camp.levels[0].background.src } }); b.load(raw)
    await stand(b, t.scene); b.map.renameFeature(oldKey(b, t), '改过的线')
    const out = await b.map.splitLevel(t.scene, 'a', { name: '拆出来的' }), moved: Target = { ...t, scene: out.id! }
    await stand(b, moved.scene)
    expect(thing(b, moved)!.name).toBe('改过的线')
    b.map.openSceneObject(moved.collection, moved.id, moved.scene)
    await (await pane(b))!.model.rename('新图里改')
    expect(thing(b, moved)!.name).toBe('新图里改')
    expect(thing(b, t)?.name ?? null).not.toBe('新图里改')
    expect(b.map.sceneLayers.map((l: Row) => l.id)).toEqual([]) // 没跟着搬的那几类不另冒出一层
  }, 30_000)
})

describe('重开、导出再导入', () => {
  it('改过名、换过图标、挪过位置的图钉和绘图，导进空战役还是改过的样子，还能接着改', async () => {
    const { b, book } = await world(), list = targets(b, book)
    for (const t of list) { await stand(b, t.scene); b.map.renameFeature(oldKey(b, t), `改过 ${t.collection}`); if (t.collection === 'notes') { b.map.setFeatureIcon(oldKey(b, t), { src: 'https://x/fire.svg' } as never); b.map.reshapeFeature(oldKey(b, t), { type: 'Point', coordinates: [111, 222] } as never) } }
    for (const scene of new Set(list.map((t) => t.scene))) {
      const bytes = await b.map.exportCampaign([{ id: scene, base: true, notes: true, state: false }])
      const c = await started(shelf), pkg = await c.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave'))
      await c.map.placeMapPackage(pkg!, [scene])
      const to = (c.map.scenes[0] as Row)._id
      await stand(c, to)
      // 导进来的数据等用户点「重新读取」；没读之前只能看，写明原因
      expect(c.map.sceneObject({ scene: to, collection: 'notes', id: list.find((x) => x.scene === scene)!.id }).write).toMatchObject({ to: 'none', why: expect.stringContaining('还没读出来') })
      for (const [id] of [...c.map.sourceErrors]) await c.map.rebuildSource(id)
      await stand(c, to)
      for (const t of list.filter((x) => x.scene === scene)) {
        const now = { ...t, scene: to }
        expect(thing(c, now)!.name).toBe(`改过 ${t.collection}`)
        if (t.collection === 'notes') { expect(thing(c, now)!.shape).toMatchObject({ x: 111, y: 222 }); expect(thing(c, now)!.look?.icon.src).toBe('https://x/fire.svg') }
        c.map.openSceneObject(t.collection, t.id, to)
        await (await pane(c))!.model.rename('导入后又改'); expect(thing(c, now)!.name).toBe('导入后又改')
      }
    }
  }, 60_000)
})

const DOTMM = '/Users/xxx/DND- reference（DO NO DELETE！）/地图数据/tychmaps-dotmm-VTT/assets/level01/vtt-data/scenes/Level1-E.scene.json'
describe.skipIf(!existsSync(DOTMM))('真实 Foundry 场景', () => {
  it('每个图钉、每个绘图：打得开、改得动、撤得回', async () => {
    const b = await started({}), raw = JSON.parse(readFileSync(DOTMM, 'utf8')) as Row
    const a = (await b.map.analyzeBatch([{ file: new File([JSON.stringify(raw)], 'Level1-E.scene.json'), path: 'Level1-E.scene.json' }] as never)).analysis!
    await b.map.placePlan(a, b.map.buildPlan(a, { mode: 'new', atlas: { name: 'D' }, parent: null, name: '' } as never), { open: false })
    const scene = b.raw().scenes[0]._id
    await stand(b, scene)
    const all: Target[] = (['notes', 'drawings'] as const).flatMap((collection) => raw[collection].map((x: Row) => ({ scene, collection, id: x._id, name: '' })))
    expect(all).toHaveLength(raw.notes.length + raw.drawings.length)
    for (const t of all) {
      expect(b.map.openSceneObject(t.collection, t.id, scene)).toBe(true)
      const before = JSON.stringify(b.raw()), p = (await pane(b))!
      expect(p.kind).toBe('feature')
      await p.model.rename('真原件改名'); expect(thing(b, t)!.name).toBe('真原件改名')
      await b.map.undoDraw(); expect(JSON.stringify(b.raw())).toBe(before)
    }
  }, 60_000)
})
