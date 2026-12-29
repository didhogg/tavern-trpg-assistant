/* eslint-disable @typescript-eslint/no-explicit-any -- 场景原件和界面结果按原样读 */
// 单元 3A §5.5「各出口对照」：每种集合一件普通的、一件秘密的，都挂笔记和关联；全知、限知各跑一遍，
//   逐个出口比完整名单：左栏、附近、顶栏搜索、左栏【笔记】和图钉支路、关联、@ 候选、画、单击 / 右键。
import { editKey } from '../../src/core/map/sources/records'
import { describe, expect, it } from 'vitest'
import { getActivePinia, setActivePinia } from 'pinia'
import { effectScope, nextTick } from 'vue'
import { bench } from '../helpers/map-bench'
import { sceneThings, sceneView } from '../../src/core/map/scene-view'
import { sourceLayerId } from '../../src/core/map/content/views'
import { useKeyOf } from '../../src/core/map/sources/records'
import { refKey, type HolderRef } from '../../src/core/map/refs'

type Row = Record<string, any>
const F = 'trpg-assistant', S = 'sceneExits000001'
const sec = { [F]: { secret: true } }
const id = (tag: string): string => `${tag}${'0'.repeat(16)}`.slice(0, 16)
const O = 500
const square = (x: number, y: number): number[] => [x, y, x + 10, y, x + 10, y + 10, x, y + 10]
/** [集合, 编号, 原件] —— 每种两件，第二件是秘密。 */
const THINGS: Array<[string, string, Row]> = [
  ['walls', id('wallA'), { c: [O, O, O + 20, O], flags: {} }], ['walls', id('wallS'), { c: [O, O + 4, O + 20, O + 4], flags: sec }],
  ['walls', id('doorA'), { c: [O, O + 8, O + 20, O + 8], door: 1, flags: {} }], ['walls', id('doorS'), { c: [O, O + 12, O + 20, O + 12], door: 1, flags: sec }],
  ['lights', id('lampA'), { x: O + 2, y: O + 2, config: {}, flags: {} }], ['lights', id('lampS'), { x: O + 3, y: O + 3, config: {}, flags: sec }],
  ['sounds', id('soundA'), { x: O + 4, y: O + 4, radius: 5, flags: {} }], ['sounds', id('soundS'), { x: O + 5, y: O + 5, radius: 5, flags: sec }],
  ['tokens', id('tokenA'), { name: '卫兵', x: O, y: O, width: 0.2, height: 0.2, flags: {} }], ['tokens', id('tokenS'), { name: '巫妖', x: O, y: O, width: 0.2, height: 0.2, hidden: true, flags: {} }],
  ['tiles', id('tileA'), { x: O, y: O, width: 30, height: 30, texture: { src: 'a.webp', anchorX: 0, anchorY: 0 }, flags: {} }], ['tiles', id('tileS'), { x: O, y: O, width: 30, height: 30, hidden: true, texture: { src: 'b.webp', anchorX: 0, anchorY: 0 }, flags: {} }],
  ['drawings', id('drawA'), { text: '记号', x: O, y: O, shape: { type: 'r', width: 25, height: 25 }, flags: {} }], ['drawings', id('drawS'), { text: '密记', x: O, y: O, hidden: true, shape: { type: 'r', width: 25, height: 25 }, flags: {} }],
  ['regions', id('regionA'), { name: '大厅', shapes: [{ type: 'polygon', points: square(O, O) }], flags: {} }], ['regions', id('regionS'), { name: '宝库', hidden: true, shapes: [{ type: 'polygon', points: square(O, O) }], flags: {} }],
  ['notes', id('pinA'), { x: O + 6, y: O + 6, text: '路标', flags: { [F]: { pin: true } } }], ['notes', id('pinS'), { x: O + 7, y: O + 7, text: '暗记', flags: { [F]: { pin: true, secret: true } } }],
]
const SECRET = new Set(THINGS.filter(([, i]) => /S0/.test(i)).map(([c, i]) => `${c}:${i}`))
const ALL = THINGS.map(([c, i]) => `${c}:${i}`)
const holder = (key: string): HolderRef => ({ kind: 'embedded', scene: S, field: key.split(':')[0]!, id: key.split(':')[1]! })
const noteOf = (key: string): string => `j${key.split(':')[1]!.slice(0, 15)}`
const scene = (): Row => {
  const out: Row = { _id: S, name: '对照场', width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100, distance: 5 }, levels: [{ _id: 'a', name: '一层', background: { src: 'https://x/a.png' } }], walls: [], lights: [], sounds: [], tiles: [], tokens: [], drawings: [], regions: [], notes: [], flags: {} }
  for (const [c, i, x] of THINGS) out[c].push({ _id: i, ...(c === 'tokens' ? { level: 'a' } : { levels: ['a'] }), ...x })
  return out
}
const page = (key: string): Row => ({ _id: noteOf(key), name: `笔记 ${key}`, pages: [{ _id: `p${noteOf(key).slice(0, 15)}`, name: '页', type: 'text', text: { content: '<p>x</p>', format: 1 } }] })

