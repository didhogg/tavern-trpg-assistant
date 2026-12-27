// 关联的存档和数据（单元 3 第 2 步）。旧存档的答案照 tests/fixtures/map-relations-0.6.98.json 手抄（那份是 0.6.98 从界面上造的，原样），不从新函数反推。
import { readFileSync } from 'node:fs'
import { computed, shallowRef } from 'vue'
import { describe, expect, it } from 'vitest'
import { linksOf, mentionersOf, type LinkItem, type LinksCtx } from '../../src/core/map/links-of'
import { mergeMapPlan, moveLevel } from '../../src/core/map/level-move'
import { NoteIndexSync } from '../../src/core/map/note-index'
import { mentionKeys, noteKey, quotesIn } from '../../src/core/map/note-mentions'
import { linkTag } from '../../src/core/map/note-tags'
import { visibleEntries } from '../../src/core/map/note-visibility'
import { deleteScene } from '../../src/core/map/ops'
import { mergeRelLinks, readRelLinks } from '../../src/core/map/note-links'
import { parseKey, readHolder, readTarget, refKey, type HolderRef } from '../../src/core/map/refs'
import { deleteFeatures, putRawFeature, rawFeature } from '../../src/core/map/content/write'
import { featureIndex } from '../../src/core/map/layers'
import { cutDead, deadBetween, swapCut } from '../../src/core/map/cut'
import { addRelsTo, dropRelTo, lostFeatures, relEnvOf, relToKey, relsIn, rowsForCopies, setRelTo, undoRel, type RelEnv } from '../../src/core/map/rel-edit'
import { nameFromHash } from '../../src/library/hash-source'
import { useMapRelations } from '../../src/stores/map-relations'

type Row = Record<string, unknown>
const F = 'trpg-assistant'
const old = (): Row => JSON.parse(readFileSync('tests/fixtures/map-relations-0.6.98.json', 'utf8')) as Row
const text = (v: unknown): string => JSON.stringify(v)
/** 就用产品里那个：从存档原样读，不靠画布上打开了哪些图层。 */
const envOf = (get: () => Row): RelEnv => relEnvOf(get)
const LAYER = 'src.8e3fb99a-ace0-40e3-a005-7c95285a89e2.data%3ACNyBtaPkOx7kn4pm%3A.places'
const place = (feature: string): HolderRef => ({ kind: 'feature', layer: LAYER, feature })
const SCENE: HolderRef = { kind: 'scene', scene: 'CNyBtaPkOx7kn4pm' }, WHO: HolderRef = { kind: 'actor', actor: 'kernel0000000005' }
const BUBBLE = { kind: 'entry', set: 'cn-official', prop: 'spell', hash: '%e7%a9%ba%e6%b0%94%e6%b3%a1%e6%b3%a1_aag' } as const
const PNG = 'asset:trpg-asset/5bc3db8414dec86203de5488898dbcacbf3473ece1b6b6b41d54713fea4ed288.png', PDF = 'asset:trpg-asset/794abaa4f6f06fc519895c22944a0ab43ad02b4fb32bdefa1952ce81613cb47b.pdf'
const keys = (m: Row, h: HolderRef): string[] => relsIn(m, envOf(() => m), h).map((r) => relToKey(r.other))

