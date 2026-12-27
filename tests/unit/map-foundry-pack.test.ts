// @vitest-environment node
/* eslint-disable @typescript-eslint/no-explicit-any -- 原件原样读，不套类型 */
// 单元 3 · A：分包根、读库、拼文档。样本：work/map-samples/单元3-待看（真实旧库）；没有样本的机器跳过。小例只用来造真样本里没有的坏情况。
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { zipSync, strToU8 } from 'fflate'
import { prepareInputs } from '../../src/core/map/content/archive'
import { analyzeFoundry, selectDocuments } from '../../src/core/map/content/foundry-package'
import { assembleDocuments } from '../../src/core/map/sources/readers/foundry-docs'
import { readPack, type LevelReader } from '../../src/core/map/sources/readers/foundry-db'
import { ONLY_MANIFEST, splitRoots } from '../../src/core/map/sources/readers/foundry-root'
import { ADVENTURE_DOCS } from '../../src/core/map/vendor/foundry-cli/hierarchy'
import { files, folder, id, lines, SAMPLES } from '../helpers/foundry-fixtures'

type Row = Record<string, any>
const manifest = (x: Row = {}): Row => ({ id: 'mod', title: '模组', version: '1.0', packs: [{ name: 'maps', label: '地图', type: 'Scene', path: 'packs/maps.db' }], ...x })
const one = async (list: Parameters<typeof analyzeFoundry>[0], opts = {}) => (await analyzeFoundry(list, opts)).packages[0]!
const codes = (l: ReadonlyArray<{ code: string }>): string[] => l.map((x) => x.code)

describe('分包根', () => {
  it('包里的散 JSON、UVTT、图片归模组，不另建图；同批别的散件照旧；嵌在里面的模组归自己', async () => {
    const r = await splitRoots(files({ 'a/module.json': manifest(), 'a/packs/maps.db': '', 'a/x.dd2vtt': '{}', 'a/img/1.webp': 'x', 'a/sub/module.json': manifest({ id: 'in' }), 'a/sub/2.webp': 'x', 'b.dd2vtt': '{}', 'ab/3.png': 'x' }))
    expect(r.roots.map((x) => [x.id, [...x.files.keys()].sort()])).toEqual([['mod', ['img/1.webp', 'module.json', 'packs/maps.db', 'x.dd2vtt']], ['in', ['2.webp', 'module.json']]])
    expect(r.loose.map((x) => x.path)).toEqual(['b.dd2vtt', 'ab/3.png'])
  })
  it('只有清单：只给提示，旁边另挑的散件不被吞', async () => {
    for (const list of [{ 'module.json': manifest() }, { 'a/module.json': manifest() }]) { const r = await splitRoots(files(list)); expect([r.roots, r.loose, r.issues.map((x) => x.reason)]).toEqual([[], [], [ONLY_MANIFEST]]) }
    const r = await splitRoots(files({ 'module.json': manifest(), 'map.png': 'x' })); expect([r.roots, r.loose.map((x) => x.path)]).toEqual([[], ['map.png']])
  })
  it('世界存档不扫也不当散件；坏清单不拆成散图；别的软件的 module.json 照旧当散件', async () => {
    const world = { id: 'w', title: '世界', system: 'dnd5e', coreVersion: '12' }
    const r = await splitRoots(files({ 'w/world.json': world, 'w/data/scenes.db': '{}', 'w/art.png': 'x', 'w/m/module.json': manifest(), 'w/m/1.webp': 'x', 'bad/module.json': '{', 'bad/packs/a.db': '', 'bad/1.png': 'x', 'c/module.json': { name: 'npm-thing' }, 'c/1.png': 'x' }))
    expect([r.roots.map((x) => x.path), r.loose.map((x) => x.path), codes(r.issues).sort()]).toEqual([['w/m/'], ['c/module.json', 'c/1.png'], ['bad-manifest', 'world']])
  })
  it('目录和同内容的 ZIP 读出来一样', async () => {
    const scene = { _id: id('s'), name: '厅', walls: [{ _id: id('w'), c: [0, 0, 1, 1] }], img: 'modules/mod/1.webp' }, tree = { 'm/module.json': manifest(), 'm/packs/maps.db': lines(scene), 'm/1.webp': 'x' }
    const zip = zipSync(Object.fromEntries(await Promise.all(files(tree).map(async (f) => [f.path, strToU8(await (f.file as Blob).text())] as const))))
    const dir = await one(files(tree)), packed = await one((await prepareInputs([{ path: 'x.zip', file: new Blob([zip as Uint8Array<ArrayBuffer>]) }])).inputs)
    const seen = (p: typeof dir): unknown => [[...p.records], p.mapTree, p.links, p.assets, p.maps, p.issues.map(({ root: _r, ...x }) => x)]
    expect(seen(packed)).toEqual(seen(dir)); expect(dir.assets.map((a) => a.path)).toEqual(['1.webp'])
  })
})