async function open(sight: 'full' | 'limited'): Promise<any> {
  const b = await bench({})
  b.touch((m) => {
    m.scenes = [scene()]
    m.journal = ALL.map(page)
    m.noteLinks = ALL.map((k) => ({ holder: holder(k), note: noteOf(k) }))
    m.relLinks = ALL.map((k) => ({ holder: { kind: 'scene', scene: S }, type: 'entity', to: holder(k) }))
  })
  b.map.open(S); b.map.setSight(sight)
  b.map.placeParty({ x: O, y: O })
  await nextTick()
  return b
}
/** 这一种视角下应该看得见的对象。 */
const seen = (sight: 'full' | 'limited'): string[] => (sight === 'full' ? ALL : ALL.filter((k) => !SECRET.has(k))).slice().sort()
const sorted = (l: Iterable<string>): string[] => [...new Set(l)].sort()

describe.each(['full', 'limited'] as const)('各出口对照 · %s', (sight) => {
  const want = seen(sight)
  it('左栏、画、附近、顶栏搜索', async () => {
    const b = await open(sight)
    expect(sorted(b.map.sceneObjects.items.map((i: Row) => i.key))).toEqual(want)
    const { withAll } = await import('../../src/core/map/scene-view')
    b.map.setHidden(withAll(b.map.hiddenKeys, b.map.sceneObjects.items, true, 'a'))
    expect(sorted(b.map.sceneObjects.paint.map((i: Row) => i.key))).toEqual(want)
    expect(sorted(b.map.nearbyVisible.map((r: Row) => r.key))).toEqual(want)
    const names = new Set<string>(b.map.sceneObjects.items.map((i: Row) => i.name))
    const found: string[] = []
    for (const n of names) for (const h of await b.map.searchFeatures(n, { scene: S })) found.push(h.key)
    expect(sorted(found)).toEqual(want)
    b.map.setHidden(withAll(b.map.hiddenKeys, b.map.sceneObjects.items, false, 'a'))
    expect(b.map.sceneObjects.paint).toEqual([])
  })
  it('左栏【笔记】和图钉支路', async () => {
    const b = await open(sight)
    const { useNotePlaces } = await import('../../src/ui/map-next/notes/use-places')
    const scope = effectScope(), places = scope.run(() => useNotePlaces())!
    const got: string[] = []
    const walk = (n: Row): void => { got.push(...n.notes.map((x: Row) => x.note)); n.kids.forEach(walk) }
    places.groups.value.maps.forEach(walk)
    expect(sorted(got)).toEqual(sorted(want.map(noteOf)))
    expect(sorted(b.map.pinsOf(S).map((p: Row) => `notes:${p.id}`))).toEqual(want.filter((k) => k.startsWith('notes:')))
    scope.stop()
  })
  it('关联', async () => {
    await open(sight)
    const mine = getActivePinia()!
    const { useLinks } = await import('../../src/ui/map-next/related/use-links')
    setActivePinia(mine) // 别的台子残留的计时器会把当前 pinia 切走
    const scope = effectScope(), links = scope.run(() => useLinks(() => ({ kind: 'scene', scene: S })))!
    const got: string[] = [], gone: string[] = []
    const walk = (n: Row): void => { if (n.item) { got.push(n.item.key); if (n.gone) gone.push(n.item.key) } n.kids.forEach(walk) }
    links.trees.value.map.forEach(walk)
    expect(sorted(got)).toEqual(sorted(want.map((k) => refKey(holder(k)))))
    expect(gone).toEqual([])
    scope.stop()
  })
  it('@ 候选只给看得见的', async () => {
    await open(sight)
    const { useNotesUi } = await import('../../src/ui/map-next/notes/use-notes')
    const scope = effectScope(), ui = scope.run(() => useNotesUi())!
    const keys = ui.candidates(' ').concat(...['图块', '路标', '暗记', '一层'].map((q) => ui.candidates(q))).filter((c: Row) => c.key.startsWith('m:')).map((c: Row) => { const [, field, x] = c.key.slice(2).split('/'); return `${field}:${x}` })
    expect(sorted(keys)).toEqual(sorted([...want.filter((k) => /^(tiles|notes):/.test(k)), 'levels:a']))
    scope.stop()
  })
  it('单击、右键、拖笔记：同一份命中', async () => {
    const b = await open(sight)
    const { withAll } = await import('../../src/core/map/scene-view')
    b.map.setHidden(withAll(b.map.hiddenKeys, b.map.sceneObjects.items, true, 'a'))
    const { hitsAt } = await import('../../src/ui/map-next/canvas/hits')
    const got: string[] = []
    for (let x = O - 4; x <= O + 30; x += 2) for (let y = O - 4; y <= O + 30; y += 2) for (const h of hitsAt(b.map, { x, y }, 8).order) if (h.holder?.kind === 'embedded') got.push(`${h.holder.field}:${h.holder.id}`)
    expect(sorted(got)).toEqual(want)
  })
})