describe('旧存档', () => {
  const TRUTH: Array<[string, HolderRef, string[]]> = [
    ['地图', SCENE, [refKey(place('#rect-2'))]], ['方块二', place('#rect-2'), [refKey(SCENE)]],
    ['圆点零', place('#circle-0'), [refKey(place('#circle-1')), 'url:https://example.com/baishi', PNG, PDF]], ['圆点一', place('#circle-1'), [refKey(place('#circle-0'))]],
    ['人物', WHO, [refKey(BUBBLE)]], ['法术', BUBBLE, [refKey(WHO)]],
  ]
  it.each(TRUTH)('%s：条数和是谁都对', (_n, h, want) => { expect(keys(old(), h).sort()).toEqual([...want].sort()) })
  it('没写说明、没设秘密的，读进来再写出去一个字节不差', () => { const m = old(); expect(text(readRelLinks(m.relLinks))).toBe(text(m.relLinks)); expect(text(mergeRelLinks(readRelLinks(m.relLinks), []))).toBe(text(m.relLinks)) })
  it('每一条写说明、设秘密：搬到 relLinks，原格子里没有了，两头都看得到；撤销逐字回去', () => {
    for (const [, h, want] of TRUTH) for (const k of want) {
      const m = old(), was = text(m), env = envOf(() => m), to = relsIn(m, env, h).find((r) => relToKey(r.other) === k)!.other
      const p = setRelTo(m, env, h, to, { say: '  说一句 ', secret: true }), after = envOf(() => p.map)
      expect(relsIn(p.map, after, h).find((r) => relToKey(r.other) === k)).toMatchObject({ say: '说一句', secret: true })
      expect(keys(p.map, h).sort()).toEqual([...want].sort())
      expect((p.map.relLinks as Row[]).filter((r) => r.say === '说一句')).toHaveLength(1)
      if (to.kind !== 'url' && to.kind !== 'asset') expect(relsIn(p.map, after, to as HolderRef).find((r) => relToKey(r.other) === refKey(h))).toMatchObject({ say: '说一句' })
      expect(text(undoRel(p.map, p))).toBe(was); expect(text(m)).toBe(was)
    }
    const m = old(), p = setRelTo(m, envOf(() => m), place('#circle-0'), place('#circle-1'), { say: '近' }), e = (p.map.sources as Row[])[0]!.edits as Record<string, { properties: Row }>
    expect(e['["places","#circle-0"]']!.properties.relatedPlaces).toBeUndefined(); expect(e['["places","#circle-0"]']!.properties.images).toHaveLength(1)
  })
  it('去掉：从哪头都一样；撤销逐字回去', () => { for (const [, h, want] of TRUTH) for (const k of want) { const m = old(), was = text(m), env = envOf(() => m), p = dropRelTo(m, env, h, relsIn(m, env, h).find((r) => relToKey(r.other) === k)!.other); expect(keys(p.map, h)).toEqual(keys(m, h).filter((x) => x !== k)); expect(text(undoRel(p.map, p))).toBe(was) } })
})

// 自己造的：两层楼的图、单层图、手画地点、图块、图钉、人物、物品、资料
const A = 'sceneA0000000000', B = 'sceneB0000000000', L1 = 'level10000000000', L2 = 'level20000000000', T1 = 'tile100000000000'
const f = (id: string, layer = 'LA'): HolderRef => ({ kind: 'feature', layer, feature: id })
const TILE: HolderRef = { kind: 'embedded', scene: A, field: 'tiles', id: T1 }, KEY: HolderRef = { kind: 'item', actor: 'p1', item: 'i1' }
const feature = (id: string, more: Row = {}): Row => ({ type: 'Feature', id, geometry: { type: 'Point', coordinates: [1, 2] }, properties: { name: id, ...more } })
const world = (): Row => ({
  scenes: [{ _id: A, name: '甲', width: 10, height: 10, levels: [{ _id: L1, name: '一层', sort: 0 }, { _id: L2, name: '二层', sort: 1 }], tiles: [{ _id: T1, levels: [L2] }], flags: { [F]: { relatedPlaces: ['LB/b1'] } } }, { _id: B, name: '乙', width: 10, height: 10, levels: [{ _id: L2, name: '底', sort: 0 }], flags: { [F]: {} } }],
  layers: [{ id: 'LA', scene: A, name: '点', data: { type: 'FeatureCollection', features: [feature('a1', { relatedPlaces: ['LA/a2', 'LB/b1'], links: [{ id: 'link:1', kind: 'custom', title: '百科', url: 'https://x.y/z', text: '抄下来的正文', fetchedAt: 5, status: 'ok' }], images: [{ src: 'https://x.y/p.png', title: '门面' }] }), feature('a2'), feature('a3')] } }, { id: 'LB', scene: B, name: '点', data: { type: 'FeatureCollection', features: [feature('b1'), feature('b2')] } }],
  positions: [], groups: [], sources: [], journal: [], relLinks: [{ 以后的写法: 1 }, { holder: TILE, type: 'entity', to: BUBBLE, say: '床底下' }, { holder: f('b2', 'LB'), type: 'entity', to: { kind: 'scene', scene: A, level: L2 } }],
})
const run = (m: Row, fn: (m: Row, e: RelEnv) => { map: Row }): Row => fn(m, envOf(() => m)).map

