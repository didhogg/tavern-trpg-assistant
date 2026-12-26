/* eslint-disable @typescript-eslint/no-explicit-any -- 场景原件和界面结果按原样读 */
// 单元 3A §5.5「各出口对照」：每种集合一件普通的、一件秘密的，都挂笔记和关联；全知、限知各跑一遍，
//   逐个出口比完整名单：左栏、附近、顶栏搜索、左栏【笔记】和图钉支路、关联、@ 候选、画、单击 / 右键。
import { describe, expect, it } from 'vitest'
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
    const { useLinks } = await import('../../src/ui/map-next/related/use-links')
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
})