describe('名单和问法', () => {
  it('限知下编号连续；秘密回「看不见」，暗门回普通墙，真删了才是「没了」', async () => {
    const s = scene()
    s.lights = [{ _id: 'l1' }, { _id: 'l2', flags: sec }, { _id: 'l3' }]
    s.walls = [{ _id: 'w1', door: 2, c: [0, 0, 1, 1] }]
    const names = sceneThings(s, { limited: true }).list.filter((t) => t.collection === 'lights' || t.collection === 'walls').map((t) => [t.name, t.category])
    expect(names).toEqual([['普通墙 1', 'wall'], ['光源 1', 'light'], ['光源 2', 'light']])
    const b = await open('limited')
    expect(b.map.thingState({ scene: S, field: 'lights', id: id('lampS') })).toEqual({ state: 'hidden', name: '', levels: [] })
    expect(b.map.thingState({ scene: S, field: 'lights', id: 'nothing' }).state).toBe('gone')
    expect(b.map.thingState({ scene: S, field: 'lights', id: id('lampA') }).state).toBe('ok')
  })
  it('头顶按层记：一层开了，二层不跟着开', () => {
    const s = { width: 100, height: 100, padding: 0, grid: { size: 100 }, levels: [{ _id: 'a', elevation: { bottom: 0, top: 10 }, foreground: { src: 'f.png' } }, { _id: 'b', elevation: { bottom: 10, top: 20 }, foreground: { src: 'g.png' } }], walls: [] }
    const at = (level: string, marks: string[] = []) => sceneView(s, { level, limited: false, marks: new Set(marks) })
    return import('../../src/core/map/scene-view').then(({ withCategory }) => {
      const on = withCategory(new Set(), 'head', true, 'a')
      expect([at('a', on).paint.length, at('b', on).paint.length]).toEqual([1, 0])
    })
  })
})