describe('多写一格：哪一层楼、书里哪一处', () => {
  const part = { ...BUBBLE, part: 'sec:0a7' }, level = { kind: 'scene', scene: A, level: L2 } as const
  it('认得出、写得回；持有者不带；没写的键和以前一样', () => {
    for (const t of [part, { ...BUBBLE, part: 'map:01e' }, { ...BUBBLE, part: 'href:adventure/图.webp' }, level]) { expect(readTarget(t)).toEqual(t); expect(parseKey(refKey(t))).toEqual(t); expect(text(readRelLinks([{ holder: WHO, type: 'entity', to: t }]))).toBe(text([{ holder: WHO, type: 'entity', to: t }])) }
    expect(readHolder(part)).toEqual(BUBBLE); expect(readHolder(level)).toEqual({ kind: 'scene', scene: A })
    expect(refKey(BUBBLE)).toBe(`["entry","cn-official","spell","${BUBBLE.hash}"]`); expect(refKey(part)).not.toBe(refKey(BUBBLE))
  })
  it('整本和某一章是两条；从图那头看得到指着某一层的，写着哪一层，也能从那头改和去掉', () => {
    const m = run(world(), (x, e) => addRelsTo(x, e, WHO, [BUBBLE, part, part])); expect(keys(m, WHO)).toEqual([refKey(BUBBLE), refKey(part)])
    const w = world(), env = envOf(() => w), r = relsIn(w, env, { kind: 'scene', scene: A }).find((x) => relToKey(x.other) === refKey(f('b2', 'LB')))!; expect(r.here).toBe(L2)
    const p = setRelTo(w, env, { kind: 'scene', scene: A }, f('b2', 'LB'), { say: '从这里下楼' }); expect((p.map.relLinks as Row[])[2]).toEqual({ holder: f('b2', 'LB'), type: 'entity', to: { kind: 'scene', scene: A, level: L2 }, say: '从这里下楼' })
    expect(keys(run(w, (x, e) => dropRelTo(x, e, { kind: 'scene', scene: A }, f('b2', 'LB'))), f('b2', 'LB'))).toEqual([])
  })
})