describe('读合集', () => {
  const rec = (x: Row): string => lines(x)
  it('旧库取最终有效的；坏行、没编号的写明在哪一行；空的说是空的', async () => {
    const p = await one(files({ 'm/module.json': manifest(), 'm/packs/maps.db': `${rec({ _id: id('a'), name: '旧' })}\n${rec({ _id: id('b'), name: '乙' })}\nxx\n${rec({ _id: id('a'), name: '新' })}\n${rec({ _id: id('b'), $$deleted: true })}\n${rec({ name: '没号' })}` }))
    expect(p.maps.map((m) => m.name)).toEqual(['新', '没号'])
    expect(p.issues.filter((x) => /bad-record|no-id/.test(x.code)).map((x) => [x.code, x.key])).toEqual([['bad-record', '第 3 行'], ['no-id', '第 6 行']]); expect(p.packs[0]!.partial).toBe(true)
    expect(codes((await one(files({ 'm/module.json': manifest(), 'm/packs/maps.db': '' }))).issues)).toEqual(['empty-pack', 'no-maps'])
  })
  it('清单的几种路径写法都是包内；指到外面的不读；缺文件写明', async () => {
    const at = async (path: string): Promise<string[]> => { const p = await one(files({ 'm/module.json': manifest({ packs: [{ name: 'maps', entity: 'Scene', path }] }), 'm/packs/maps.db': rec({ _id: id('a'), name: '甲' }), 'secret.db': rec({ _id: id('z'), name: '外' }) })); return [...p.maps.map((m) => m.name), ...codes(p.issues)] }
    for (const path of ['packs/maps.db', './packs/maps.db', '/packs/maps.db', 'modules/mod/packs/maps.db', 'packs/maps', '']) expect(await at(path), path).toEqual(['甲'])
    expect(await at('../secret.db')).toEqual(['unsafe-path', 'no-maps'])
    expect(codes((await one(files({ 'm/module.json': manifest(), 'm/a.png': 'x' }))).issues)).toEqual(['no-db', 'no-maps'])
  })
  const level = (kv: Record<string, Row>): LevelReader => async function* () { for (const [k, v] of Object.entries(kv)) yield [k, JSON.stringify(v)] as const }
  const db = (extra: Record<string, unknown> = {}): ReturnType<typeof files> => files({ 'm/module.json': manifest(), 'm/packs/maps/CURRENT': 'MANIFEST-000001\n', 'm/packs/maps/MANIFEST-000001': 'x', ...extra })
  it('新旧两份：空旧库、升级留下的同一份旧库只用新的；差了几条就写明差在哪；新的坏了不悄悄改用旧的', async () => {
    const a = { _id: id('a'), name: '新甲' }, read = { level: level({ [`!scenes!${a._id}`]: a }) }
    for (const old of ['', rec({ ...a, name: '旧甲' })]) { const p = await one(db({ 'm/packs/maps.db': old }), read); expect([p.maps.map((m) => m.name), p.issues]).toEqual([['新甲'], []]) }
    const p = await one(db({ 'm/packs/maps.db': `${rec(a)}\n${rec({ _id: id('b'), name: '乙' })}` }), read)
    expect([p.maps.map((m) => m.name), p.issues[0]!.code, p.issues[0]!.reason.includes(id('b'))]).toEqual([['新甲'], 'two-dbs', true])
    const broken = await one(files({ 'm/module.json': manifest(), 'm/packs/maps/CURRENT': 'MANIFEST-000009\n', 'm/packs/maps.db': rec(a) }), read); expect([broken.maps, codes(broken.issues)]).toEqual([[], ['broken-db', 'no-maps']])
    const boom: LevelReader = async function* () { yield [`!scenes!${a._id}`, JSON.stringify(a)] as const; throw new Error('数据块坏了') }
    const half = await one(db(), { level: boom }); expect([half.maps, half.issues[0]!.reason]).toEqual([[], expect.stringContaining('数据块坏了')])
  })
  it('分开存的子记录按原来的次序拼回；缺的留编号、没上级的写明；没写的集合不补，0、false、null、空数组照旧', async () => {
    const [s, w1, w2, t, d, e, r, h] = ['s', 'w1', 'w2', 't', 'd', 'e', 'r', 'h'].map(id) as string[]
    const kv = { [`!scenes!${s}`]: { _id: s, name: '厅', walls: [w2, w1, 'gone000000000000'], tokens: [t], regions: [r], lights: [], fog: null, darkness: 0, active: false }, [`!scenes.walls!${s}.${w1}`]: { _id: w1, c: [1] }, [`!scenes.walls!${s}.${w2}`]: { _id: w2, c: [2], flags: { any: { deep: null } } },
      [`!scenes.tokens!${s}.${t}`]: { _id: t, delta: d }, [`!scenes.tokens.delta!${s}.${t}.${d}`]: { _id: d, effects: [e] }, [`!scenes.tokens.delta.effects!${s}.${t}.${d}.${e}`]: { _id: e, name: '眩晕' }, [`!scenes.regions!${s}.${r}`]: { _id: r, behaviors: [h] }, [`!scenes.regions.behaviors!${s}.${r}.${h}`]: { _id: h, type: '插件的种类' }, '!scenes.walls!lost000000000000.x': { _id: 'x' } }
    const p = await one(db(), { level: level(kv) })
    expect([...p.records.values()][0]!.value).toEqual({ _id: s, name: '厅', walls: [{ _id: w2, c: [2], flags: { any: { deep: null } } }, { _id: w1, c: [1] }, 'gone000000000000'], tokens: [{ _id: t, delta: { _id: d, effects: [{ _id: e, name: '眩晕' }] } }], regions: [{ _id: r, behaviors: [{ _id: h, type: '插件的种类' }] }], lights: [], fog: null, darkness: 0, active: false })
    expect([codes(p.issues), p.orphans.map((x) => x.value)]).toEqual([['missing-child', 'orphan'], [{ _id: 'x' }]])
  })
  it('取消：停下来，不交半份', async () => { const c = new AbortController(); c.abort(new Error('停')); await expect(analyzeFoundry(files({ 'm/module.json': manifest(), 'm/packs/maps.db': '' }), { signal: c.signal })).rejects.toThrow('停') })
})