describe('旧战役', () => {
  it('旧 tiles:场景号 的勾选仍有效；旧数据层键上的笔记和关联归到对象上，存档不改', async () => {
    const b = await bench({})
    b.touch((m) => {
      m.scenes = [scene()]; m.journal = [page(`walls:${id('wallA')}`)]
      m.sources = [{ id: 'Sx', reader: 'fvtt', name: 'a.json', files: [], uses: [{ as: 'data', scene: S, level: 'a', part: S }] }]
      const key = sourceLayerId('Sx', useKeyOf(m.sources[0].uses[0]), `${S}/walls`)
      m.noteLinks = [{ holder: { kind: 'feature', layer: key, feature: id('wallA') }, note: noteOf(`walls:${id('wallA')}`) }]
    })
    b.map.open(S); b.map.setSight('full')
    const was = JSON.stringify(b.raw())
    b.map.setHidden([`tiles:${S}`])
    expect(b.map.sceneObjects.items.filter((i: Row) => i.category === 'tile').every((i: Row) => !i.checked)).toBe(true)
    expect(b.map.heldRowsOf(holder(`walls:${id('wallA')}`)).map((r: Row) => r.note)).toEqual([noteOf(`walls:${id('wallA')}`)])
    expect(b.map.sceneObjects.narrative.map((i: Row) => i.key)).toContain(`walls:${id('wallA')}`)
    expect(JSON.stringify(b.raw())).toBe(was)
  })
  it('旧数据层键上记的关联照样在原处、能跳到对象上', async () => {
    const b = await bench({})
    b.touch((m) => {
      m.scenes = [scene()]
      m.sources = [{ id: 'Sx', reader: 'fvtt', name: 'a.json', files: [], uses: [{ as: 'data', scene: S, level: 'a', part: S }] }]
      m.relLinks = [{ holder: { kind: 'scene', scene: S }, type: 'entity', to: { kind: 'feature', layer: sourceLayerId('Sx', useKeyOf(m.sources[0].uses[0]), `${S}/lights`), feature: id('lampA') } }]
    })
    b.map.open(S); b.map.setSight('full'); await nextTick()
    const was = JSON.stringify(b.raw()), lamp = holder(`lights:${id('lampA')}`)
    expect(b.map.relsOf({ kind: 'scene', scene: S }).map((r: Row) => refKey(r.other))).toEqual([refKey(lamp)])
    expect(b.map.relsOf(lamp).map((r: Row) => refKey(r.other))).toEqual([refKey({ kind: 'scene', scene: S })])
    const layer = sourceLayerId('Sx', useKeyOf(b.raw().sources[0].uses[0]), `${S}/lights`)
    b.map.goToFeature(`${layer}/${id('lampA')}`)
    expect(b.map.selected).toMatchObject({ kind: 'object', id: `lights:${id('lampA')}` })
    expect(JSON.stringify(b.raw())).toBe(was)
  })
  it('5etools 的图钉和区块指同一个区块编号：附近、搜索只出图钉那一条，区块多边形还在', async () => {
    const b = await bench({})
    const feature = (fid: string, geometry: Row, area: string): Row => ({  type: 'Feature', id: fid, geometry, properties: { name: '101. 入口', libRef: { area } } })
    const s = scene()
    for (const c of ['walls', 'lights', 'sounds', 'tiles', 'tokens', 'drawings', 'regions', 'notes']) s[c] = []
    b.touch((m) => {
      m.scenes = [s]
      const layer = (lid: string, kind: string, f: Row): Row => ({ id: lid, scene: S, level: 'a', name: lid, kind, visible: true, fields: { name: 'name' }, style: {}, data: { type: 'FeatureCollection', features: [f] } })
      m.layers = [layer('pins', 'place', feature('p1', { type: 'Point', coordinates: [O, O] }, '101')), layer('areas', 'region', feature('r1', { type: 'Polygon', coordinates: [[[O - 10, O - 10], [O + 10, O - 10], [O + 10, O + 10], [O - 10, O + 10], [O - 10, O - 10]]] }, '101'))]
    })
    b.map.open(S); b.map.setSight('full'); b.map.placeParty({ x: O, y: O }); await nextTick()
    expect(b.map.nearbyVisible.map((r: Row) => r.key)).toEqual(['pins/p1'])
    expect((await b.map.searchFeatures('入口', { scene: S })).map((h: Row) => h.key)).toEqual(['pins/p1'])
    expect(b.map.featureItems.regions.map((r: Row) => r.key)).toEqual(['areas/r1'])
  })
})