describe('加、改、去掉', () => {
  it('加：一律写 relLinks，一次写入；哪头已经有就跳过，不能关联自己；读不懂的行还在', () => {
    const w = world(), was = text(w), p = addRelsTo(w, envOf(() => w), f('a2'), [f('a1'), f('a2'), KEY, { kind: 'url', url: 'https://q.w' }, KEY]), rows = p.map.relLinks as Row[]
    expect(rows).toHaveLength(5); expect(rows[0]).toEqual({ 以后的写法: 1 }); expect(rows.slice(3)).toEqual([{ holder: f('a2'), type: 'entity', to: KEY }, { holder: f('a2'), type: 'url', url: 'https://q.w' }])
    expect(p.map.layers).toBe(w.layers); expect(text(undoRel(p.map, p))).toBe(was); expect(() => addRelsTo(w, envOf(() => w), f('a2'), [{ kind: 'url', url: 'javascript:1' }])).toThrow('http')
  })
  it('以前两头各存了一条：显示一行；改、去掉时两条一起', () => {
    const w = world(); ((w.layers as Row[])[1]!.data as { features: Row[] }).features[0] = feature('b1', { relatedPlaces: ['LA/a1'] })
    expect(keys(w, f('b1', 'LB')).filter((k) => k === refKey(f('a1')))).toHaveLength(1)
    const p = setRelTo(w, envOf(() => w), f('b1', 'LB'), f('a1'), { say: '对门' }); expect((p.map.relLinks as Row[]).filter((r) => r.say === '对门')).toHaveLength(1); expect(text(p.map)).not.toContain('"LA/a1"'); expect(relsIn(p.map, envOf(() => p.map), f('a1')).find((r) => relToKey(r.other) === refKey(f('b1', 'LB')))!.say).toBe('对门')
    const d = dropRelTo(w, envOf(() => w), f('a1'), f('b1', 'LB')); expect(keys(d.map, f('b1', 'LB'))).toEqual([refKey({ kind: 'scene', scene: A })]); expect(text(undoRel(d.map, d))).toBe(text(w))
  })
  it('网址带着抄下来的正文、网上的参考图：写说明搬过去，一样不丢', () => {
    const w = world(), m = run(run(w, (x, e) => setRelTo(x, e, f('a1'), { kind: 'url', url: 'https://x.y/z' }, { say: '来历' })), (x, e) => setRelTo(x, e, f('a1'), { kind: 'asset', src: 'https://x.y/p.png' }, { secret: true }))
    expect(readRelLinks(m.relLinks).slice(-2)).toEqual([{ holder: f('a1'), type: 'url', url: 'https://x.y/z', title: '百科', id: 'link:1', kind: 'custom', text: '抄下来的正文', fetchedAt: 5, status: 'ok', say: '来历' }, { holder: f('a1'), type: 'asset', src: 'https://x.y/p.png', use: 'reference', name: '门面', secret: true }])
    const p = ((m.layers as Row[])[0]!.data as { features: Array<{ properties: Row }> }).features[0]!.properties; expect(p.links).toBeUndefined(); expect(p.images).toBeUndefined(); expect(p.relatedPlaces).toEqual(['LA/a2', 'LB/b1'])
  })
  it('清空说明、取消秘密：那两格没有了；没有变化不写', () => { const w = world(), env = envOf(() => w); expect((setRelTo(w, env, BUBBLE, TILE, { say: ' ' }).map.relLinks as Row[])[1]).toEqual({ holder: TILE, type: 'entity', to: BUBBLE }); const n = setRelTo(w, env, TILE, BUBBLE, { say: '床底下', secret: false }); expect(n.rel).toBeNull(); expect(n.map).toBe(w) })
  it('撤销时期间别处改过：只还自己动过的', () => {
    const w = world(), p = dropRelTo(w, envOf(() => w), f('a1'), f('a2')), mid = { ...addRelsTo(p.map, envOf(() => p.map), WHO, [KEY]).map }, fs = ((mid.layers as Row[])[0]!.data as { features: Array<{ properties: Row }> }).features; fs[0] = { ...fs[0]!, properties: { ...fs[0]!.properties, name: '改了名' } }
    const back = undoRel(mid, p); expect(keys(back, f('a1'))).toContain(refKey(f('a2'))); expect(text(back)).toContain('改了名'); expect(keys(back, WHO)).toEqual([refKey(KEY)])
  })
  it('撞上同一条：说明、秘密缺的补上，有的不动', () => { const a = { holder: WHO, type: 'entity', to: KEY } as const; expect(mergeRelLinks([a], [{ ...a, say: '新', secret: true }])).toEqual([{ ...a, say: '新', secret: true }]); expect(mergeRelLinks([{ ...a, say: '旧' }], [{ ...a, say: '新' }])).toEqual([{ ...a, say: '旧' }]) })
  it('store：一次写入一次撤销；只读不能改；换了战役、分支，撤销不写', () => {
    const raw = shallowRef<Row>(world()), lock = shallowRef(false), was = text(raw.value); let where = '甲', writes = 0
    const api = useMapRelations({ raw: computed(() => raw.value), readOnly: computed(() => lock.value), allLayers: computed(() => []), scenes: computed(() => []), write: (fn) => { writes++; raw.value = fn(raw.value) }, env: envOf(() => raw.value), context: () => where })
    const undo = api.addRels(WHO, [KEY, BUBBLE]); expect(writes).toBe(1); expect(api.relsOf(KEY)).toHaveLength(1); where = '乙'; expect(undo).toThrow('切换了战役'); where = '甲'; undo(); expect(text(raw.value)).toBe(was); api.addRels(WHO, []); expect(writes).toBe(2); lock.value = true; expect(() => api.dropRel(TILE, BUBBLE)).toThrow('只读')
  })
})

