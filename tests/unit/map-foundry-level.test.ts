// @vitest-environment node
/* eslint-disable @typescript-eslint/no-explicit-any -- 原件原样读，不套类型 */
// 单元 3 · A：新库（LevelDB）真样本对账，全走正式的 readPack / analyzeFoundry，读库用打包好的后台线程文件。
//   参照 tests/fixtures/foundry-official.json：2026-12-27 用官方 Foundry CLI（extractPack）和它用的 classic-level 读样本的临时副本得出，不经过本仓库的代码。
//   whole = 每条主文档完整内容的摘要（键的先后不算；官方会给没写的嵌入集合补空的，两边都去掉空的再比）。
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Database } from '@jsprismarine/leveldb'
import { zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { prepareInputs } from '../../src/core/map/content/archive'
import { analyzeFoundry, selectDocuments, selectedOriginals, type FoundryPackage, type TreeNode } from '../../src/core/map/content/foundry-package'
import { splitRoots } from '../../src/core/map/sources/readers/foundry-root'
import { files, folder, id, levelWorker, REFERENCE, SAMPLES } from '../helpers/foundry-fixtures'
import OFFICIAL from '../fixtures/foundry-official.json'

type Row = Record<string, any>
interface Official { rows: number; raw: string; docs: number; whole: string; scenes: number; walls: number; lights: number; unique?: number; places?: Array<[string, string]>; pins?: Array<[string, number, number]>; macros?: [number, number] }
const official = OFFICIAL as unknown as Record<string, Official>
const EMBEDDED = new Set(['items', 'effects', 'cards', 'combatants', 'groups', 'pages', 'categories', 'sounds', 'behaviors', 'results', 'delta', 'drawings', 'tokens', 'levels', 'lights', 'notes', 'regions', 'templates', 'tiles', 'walls'])
const canon = (v: any): string => (Array.isArray(v) ? `[${v.map(canon).join()}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().filter((k) => k !== '_key' && !(EMBEDDED.has(k) && (v[k] === null || (Array.isArray(v[k]) && !v[k].length)))).map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join()}}` : JSON.stringify(v))
const sha = (s: string): string => createHash('sha256').update(s).digest('hex').slice(0, 16)
const read = async (dir: string): Promise<{ p: FoundryPackage; loose: number }> => { const { read: level } = await levelWorker(), r = await analyzeFoundry(await folder(dir), { level }); return { p: r.packages[0]!, loose: r.loose.length } }

const PACKS: Array<[string, string, string]> = [
  ['Birdies', join(REFERENCE, 'BirdiesNeverwinterProject'), 'BirdiesNeverwinterProject_packs_'], ['DOTMM', join(REFERENCE, 'tychmaps-dotmm-VTT'), 'tychmaps-dotmm-VTT_packs_'],
  ...['v10-HoloGrounds视频底图和声音', 'v11-DSA5声音/dsa5_introduction-HEAD', 'v12-ADayAt', 'v12到13-纽约街区/New-York-battlemaps-HEAD', 'v13-MAD凡达林只有数据/mad-phandelver', 'v14-ADayAt', 'v14-MAD凡达林只有数据/mad-phandelver', 'v14-Sablewood整本冒险带棋子', 'v14-Zeitgeist区域和声音/zeitgeist-battlemaps', 'v14-wgtnGM六边形', 'v14-官方RestoredKeep楼层'].map((x): [string, string, string] => [x.split('/')[0]!, join(SAMPLES, x), `${x.replaceAll('/', '_')}_packs_`]),
]
describe('真实新库逐条对官方解包', () => {
  for (const [name, dir, key] of PACKS) it.skipIf(!existsSync(dir))(`${name}：每个合集的完整文档、子对象次序和官方一样`, async () => {
    const { p, loose } = await read(dir); expect(loose).toBe(0); expect(p.packs.length).toBeGreaterThan(0)
    for (const pack of p.packs) {
      const want = official[`${key}${pack.path.split('/').pop()}`]!, top = [...p.records.values()].filter((r) => r.pack === pack.decl.name && !r.parent), scenes = [...p.records.values()].filter((r) => r.pack === pack.decl.name && r.type === 'Scene'), sum = (k: string): number => scenes.reduce((n, s) => n + ((s.value[k] as unknown[] | undefined)?.length ?? 0), 0)
      expect([pack.kind, pack.partial], pack.decl.name).toEqual(['level', false])
      expect([top.length, scenes.length, sum('walls'), sum('lights')], pack.decl.name).toEqual([want.docs, want.scenes, want.walls, want.lights])
      expect(sha(top.map((r) => `${r.key}\n${canon(r.value)}`).sort().join('\n')), pack.decl.name).toBe(want.whole)
    }
    // 文件一个不少：全选的 + 程序 + 读完的数据库 = 磁盘上这个包的全部文件，三份互不重叠
    const disk = readdirSync(dir, { withFileTypes: true, recursive: true }).filter((e) => e.isFile() && !e.name.startsWith('.')).map((e) => join(e.parentPath, e.name).slice(dir.length + 1)).sort()
    expect([...selectDocuments(p, { maps: 'all' })!.files, ...p.files.program, ...p.files.database].sort()).toEqual(disk); expect(p.files.program.filter((f) => !/\.(js|mjs|cjs|css|map|json)$/.test(f))).toEqual([])
    expect(p.orphans).toEqual([]); expect(p.issues.filter((x) => /missing-child|orphan|two-dbs|broken|damaged|no-reader|bad-/.test(x.code))).toEqual([])
  }, 60_000)

  const DOTMM = join(REFERENCE, 'tychmaps-dotmm-VTT'), BIRDIES = join(REFERENCE, 'BirdiesNeverwinterProject')
  it.skipIf(!existsSync(BIRDIES))('Birdies：选一张 + 余料，36 份 UVTT 一份不带、都列出来；全选都在', async () => {
    const { p } = await read(BIRDIES), uvtt = [...p.root.files.keys()].filter((f) => f.endsWith('.dd2vtt')), s = selectDocuments(p, { maps: [p.maps[0]!.record], extras: true })!, all = selectDocuments(p, { maps: 'all' })!
    expect(uvtt.length).toBeGreaterThan(0); expect(uvtt.filter((f) => s.files.has(f))).toEqual([]); expect(uvtt.every((f) => s.withheld.some((x) => x.path === f) && all.files.has(f))).toBe(true)
  }, 60_000)
  it.skipIf(!existsSync(DOTMM))('DOTMM：112 张唯一、出处全留；作者的文件夹、图钉到页、宏都和官方解包的一致；选一张不夹带别的图', async () => {
    const want = official['tychmaps-dotmm-VTT_packs_adventure']!, { p } = await read(DOTMM), rec = (u: string) => p.records.get(u)!
    expect([p.maps.length, p.maps.reduce((n, m) => n + 1 + m.also.length, 0)]).toEqual([want.unique, want.scenes])
    const books = [...p.records.values()].filter((r) => r.type === 'Adventure'), members = (b: string, t: string) => [...p.records.values()].filter((r) => r.parent === b && r.type === t)
    // 文件夹链：每张图在它自己那本冒险里的上级，逐级往上
    const chain = (b: string, f: unknown): string[] => { const x = members(b, 'Folder').find((r) => r.id === f); return x ? [...chain(b, x.value.folder), String(x.value.name)] : [] }
    expect(books.map((b) => [b.id, sha(members(b.uid, 'Scene').map((s) => `${s.id}:${chain(b.uid, s.value.folder).join('/')}`).sort().join('\n'))]).sort()).toEqual(want.places)
    // 树上每张图站的位置 = 它的文件夹链
    const walk = (l: readonly TreeNode[], at: string[]): Array<[string, string]> => l.flatMap((n) => (n.kind === 'doc' ? [[n.key, at.join('/')] as [string, string]] : walk(n.children, n.kind === 'folder' ? [...at, n.name] : at)))
    const placed = walk(p.mapTree, []); expect(placed.map((x) => x[0]).sort()).toEqual(p.maps.map((m) => m.record).sort()); for (const [u, at] of placed) expect(at).toBe(chain(rec(u).parent!, rec(u).value.folder).join('/'))
    // 有一本装着全部 112 张：全挂在那本的文件夹里，别的分册不留空壳；副本一步查到列出的那条
    const full = books.filter((b) => new Set(members(b.uid, 'Scene').map((s) => s.id)).size === want.unique); expect(full).toHaveLength(1)
    expect(p.maps.every((m) => rec(m.record).parent === full[0]!.uid)).toBe(true); expect(placed.every((x) => x[1] !== '')).toBe(true)
    expect(p.mapTree.flatMap((n) => n.children.map((c) => c.record))).toEqual([full[0]!.uid])
    expect(p.copies.size).toBe(p.maps.concat(p.notes).reduce((n, m) => n + m.also.length, 0)); for (const [u, to] of p.copies) expect(canon(rec(u).value)).toBe(canon(rec(to).value))
    const isListed = new Set([...p.maps, ...p.notes].map((m) => m.record)); for (const l of p.links) if (l.to && /^(Scene|JournalEntry)$/.test(rec(l.to).type)) expect(isListed.has(p.copies.get(l.to) ?? l.to)).toBe(true)
    // 选一张 + 余料：带走的文件里没有写着别的图的
    const extra = selectDocuments(p, { maps: [p.maps[0]!.record], extras: true })!, names = p.maps.slice(1).map((m) => JSON.stringify(m.name))
    for (const f of extra.files) if (f.endsWith('.json')) { const t = await (await p.root.files.get(f)!.blob()).text(); expect(/"walls"\s*:/.test(t) || names.some((n) => new RegExp(`"(name|scene)"\\s*:\\s*${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(t)), f).toBe(false) }
    expect(extra.withheld.length).toBeGreaterThan(100)
    const from = (b: string, f: RegExp) => p.links.filter((l) => f.test(l.field) && rec(l.from).parent === b)
    expect(books.map((b) => { const l = from(b.uid, /^notes\.\d+\.entryId$/); return [b.id, l.length, l.filter((x) => x.to && !x.why && rec(x.to).parent === b.uid).length] }).sort()).toEqual(want.pins)
    const macros = p.links.filter((l) => /behaviors\.\d+\.system\.uuid$/.test(l.field) && l.raw.startsWith('Macro.')); expect([macros.length, macros.filter((l) => l.to && rec(l.to).parent === rec(l.from).parent).length]).toEqual(want.macros)
    const m = p.maps[0]!, s = selectDocuments(p, { maps: [m.record] })!, out = [...selectedOriginals(p, s)]
    // 日志和宏在另外两本冒险里：只带这张图明确指着的那几条，任何一本里都没有别的图
    expect(out.flatMap((x) => (x.value.scenes as Row[]).map((y) => y._id))).toEqual([rec(m.record).id])
    const reached = new Set([m.record]); for (const u of reached) for (const l of p.links) if (l.from === u && l.to && rec(l.to).type !== 'Scene') reached.add(l.to)
    expect([...s.records].filter((u) => !/^(Adventure|Folder)$/.test(rec(u).type)).sort()).toEqual([...reached].sort()); expect(reached.size).toBeGreaterThan(1)
  }, 60_000)
  it.skipIf(!existsSync(DOTMM))('DOTMM：同内容的 ZIP 和目录读出同一棵树、同样的依赖', async () => {
    // 媒体只影响「路径在不在」，不影响识别：两边都换成一个字节的，不在测试里压 489 MB
    const real = (await folder(DOTMM)).map((f) => (/\/packs\/|module\.json$/.test(f.path) ? f : { path: f.path, file: new Blob(['x']) })), { read: level } = await levelWorker()
    const zip = zipSync(Object.fromEntries(await Promise.all(real.map(async (f) => [f.path, new Uint8Array(await (f.file as Blob).arrayBuffer())] as const))), { level: 1 })
    const a = (await analyzeFoundry(real, { level })).packages[0]!, b = (await analyzeFoundry((await prepareInputs([{ path: 'dotmm.zip', file: new Blob([zip as Uint8Array<ArrayBuffer>]) }])).inputs, { level })).packages[0]!
    const seen = (p: FoundryPackage): string => sha(JSON.stringify([p.maps, p.notes, p.mapTree, p.noteTree, p.links, p.assets, [...p.records.keys()]])); expect(seen(b)).toBe(seen(a))
  }, 60_000)
})

describe('真实新库的关系', () => {
  const at = (x: string): string => join(SAMPLES, x)
  it.skipIf(!existsSync(at('v14-MAD凡达林只有数据')))('MAD：两个合集里同号、内容不同的日志分开列；场景指着它的分不清就不接，原值留着；没下载的附件据实报缺', async () => {
    const { p } = await read(at('v14-MAD凡达林只有数据/mad-phandelver')), count = new Map<string, Set<string>>()
    for (const r of p.records.values()) if (r.type === 'JournalEntry') count.set(r.id, (count.get(r.id) ?? new Set()).add(canon(r.value)))
    const twice = [...count].filter(([, v]) => v.size > 1).map(([k]) => k); expect(twice.length).toBeGreaterThan(0)
    for (const k of twice) {
      expect(p.notes.filter((n) => p.records.get(n.record)!.id === k)).toHaveLength(count.get(k)!.size)
      const l = p.links.filter((x) => x.raw.startsWith(`JournalEntry.${k}`) && p.records.get(x.from)!.type === 'Scene'); expect(l.length).toBeGreaterThan(0); expect(l.every((x) => !x.to && /分不清/.test(x.why!))).toBe(true)
      const m = p.maps.find((y) => y.record === l[0]!.from)!, s = selectDocuments(p, { maps: [m.record] })!; expect([...s.records].filter((u) => p.records.get(u)!.id === k), '几条候选都带上').toHaveLength(count.get(k)!.size)
    }
    const lost = p.assets.filter((x) => x.state === 'missing'); expect(lost.length).toBeGreaterThan(0); expect(lost.every((x) => !x.path && !!x.raw)).toBe(true)
  }, 60_000)
  it.skipIf(!existsSync(at('v11-DSA5声音')))('DSA5：场景的声音在别的包里，一个不漏地写明在外面，不拿包里同名的顶；中英两套合集各接各的日志', async () => {
    const { p } = await read(at('v11-DSA5声音/dsa5_introduction-HEAD')), scenes = [...p.records.values()].filter((r) => r.type === 'Scene'), sounds = scenes.flatMap((s) => (s.value.sounds as Row[]).map((x) => [s.uid, x.path as string]))
    expect(sounds.length).toBeGreaterThan(0)
    for (const [u, path] of sounds) expect(p.assets.some((x) => x.from === u && x.raw === path && x.state === (/^modules\/dsa5-introduction\//.test(path!) ? 'found' : 'external')), path).toBe(true)
    // 旧写法按名字写的：自己从原文里数，名字在写明的合集里恰好一条的都要接上
    const texts: string[] = [], all = (v: any): void => { if (typeof v === 'string') texts.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(all) }, top = [...p.records.values()]; for (const r of top) all(r.value)
    const wanted = texts.flatMap((t) => [...t.matchAll(/@Compendium\[dsa5-introduction\.([^.\]]+)\.([^\]]+)\]/g)]).filter((m) => !/^[A-Za-z0-9]{16}$/.test(m[2]!) && top.filter((r) => r.pack === m[1] && r.type !== 'Folder' && r.value.name === m[2]).length === 1)
    const named = p.links.filter((l) => l.by === 'name' && l.raw.startsWith('@Compendium[')); expect(wanted.length).toBeGreaterThan(0); expect(named.map((l) => l.raw).sort()).toEqual(wanted.map((m) => m[0]).sort())
    for (const l of named) expect(l.raw.endsWith(`.${String(p.records.get(l.to!)!.value.name)}]`)).toBe(true)
    const pins = p.links.filter((l) => /^notes\.\d+\.entryId$/.test(l.field)); expect(pins.length).toBeGreaterThan(0)
    for (const l of pins) if (l.to) expect(p.records.get(l.to)!.pack.includes('introductionen')).toBe(p.records.get(l.from)!.pack.includes('introductionen'))
  }, 60_000)
})

describe('新库的坏情况和收尾', () => {
  const kv = (n: number): Array<[string, Row]> => Array.from({ length: n }, (_, i) => [`!scenes!${id(`s${i}x`)}`, { _id: id(`s${i}x`), name: `图${i}`, text: '重复的字'.repeat(300) }])
  async function made(compression: number | undefined, n = 60): Promise<Record<string, Uint8Array>> {
    const dir = mkdtempSync(join(tmpdir(), 'foundry-db-'))
    try {
      const db = await Database.open(dir, { createIfMissing: true, ...(compression === undefined ? {} : { compression }) } as never)
      for (const [k, v] of kv(n)) await (db as unknown as { put: (k: Buffer, v: Buffer) => unknown }).put(Buffer.from(k), Buffer.from(JSON.stringify(v)))
      await (db as unknown as { flush: () => Promise<void> }).flush(); await db.close()
      return Object.fromEntries(readdirSync(dir).filter((f) => f !== 'LOCK').map((f) => [f, new Uint8Array(readFileSync(join(dir, f)))]))
    } finally { rmSync(dir, { recursive: true }) }
  }
  const pack = (db: Record<string, Uint8Array>) => [...files({ 'm/module.json': { id: 'mod', title: '模组', packs: [{ name: 'maps', type: 'Scene', path: 'packs/maps' }] } }), ...Object.entries(db).map(([n, b]) => ({ path: `m/packs/maps/${n}`, file: new Blob([b as Uint8Array<ArrayBuffer>]) }))]
  const got = async (db: Record<string, Uint8Array>) => { const w = await levelWorker(), p = (await analyzeFoundry(pack(db), { level: w.read })).packages[0]!; expect(w.alive(), '线程都关了').toBe(0); return p }
  it.each([['不压缩', 0], ['zlib', 2], ['不带头的 deflate', 4]])('压缩过的数据块真的解开：%s', async (_n, c) => {
    const db = await made(c), table = Object.entries(db).filter(([n]) => /\.(ldb|sst)$/.test(n)), p = await got(db)
    expect(table.length).toBeGreaterThan(0); expect(table.reduce((n, [, b]) => n + b.length, 0) < 60 * 1000, '确实压过').toBe(c !== 0)
    expect(p.maps).toHaveLength(60); expect(Object.fromEntries([...p.records.values()].map((r) => [r.key, r.value]))).toEqual(Object.fromEntries(kv(60)))
  })
  it('数据块坏了、缺表文件：整个合集报读不了，不交少了几条的', async () => {
    const db = await made(4), t = Object.keys(db).find((n) => /\.(ldb|sst)$/.test(n))!, bad = { ...db, [t]: db[t]!.slice() }; bad[t]![20]! ^= 255
    const { [t]: _gone, ...less } = db
    for (const x of [bad, less]) { const p = await got(x); expect([p.maps, p.issues.map((i) => i.code), p.packs[0]!.partial]).toEqual([[], ['broken-db', 'no-maps'], true]) }
  })
  it('只读原件：不改传进来的字节；一个批次里取消就停、线程关掉', async () => {
    const db = await made(undefined), was = Object.fromEntries(Object.entries(db).map(([n, b]) => [n, sha(Buffer.from(b).toString('hex'))])); await got(db); expect(Object.fromEntries(Object.entries(db).map(([n, b]) => [n, sha(Buffer.from(b).toString('hex'))]))).toEqual(was)
    const w = await levelWorker(), c = new AbortController(), { roots } = await splitRoots(pack(db)), run = analyzeFoundry(pack(db), { level: w.read, signal: c.signal }); expect(roots).toHaveLength(1)
    setTimeout(() => c.abort(new Error('停')), 0); await expect(run).rejects.toThrow('停'); expect(w.alive()).toBe(0)
  })
})