describe('点开一件：详情照原件列全，单位照场景', () => {
  const detail = async (units: string, key: string, sight: 'full' | 'limited' = 'full'): Promise<Map<string, string>> => {
    const b = await bench({}), s = scene(), pinia = getActivePinia()!
    s.grid.units = units
    const put = (c: string, tag: string, more: Row): void => { Object.assign(s[c].find((x: Row) => x._id === id(tag)), more) }
    put('walls', 'doorA', { threshold: { light: 10, attenuation: true }, animation: { texture: 'door.webp', type: 'slide' }, ds: 1, sight: 20 })
    put('lights', 'lampA', { walls: true, config: { bright: 5, dim: 10, alpha: 0.5, negative: false, animation: { type: 'torch', speed: 3, intensity: 4 } } })
    put('sounds', 'soundA', { radius: 8, volume: 0.6, easing: true, path: 'a.ogg' })
    put('tokens', 'tokenA', { elevation: 15, texture: { src: 't.webp' }, light: { bright: 3, dim: 6 }, sight: { enabled: true, range: 30 } })
    b.touch((m) => { m.scenes = [s] })
    b.map.open(S); b.map.setSight(sight); await nextTick()
    const { useSceneModel } = await import('../../src/ui/map-next/object/scene')
    setActivePinia(pinia) // 别的台子残留的计时器会把当前 pinia 切走
    const scope = effectScope(), model = scope.run(() => useSceneModel(key))!
    const out = new Map<string, string>(model.value!.groups().flatMap((g: Row) => g.rows.map((r: Row) => [`${g.id}/${r.label}`, r.unit ? `${r.value} ${r.unit}` : r.value] as const)))
    scope.stop()
    return out
  }
  it.each([['ft', '尺'], ['m', '米']])('单位 %s', async (units, shown) => {
    const door = await detail(units, `walls:${id('doorA')}`)
    expect([door.get('props/光的距离阈值'), door.get('props/门扇图'), door.get('props/开门方式'), door.get('props/状态'), door.get('props/挡视线')]).toEqual([`10 ${shown}`, 'door.webp', 'slide', '开着', '挡'])
    const lamp = await detail(units, `lights:${id('lampA')}`)
    expect([lamp.get('props/亮光'), lamp.get('props/微光'), lamp.get('props/色浓'), lamp.get('props/黑暗（吞光）'), lamp.get('props/动画'), lamp.get('props/动画速度、强度'), lamp.get('props/受墙阻挡')]).toEqual([`5 ${shown}`, `10 ${shown}`, '50 %', '否', '火把', '速度 3 · 强度 4', '是'])
    const sound = await detail(units, `sounds:${id('soundA')}`)
    expect([sound.get('props/范围'), sound.get('props/音量'), sound.get('props/随距离减弱')]).toEqual([`8 ${shown}`, '60%', '是'])
    const token = await detail(units, `tokens:${id('tokenA')}`)
    expect([token.get('props/贴图'), token.get('props/高度'), token.get('props/自带光'), token.get('props/视觉')]).toEqual(['t.webp', `15 ${shown}`, `亮光 3 ${shown} · 微光 6 ${shown}`, `有 · 30 ${shown}`])
    expect(token.get('original/elevation')).toBe('15')
  })
  it('限知不给原件字段', async () => {
    const door = await detail('ft', `walls:${id('doorA')}`, 'limited')
    expect([...door.keys()].filter((k) => !k.startsWith('props/'))).toEqual([])
  })
  it('关联到灯、声音、棋子：在就不说被删，真删了才说', async () => {
    const b = await open('full')
    const mine = getActivePinia()!
    const { useLinks } = await import('../../src/ui/map-next/related/use-links')
    b.touch((m: Row) => { m.scenes[0].lights = m.scenes[0].lights.filter((x: Row) => x._id !== id('lampA')) })
    setActivePinia(mine) // 别的台子残留的计时器会把当前 pinia 切走
    const scope = effectScope(), links = scope.run(() => useLinks(() => ({ kind: 'scene', scene: S })))!
    const gone: string[] = []
    const walk = (n: Row): void => { if (n.item && n.gone) gone.push(n.item.key); n.kids.forEach(walk) }
    links.trees.value.map.forEach(walk)
    expect(gone).toEqual([refKey(holder(`lights:${id('lampA')}`))])
    scope.stop()
  })
  it('不同种类叠在一处：单击只列点那一档；点在前、线其次、面最后（返修 J3 改了旧规则）', async () => {
    const b = await open('full')
    const { withAll } = await import('../../src/core/map/scene-view')
    b.map.setHidden(withAll(b.map.hiddenKeys, b.map.sceneObjects.items, true, 'a'))
    const { cardKeys, hitsAt } = await import('../../src/ui/map-next/canvas/hits')
    const order = hitsAt(b.map, { x: O + 4, y: O + 4 }, 1).order
    const kinds = order.map((h) => b.map.sceneObjects.items.find((i: Row) => `${i.collection}:${i.id}` === `${(h.holder as Row).field}:${(h.holder as Row).id}`)!.category as string)
    expect(new Set(kinds).size).toBeGreaterThan(4)
    const levels = order.map((h) => h.level), rank = ['point', 'line', 'area']
    expect(levels.map((l) => rank.indexOf(l))).toEqual(levels.map((l) => rank.indexOf(l)).sort((a, z) => a - z))
    expect(cardKeys(order, null)).toEqual(order.filter((h) => h.level === 'point').map((h) => h.id))
    expect(levels).toContain('area')
  })
})