describe('地点自己的格子从存档原样读', () => {
  it('没变就不重翻，变了马上跟上；一份来源放在两张图上，两张都算', () => {
    let m = old(); const env = relEnvOf(() => m), first = env.props(place('#circle-0')); expect(first).toMatchObject({ libRefs: ['{@creature goblin|MM}'] }); m = { ...m, journal: [1] }; expect(env.props(place('#circle-0'))).toBe(first)
    const p = dropRelTo(m, env, place('#circle-0'), place('#circle-1')); m = p.map; expect(env.from(place('#circle-1'))).toEqual([])
    m = old(); const s = (m.sources as Row[])[0]!; m = { ...m, sources: [{ ...s, uses: [...s.uses as Row[], { as: 'data', scene: 'other00000000000' }] }] }; const two = { ...place('#circle-0'), layer: LAYER.replace('CNyBtaPkOx7kn4pm', 'other00000000000') } as HolderRef
    expect(env.props(two)).toEqual(env.props(place('#circle-0'))); expect(env.props(two)).not.toBeNull()
  })
})

describe('删掉、复制、搬走', () => {
  it('删一张图：指着它和它上面东西的都断开，两头不留；以前就不在了的、读不懂的原样留着', () => {
    const w = world(), stale = { holder: f('b1', 'LB'), type: 'entity', to: f('早就没了'), say: '旧的' }; w.relLinks = [...w.relLinks as Row[], { holder: f('a2'), type: 'entity', to: WHO, say: '老板' }, { holder: f('a2'), type: 'entity', to: f('a3') }, { holder: f('a2'), type: 'url', url: 'https://gone.x' }, stale]
    const m = deleteScene(w, A).map, all = text({ rel: (m.relLinks as Row[]).filter((x) => text(x) !== text(stale)), layers: m.layers, scenes: m.scenes })
    for (const gone of ['a1', 'a2', 'a3', A, T1]) expect(all).not.toContain(gone)
    expect(m.relLinks).toEqual([{ 以后的写法: 1 }, stale].sort((x, y) => (m.relLinks as Row[]).findIndex((z) => text(z) === text(x)) - (m.relLinks as Row[]).findIndex((z) => text(z) === text(y))))
  })
  it('删地点（手画的、来源里的）：对方那头也没有了，别人自己格子里写着它的去掉；撤销逐字回去', () => {
    const w = world(), own = deleteFeatures(w, 'LA', ['a1']); expect(lostFeatures(w, own, 'LA', ['a1', 'a2'])).toEqual([f('a1')])
    const gone1 = cutDead(w, own, deadBetween(w, own)).map; for (const x of [f('a2'), f('b1', 'LB')]) expect(keys(gone1, x)).not.toContain(refKey(f('a1')))
    // 别人（a1）自己格子里写着 a2
    const next = deleteFeatures(w, 'LA', ['a2']), d = cutDead(w, next, deadBetween(w, next)); expect(keys(w, f('a1'))).toContain(refKey(f('a2'))); expect(keys(d.map, f('a1'))).not.toContain(refKey(f('a2'))); expect(text(d.map)).not.toContain('LA/a2')
    expect(text(swapCut(d.map, d.patch!, 'before'))).toBe(text(next)); expect(text(swapCut(swapCut(d.map, d.patch!, 'before'), d.patch!, 'after'))).toBe(text(d.map))
    const m = old(), gone = deleteFeatures(m, LAYER, ['#circle-0']); expect(lostFeatures(m, gone, LAYER, ['#circle-0', '#circle-1'])).toEqual([place('#circle-0')])
    const c = cutDead(m, gone, deadBetween(m, gone)); expect(keys(c.map, place('#circle-1'))).not.toContain(refKey(place('#circle-0'))); expect(text(c.map)).not.toContain('#circle-1"]'); expect(text(swapCut(c.map, c.patch!, 'before'))).toBe(text(gone))
  })
  it('删图块：资料那头也没有这一行了；撤销回来说明还在', () => { const w = world(), next = { ...w, scenes: (w.scenes as Row[]).map((s) => ({ ...s, tiles: [] })) }, d = cutDead(w, next, deadBetween(w, next)); expect(text(d.map.relLinks)).not.toContain('床底下'); expect(swapCut(d.map, d.patch!, 'before').relLinks).toEqual(w.relLinks) })
  it('复制地点：两头任一头是它的都给副本一行，说明和秘密一起；一起复制的换成副本', () => {
    const w = world(); w.relLinks = [{ holder: f('a2'), type: 'entity', to: KEY, say: '钥匙' }, { holder: WHO, type: 'entity', to: f('a2'), secret: true }, { holder: f('a2'), type: 'entity', to: f('a3'), say: '相邻' }, { holder: f('a2'), type: 'asset', src: PDF.slice(6), use: 'attachment' }]
    const got = rowsForCopies(w, envOf(() => w), new Map([['LA/a2', 'LB/n2'], ['LA/a3', 'LB/n3']])), n2 = f('n2', 'LB')
    expect(got).toEqual([{ holder: n2, type: 'entity', to: KEY, say: '钥匙' }, { holder: WHO, type: 'entity', to: n2, secret: true }, { holder: n2, type: 'entity', to: f('n3', 'LB'), say: '相邻' }, { holder: n2, type: 'asset', src: PDF.slice(6), use: 'attachment' }, { holder: n2, type: 'entity', to: f('a1') }])
  })
  it('搬一层：撞号换了编号的那一层、搬走的图块，关联、挂接、正文都跟着', () => {
    const w = world(); w.noteLinks = [{ holder: TILE, note: 'N' }]; w.journal = [{ _id: 'N', name: 'N', pages: [{ _id: 'p', flags: { [F]: { entries: [linkTag('床', { kind: 'embedded', scene: A, field: 'tiles', id: T1 }), linkTag('楼上', { kind: 'embedded', scene: A, field: 'levels', id: L2 })] } } }] }]
    const r = moveLevel(w, A, L2, B, new Map()), rows = r.map.relLinks as Row[]; expect(r.level).not.toBe(L2)
    expect(rows[1]).toEqual({ holder: { ...TILE, scene: B }, type: 'entity', to: BUBBLE, say: '床底下' }); expect(rows[2]).toEqual({ holder: f('b2', 'LB'), type: 'entity', to: { kind: 'scene', scene: B, level: r.level } }); expect(r.map.noteLinks).toEqual([{ holder: { ...TILE, scene: B }, note: 'N' }])
    expect(mentionKeys(r.map.journal)).toEqual([refKey({ ...TILE, scene: B }), refKey({ kind: 'scene', scene: B, level: r.level })])
  })
  it('整张并进另一张：指着原图的改指目标图，说明还在；变成自己指自己的没有了', () => {
    const w = world(), solo = 'sceneC0000000000'; w.scenes = [...w.scenes as Row[], { _id: solo, name: '丙', width: 10, height: 10, levels: [{ _id: L1, name: '一层' }], flags: { [F]: { relatedPlaces: ['LB/b1', `scene:${B}`] } } }]
    w.relLinks = [{ holder: WHO, type: 'entity', to: { kind: 'scene', scene: solo }, say: '常去' }, { holder: { kind: 'scene', scene: solo }, type: 'entity', to: { kind: 'scene', scene: B } }]; w.noteLinks = [{ holder: { kind: 'scene', scene: solo }, note: 'N' }]
    const m = mergeMapPlan(w, solo, B, new Map()).map; expect(m.relLinks).toEqual([{ holder: WHO, type: 'entity', to: { kind: 'scene', scene: B }, say: '常去' }]); expect(m.noteLinks).toEqual([{ holder: { kind: 'scene', scene: B }, note: 'N' }]); expect(keys(m, { kind: 'scene', scene: B }).sort()).toEqual([refKey(WHO), refKey(f('b1', 'LB'))].sort())
  })
})