// ───────── 真实旧库：期望值由这里自己逐行读原文件得出 ─────────
const OLD: Array<[string, string]> = [['DrMapzo', 'v0.8-DrMapzo/foundry-drmapzo-free-v0.19.1'], ['SirZeel', 'v0.8-SirZeel只有底图/sirzeel-maps-v1.0.6'], ['Steves', 'v0.8-Steves场景/steves-scenes'], ['Murkwurst', 'v9写法-Murkwurst六边形和棋子/murkwurst-is-burning-HEAD']]
describe.skipIf(!existsSync(SAMPLES))('真实旧库逐条对原文', () => {
  it.each(OLD)('%s：每个合集的最终记录和原文件逐字段一样', async (_n, dir) => {
    const input = await folder(join(SAMPLES, dir)), { packages: [p], loose } = await analyzeFoundry(input)
    expect(loose).toEqual([])
    for (const d of p!.root.packs) {
      const last = new Map<string, Row>(); for (const l of readFileSync(join(SAMPLES, dir, d.path), 'utf8').split('\n')) if (l.trim()) { const v = JSON.parse(l) as Row; last.set(v._id, v) }
      expect(Object.fromEntries([...p!.records.values()].filter((r) => r.pack === d.name).map((r) => [r.id, r.value])), d.name).toEqual(Object.fromEntries(last))
    }
    expect(p!.packs.every((x) => x.kind === 'nedb' && !x.partial)).toBe(true); expect(p!.maps.length).toBeGreaterThan(0)
  }, 30_000)
  it('Delian：合集里的冒险是空的，0 张图，不从旁边的世界存档凑', async () => {
    const { packages: [p], issues, loose } = await analyzeFoundry(await folder(join(SAMPLES, 'v10-DelianTomb/the-delian-tomb-HEAD')))
    expect([p!.maps, p!.mapTree, codes(issues), loose]).toEqual([[], [], ['world'], []]); expect(codes(p!.issues)).toContain('no-maps')
    expect([...p!.root.files.keys()].some((f) => f.startsWith('data/'))).toBe(false)
    const book = [...p!.records.values()].filter((r) => r.type === 'Adventure'); expect(book).toHaveLength(1)
    expect(ADVENTURE_DOCS.flatMap((c) => (book[0]!.value[c] as unknown[] | undefined) ?? [])).toEqual([])
  })
})
it('直接调用：认不出的集合原文留着', async () => {
  const { roots } = await splitRoots(files({ 'm/module.json': manifest(), 'm/a': 'x' })), got = await readPack(roots[0]!, roots[0]!.packs[0]!)
  const r = assembleDocuments({ ...got, records: [{ key: '!wonders!a', value: { _id: 'a', x: 1 } }] }); expect([r.records[0]!.value, codes(r.issues)]).toEqual([{ _id: 'a', x: 1 }, ['unknown-type']])
})

describe('清单声明了但没读成的合集目录', () => {
  it('缺 CURRENT 的新库：只选部分时不带它的文件，写进 withheld；全选照收', async () => {
    const m = manifest({ packs: [{ name: 'maps', label: '地图', type: 'Scene', path: 'packs/maps.db' }, { name: 'extra', label: '另一份', type: 'Scene', path: 'packs/extra' }] })
    const scene = (n: string) => ({ _id: id(n), name: n, width: 100 })
    const p = (await analyzeFoundry(files({ 'mod/module.json': m, 'mod/packs/maps.db': lines(scene('甲'), scene('乙')), 'mod/packs/extra/000003.ldb': 'x', 'mod/packs/extra/MANIFEST-000002': 'y' }))).packages[0]!
    const some = selectDocuments(p, { maps: [p.maps[0]!.record], extras: true })!
    expect([...some.files].filter((f) => f.startsWith('packs/extra/'))).toEqual([])
    expect(some.withheld.map((w) => w.path).sort()).toEqual(['packs/extra/000003.ldb', 'packs/extra/MANIFEST-000002'])
    expect([...selectDocuments(p, { maps: 'all' })!.files].filter((f) => f.startsWith('packs/extra/'))).toHaveLength(2)
  })
})