describe('以前在旧数据层上做的改动：名单一处套上', () => {
  const draw = (tag: string, more: Row = {}): Row => ({ _id: id(tag), x: 100, y: 100, shape: { type: 'r', width: 200, height: 80 }, text: `原名${tag}`, fontSize: 40, textColor: '#ff0000', strokeWidth: 0, fillType: 0, rotation: 0, hidden: false, ...more })
  const pin = (tag: string): Row => ({ _id: id(tag), x: 500, y: 500, text: `原钉${tag}` })
  const setup = async (sight: 'full' | 'limited') => {
    const b = await bench({}), s = scene()
    for (const c of ['walls', 'lights', 'sounds', 'tiles', 'tokens', 'regions']) s[c] = []
    s.drawings = [draw('dName'), draw('dMove'), draw('dGone'), draw('dSecret')]
    s.notes = [pin('pName'), pin('pMove'), pin('pGone'), pin('pSecret')]
    const edit = (c: string, tag: string, e: Row): [string, Row] => [editKey(`${S}/${c}`, id(tag)), e]
    b.touch((m) => {
      m.scenes = [s]
      m.sources = [{ id: 'Sx', reader: 'fvtt', name: 'a.json', files: [], uses: [{ as: 'data', scene: S, level: 'a', part: S }], edits: Object.fromEntries([
        edit('drawings', 'dName', { properties: { text: '改过的绘图' } }), edit('drawings', 'dMove', { geometry: { type: 'Polygon', coordinates: [[[900, 900], [1000, 900], [1000, 960], [900, 960], [900, 900]]] } }),
        edit('drawings', 'dGone', { $deleted: true }), edit('drawings', 'dSecret', { properties: { hidden: true } }),
        edit('notes', 'pName', { properties: { text: '改过的图钉' } }), edit('notes', 'pMove', { geometry: { type: 'Point', coordinates: [950, 700] } }),
        edit('notes', 'pGone', { $deleted: true }), edit('notes', 'pSecret', { properties: { hidden: true } }),
      ]) }]
    })
    b.map.open(S); b.map.setSight(sight); await nextTick()
    return b
  }
  it.each(['full', 'limited'] as const)('%s：名字、位置、删除、秘密各出口一致，存档字节不变', async (sight) => {
    const b = await setup(sight), was = JSON.stringify(b.raw())
    const secret = sight === 'full' ? ['原名dSecret', '原钉pSecret'] : []
    const want = ['改过的绘图', '原名dMove', '改过的图钉', '原钉pMove', ...secret].sort()
    expect(b.map.thingsOf(S).list.map((t: Row) => t.name).sort()).toEqual(want)
    expect(b.map.sceneObjects.items.map((t: Row) => t.name).sort()).toEqual(want)
    expect(b.map.sceneObjects.paint.map((t: Row) => t.name).sort()).toEqual(want)
    const found = [...await b.map.searchFeatures('原', { scene: S }), ...await b.map.searchFeatures('改过', { scene: S })].map((h: Row) => h.label as string)
    expect(found).toContain('改过的图钉')
    expect(found).not.toContain('原名dGone')
    expect(found).not.toContain('原名dName')
    if (sight === 'limited') expect(found.filter((n: string) => n.includes('Secret'))).toEqual([])
    const item = (tag: string): Row => b.map.sceneObjects.items.find((t: Row) => t.id === id(tag))!
    expect(item('pMove').shape).toEqual({ type: 'point', x: 950, y: 700 })
    expect(item('dMove').drawing.box).toMatchObject({ x: 950, y: 930 })
    const state = (field: string, tag: string): string => b.map.thingState({ scene: S, field, id: id(tag) }).state
    expect([state('drawings', 'dGone'), state('notes', 'pGone')]).toEqual(['gone', 'gone'])
    expect([state('drawings', 'dSecret'), state('notes', 'pSecret')]).toEqual(sight === 'full' ? ['ok', 'ok'] : ['hidden', 'hidden'])
    expect(JSON.stringify(b.raw())).toBe(was)
  })
  it('绘图照原件画：写字，线宽 0 就不画边线', async () => {
    const b = await setup('full'), { paintDrawing } = await import('../../src/ui/map-next/canvas/drawing-paint')
    const calls: string[] = []
    const ctx = new Proxy({ globalAlpha: 1, measureText: (t: string) => ({ width: t.length * 10 }) } as Row, { get: (o, k: string) => (k in o ? o[k] : (...a: unknown[]) => { calls.push(k === 'fillText' ? `${k}:${a[0]}` : k) }), set: (o, k: string, v) => { o[k] = v; return true } })
    const item = b.map.sceneObjects.paint.find((t: Row) => t.id === id('dName'))!
    paintDrawing(ctx as never, item, 1, (x, y) => [x, y], false)
    expect(calls).toContain('fillText:改过的绘图')
    expect(calls).not.toContain('stroke')
    expect(calls).not.toContain('fill')
    expect([ctx.fillStyle, ctx.font]).toEqual(['#ff0000', '40px sans-serif'])
  })
})