describe('一个东西一行', () => {
  const page = (id: string, entries: unknown[], more: Row = {}): Row => ({ _id: id, name: id, type: 'text', flags: { [F]: { entries, ...more } } }), ME = f('a1')
  const pub = [`今晚${linkTag('杜南', { kind: 'person', person: 'p1' })}在。{@b 楼下}有{@creature 强盗|MM}！看{@link 百科|https://x.y/z}`, `{@trpgSecret 其实${linkTag('钥匙', { kind: 'item', actor: 'p1', item: 'i1' })}在这。}`, linkTag('开场', { kind: 'note', note: 'O' })]
  const block = (): Row => ({ ...world(), noteLinks: [{ holder: ME, note: 'H' }, { holder: ME, note: 'S' }], relLinks: [{ holder: { kind: 'actor', actor: 'p1' }, type: 'entity', to: ME, say: '老板和店' }, { holder: ME, type: 'entity', to: KEY, secret: true }], journal: [
    { _id: 'H', name: '店', pages: [page('h', pub)] }, { _id: 'S', name: '暗', pages: [page('s', [linkTag('杜南', { kind: 'person', person: 'p1' })])], flags: { [F]: { secret: true } } },
    { _id: 'O', name: '开场', pages: [page('o', ['第一晚从{@area 酒馆|LA/a1}开始。然后散了。'])] }, { _id: 'M', name: '两页', pages: [page('m1', ['没提。']), page('m2', [`{@trpgSecret 去{@area 酒馆|LA/a1}}`])] }] })
  const TAGS: Record<string, string | null> = { 'creature|强盗|MM': refKey({ ...BUBBLE, prop: 'monster', hash: 'bandit_mm' }) }
  function links(full: boolean, h: HolderRef = ME, b = block()): { items: LinkItem[]; asked: string[]; ctx: LinksCtx } {
    const s = new NoteIndexSync(); s.sync(b)
    const env = envOf(() => b), notes = b.journal as Array<{ _id: string; flags?: Record<string, Row>; pages: Array<{ _id: string; flags: Record<string, Row> }> }>, seen = (id: string): boolean => full || notes.find((n) => n._id === id)?.flags?.[F]?.secret !== true, asked: string[] = []
    const ctx: LinksCtx = { full, rels: (x) => relsIn(b, env, x), bound: () => [], held: (x) => (b.noteLinks as Array<{ holder: HolderRef; note: string }>).filter((l) => refKey(l.holder) === refKey(x)), pages: (n) => (seen(n) ? notes.find((x) => x._id === n)?.pages.map((p) => p._id) ?? [] : []), entries: (n, p) => { const e = seen(n) ? notes.find((x) => x._id === n)?.pages.find((x) => x._id === p)?.flags[F]!.entries : null; return e ? (full ? e : visibleEntries(e)) : null }, mentioners: (x) => mentionersOf(s.index, x, (t) => TAGS[t]), entryOf: (t) => TAGS[t], ask: (t) => asked.push(t), visible: (k) => { const i = parseKey(k); return i?.kind === 'note' ? seen(i.note) : true } }
    return { items: linksOf(h, ctx), asked, ctx }
  }
  const DUNAN = refKey({ kind: 'actor', actor: 'p1' }), by = (l: LinkItem[], k: string): LinkItem | undefined => l.find((i) => i.key === k)
  it('全知：你加的、几篇提到的并成一行，带原句；作者的链接、提到的笔记都在；正文里的网址不算提到', () => {
    const { items } = links(true)
    expect(by(items, DUNAN)).toEqual({ key: DUNAN, added: { to: { kind: 'actor', actor: 'p1' }, say: '老板和店', at: 4 }, mentions: [{ note: 'H', page: 'h', quote: '今晚杜南在。' }, { note: 'S', page: 's', quote: '杜南' }] })
    expect(by(items, 'url:https://x.y/z')).toMatchObject({ added: { to: { title: '百科' } }, mentions: [] }); expect(by(items, TAGS['creature|强盗|MM']!)!.mentions).toEqual([{ note: 'H', page: 'h', quote: '楼下有强盗！' }])
    expect(by(items, noteKey('O'))).toEqual({ key: noteKey('O'), back: true, mentions: [{ note: 'H', page: 'h', quote: '开场' }, { note: 'O', page: 'o', quote: '第一晚从酒馆开始。' }] }); expect(by(items, noteKey('M', 'm2'))).toMatchObject({ back: true })
    expect(items.some((i) => [noteKey('H'), noteKey('S'), refKey(ME)].includes(i.key))).toBe(false); expect(new Set(items.map((i) => i.key)).size).toBe(items.length)
  })
  it('限知：秘密的关联、秘密笔记、秘密字里提到的，一点都不露', () => {
    const { items } = links(false); expect(by(items, DUNAN)!.mentions).toEqual([{ note: 'H', page: 'h', quote: '今晚杜南在。' }]); expect(by(items, refKey(KEY))).toBeUndefined(); expect(by(items, noteKey('M', 'm2'))).toBeUndefined(); expect(text(items)).not.toContain('其实'); expect(by(links(true).items, refKey(KEY))!.added!.secret).toBe(true)
  })
  it('去掉你加的，笔记还提到就还在；从资料那头也查得到提到它的笔记', () => {
    const b = block(); b.relLinks = []; const i = by(links(true, ME, b).items, DUNAN)!; expect(i.added).toBeUndefined(); expect(i.mentions).toHaveLength(2)
    expect(links(true, { ...BUBBLE, prop: 'monster', hash: 'bandit_mm' }).items.map((x) => x.key)).toEqual([noteKey('H')])
  })
  it('旧存档：以前绑在地点上的资料是一行，也能去掉；没打开过那张图也在', () => {
    const m = old(), env = envOf(() => m), goblin = refKey({ kind: 'entry', set: 'en', prop: 'monster', hash: 'goblin_mm' })
    const items = linksOf(place('#circle-0'), { full: true, rels: (h) => relsIn(m, env, h), bound: (h) => (env.props(h)?.libRefs ?? []) as string[], held: () => [], pages: () => [], entries: () => null, mentioners: () => [], entryOf: (t) => (t === 'creature|goblin|MM' ? goblin : null), visible: () => true })
    expect(by(items, goblin)).toEqual({ key: goblin, bound: ['{@creature goblin|MM}'], mentions: [] }); expect(items).toHaveLength(5)
    const h = place('#circle-0'), was = text(m), to = { kind: 'entry', set: 'en', prop: 'monster', hash: 'goblin_mm' } as const, p = dropRelTo(m, env, h, to, ['{@creature goblin|MM}'])
    expect(envOf(() => p.map).props(h)?.libRefs).toBeUndefined(); expect(relsIn(p.map, envOf(() => p.map), h).map((r) => relToKey(r.other))).toEqual(relsIn(m, env, h).map((r) => relToKey(r.other))); expect(text(undoRel(p.map, p))).toBe(was)
  })
  it('还没认过的标签交出去认，认不出的不列；只把字打出来的不算', () => { const b = block(); b.journal = [{ _id: 'H', name: '店', pages: [page('h', ['{@spell 火球|PHB}，杜南、强盗。'])] }]; b.relLinks = []; const { items, asked } = links(true, ME, b); expect(asked).toEqual(['spell|火球|PHB']); expect(items.every((i) => !i.mentions.length)).toBe(true) })
  it('原句：按句号换行断，保底块拆成几截的合起来，卡片写它的名字', () => {
    const k = refKey({ kind: 'actor', actor: 'p1' }), to = 'trpg:person/p1'
    expect(quotesIn([`甲。乙{@i ${linkTag('杜南', { kind: 'person', person: 'p1' })}}丙？丁`], k)).toEqual(['乙杜南丙？']); expect(quotesIn({ runs: [{ t: '前头。去找' }, { t: '杜南', to }, { t: '问问。后头' }] }, k)).toEqual(['去找杜南问问。']); expect(quotesIn([{ type: 'trpgCard', ref: to, name: '杜南' }], k)).toEqual(['杜南'])
    expect(quotesIn(['（见{@area 区域E5f|abc|x}）。'], () => true)).toEqual(['（见区域E5f）。'])
  })
})
describe('从编号里读名字', () => { it.each([['%e7%a9%ba%e6%b0%94%e6%b3%a1%e6%b3%a1_aag', '空气泡泡', 'AAG'], ['fighter_phb,state:sub~champion~phb=b1', 'champion', 'PHB'], ['cos', 'cos', null], ['100%_x', '100%', 'X']])('%s', (h, name, source) => { expect(nameFromHash(h)).toEqual({ name, source }) }) })

describe('手画的点删掉再撤销', () => {
  it('放回原来的位置，叠放次序不变；一次删好几个也一样', () => {
    const w = world(), ids = ['a1', 'a3'], next = deleteFeatures(w, 'LA', ids), at = ids.map((id) => ({ id, index: featureIndex(w, 'LA', id), raw: rawFeature(w, 'LA', id) })).sort((a, b) => a.index - b.index)
    expect(at.every((x) => x.index >= 0)).toBe(true); expect(text(at.reduce((m, x) => putRawFeature(m, 'LA', x.id, x.raw, x.index), next).layers)).toBe(text(w.layers))
  })
})
