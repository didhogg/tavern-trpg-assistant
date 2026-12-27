/* eslint-disable @typescript-eslint/no-explicit-any -- 存档原样读，不套类型 */
// 单元 3A §5.9 第七节：随机连续操作对账本。
//   账本是一张普通的小表，记每件东西在哪张图哪一层、叫什么、谁的、挂着什么；每一步按规则直接改账本，不调用 src/core/map 里的任何函数。
//   只有「新给的编号」从存档里抄（它是随机的，算不出来）；抄之前先验它是不是该换。
//   串数、种子可以从外面给（账本统计=文件名：各种操作走到几次写进去）：账本串数=1000 账本种子=7 npx vitest run tests/unit/map-ownership-ledger.test.ts
import { appendFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getActivePinia, setActivePinia, type Pinia } from 'pinia'
import { nextTick } from 'vue'
import { bench } from '../helpers/map-bench'
import { useToastStore } from '../../src/stores/toast'

vi.mock('../../src/core/map/image-read', async (real) => ({ ...(await real<object>()), readImageInfo: async (b: Blob) => { const v = new DataView(await b.arrayBuffer()); return { width: v.getUint32(16), height: v.getUint32(20) } } }))

type Row = Record<string, any>
type B = Awaited<ReturnType<typeof bench>>
type In = { path: string; file: Blob }
const id = (tag: string): string => `${tag}${'0'.repeat(16)}`.slice(0, 16)
const file = (name: string, data: unknown): In => ({ path: name, file: new Blob([JSON.stringify(data)]) })
const COLS = ['walls', 'lights', 'tiles', 'notes', 'drawings'] as const
type Col = (typeof COLS)[number]

// ───── 刁钻底本：两个场景对象编号全相同、图钉和墙同号、有跨层墙；一份没有楼层表；一栋两层 UVTT；一份没有墙灯的 UVTT ─────
interface Version { shift: number; /** 少了二层。 */ short?: boolean; /** 二层换了编号，名字没变。 */ moved?: boolean; /** 二层的图钉没了。 */ bare?: boolean }
function scene(part: string, name: string, v: Version): Row {
  const n = v.shift, up = v.moved ? 'c' : 'b', two = !v.short
  const on = (k: string): Row => ({ levels: [k] })
  return {
    _id: part, name, width: 1000, height: 1000, padding: 0, grid: { type: 1, size: 100 },
    levels: [{ _id: 'a', name: '一层' }, ...(two ? [{ _id: up, name: '二层' }] : [])],
    walls: [{ _id: id('same'), c: [n, 1, 50, 1], ...on('a') }, ...(two ? [{ _id: id('wb'), c: [n, 2, 50, 2], ...on(up) }, { _id: id('wx'), c: [n, 3, 50, 3], levels: ['a', up] }] : [])],
    lights: two ? [{ _id: id('lb'), x: n, y: 5, config: { dim: 20 }, ...on(up) }] : [],
    tiles: two ? [{ _id: id('tb'), x: n, y: 6, width: 50, height: 60, ...on(up) }] : [],
    notes: [{ _id: id('same'), x: n + 10, y: 10, text: `${name}的一层图钉`, ...on('a') }, ...(two && !v.bare ? [{ _id: id('pb'), x: n + 20, y: 20, text: `${name}的二层图钉`, ...on(up) }] : [])],
    drawings: two ? [{ _id: id('db'), x: n + 30, y: 30, shape: { type: 'r', width: 100, height: 40 }, text: `${name}的绘图`, ...on(up) }] : [],
    sounds: [], tokens: [], regions: [],
  }
}
const PLAIN = 'scenePlain000001'
const plain = (v: Version): Row => { const { levels: _l, ...s } = scene(PLAIN, '平房', { ...v, short: true }); return { ...s, ...Object.fromEntries(COLS.map((c) => [c, s[c].map((x: Row) => ({ ...x, levels: [] }))])) } }
const image = (seed: number): string => { const x = Buffer.alloc(40); x.set([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]); x.writeUInt32BE(1000, 16); x.writeUInt32BE(1000, 20); x.writeUInt32BE(seed, 32); return x.toString('base64') }
const floor = (seed: number, shift: number, empty = false): Row => ({ format: 0.3, resolution: { map_origin: { x: 0, y: 0 }, map_size: { x: 10, y: 10 }, pixels_per_grid: 100 }, line_of_sight: empty ? [] : [[{ x: seed, y: 1 + shift }, { x: seed + 2, y: 1 + shift }]], portals: [], lights: empty ? [] : [{ position: { x: seed, y: 5 + shift }, range: 4, color: 'ffffffff', intensity: 1 }], image: image(seed) })
/** UVTT 的一层：文件标记（内容变了就是另一份）和它带来的墙灯。 */
const floorItems = (seed: number, shift: number, empty = false): Array<{ c: Col; body: string }> => (empty ? [] : [{ c: 'walls', body: JSON.stringify([seed * 100, (1 + shift) * 100, (seed + 2) * 100, (1 + shift) * 100]) }, { c: 'lights', body: JSON.stringify([seed * 100, (5 + shift) * 100]) }])

type FileKind = 'two' | 'plain' | 'keep' | 'twin' | 'shed'
interface Incoming { part: string; title: string; uvtt: boolean; levels: Array<{ id: string | null; name: string; tag: string }>; items: Array<{ c: Col; id: string | null; at: number[]; body: string; name: string }> }
const body = (c: Col, x: Row): string => JSON.stringify(c === 'walls' ? x.c : c === 'tiles' ? [x.x, x.y, x.width, x.height] : [x.x, x.y])
function readScene(s: Row): Incoming {
  const levels = s.levels ? s.levels.map((l: Row) => ({ id: l._id, name: l.name, tag: '' })) : [{ id: 'defaultLevel0000', name: '一层', tag: '' }]
  return { part: s._id, title: s.name, uvtt: false, levels, items: COLS.flatMap((c) => s[c].map((x: Row) => ({ c, id: x._id, at: x.levels.map((l: string) => levels.findIndex((y: Row) => y.id === l)), body: body(c, x), name: x.text ?? '' }))) }
}
/** 一份文件（各版本）：交给插件的字节，和账本自己从原件里读出来的内容。 */
function make(kind: FileKind, v: Version, only?: string): { files: In[]; maps: Incoming[] } {
  if (kind === 'two') { const all = [scene('sceneHall0000001', '大厅', v), scene('sceneOther000001', '别馆', v)].filter((s) => !only || s._id === only); return { files: [file(only ? 'one.json' : 'two.json', only ? all[0] : all)], maps: all.map(readScene) } }
  if (kind === 'plain') return { files: [file('plain.json', plain(v))], maps: [readScene(plain(v))] }
  const seeds = kind === 'keep' ? [1, 2] : kind === 'twin' ? [1, 3] : [7], at = (i: number): number => (i === seeds.length - 1 ? v.shift : 0), empty = kind === 'shed'
  return {
    files: seeds.map((n, i) => file(`${kind}_Lvl${i + 1}.dd2vtt`, floor(n, empty ? 0 : at(i), empty))),
    maps: [{ part: kind, title: kind, uvtt: true, levels: seeds.map((n, i) => ({ id: null, name: seeds.length > 1 ? `第 ${i + 1} 层` : `${kind}_Lvl1`, tag: `${n}/${empty ? 0 : at(i)}` })), items: seeds.flatMap((n, i) => floorItems(n, at(i), empty).map((x) => ({ ...x, id: null, at: [i], name: '' }))) }],
  }
}

// ───── 账本 ─────
interface Lvl { id: string; name: string; by: 'root' | 'frag' | 'user'; from: { inst: number; lvl: string } | null; tag: string; /** 这一层的原件里有哪些东西（集合|编号）。 */ orig: string[] }
interface Item { c: Col; id: string; at: string[]; body: string; name: string; edit: { name?: string; del?: true } | null; src: boolean; held: string[] }
interface Mapp { id: string; title: string; root: { inst: number; part: string; uvtt: boolean; orig: string[]; /** 第几个导进来的（越大越近）。 */ seq: number } | null; levels: Lvl[]; items: Item[] }
const origOf = (m: Incoming): string[] => m.items.flatMap((x) => (x.id ? [`${x.c}|${x.id}`] : []))
class Stop extends Error {}
interface Ledger { maps: Mapp[]; inst: number; seq: number; /** 笔记库里有哪几篇：名字#第几份。 */ notes: string[] }
const copy = (l: Ledger): Ledger => structuredClone(l)
const find = (l: Ledger, sid: string): Mapp => l.maps.find((m) => m.id === sid)!

function rng(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const LIVE: Array<[B, Pinia]> = []
afterEach(async () => { for (const [b, p] of LIVE.splice(0)) { setActivePinia(p); await b.map.ensureSources('') } })

class Run {
  b!: B; pinia!: Pinia; L: Ledger = { maps: [], inst: 0, seq: 0, notes: [] }; serial = 0; log: string[] = []
  constructor(readonly rand: () => number) {}
  int(n: number): number { return Math.floor(this.rand() * n) }
  pick<T>(l: readonly T[]): T { return l[this.int(l.length)]! }
  need<T>(l: readonly T[]): T { if (!l.length) throw new Stop(); return this.pick(l) }
  async open(): Promise<void> { this.b = await bench({}); this.pinia = getActivePinia()!; LIVE.push([this.b, this.pinia]) }
  raw(): Row { setActivePinia(this.pinia); return this.b.raw() }
  sceneOf(sid: string): Row { return this.raw().scenes.find((s: Row) => s._id === sid) }

  // ── 规则（账本自己的） ──
  /** 新图建好以后，把随机给的编号抄进账本。 */
  adopt(m: Incoming, sid: string, inst: number): Mapp {
    const s = this.sceneOf(sid), lv = [...s.levels].sort((x: Row, y: Row) => (x.sort ?? 0) - (y.sort ?? 0))
    const levels = m.levels.map((l, i): Lvl => { const real = l.id ?? lv.find((x: Row) => x.name === l.name)?._id; expect(real, `新图要有「${l.name}」，现在是 ${lv.map((x: Row) => x.name).join('、')}`).toBeTruthy(); return { id: real, name: l.id === 'defaultLevel0000' ? lv[i].name : l.name, by: 'root', from: { inst, lvl: real }, tag: l.tag, orig: origOf(m) } })
    return { id: sid, title: s.name, root: { inst, part: m.part, uvtt: m.uvtt, orig: origOf(m), seq: ++this.L.seq }, levels, items: m.items.map((x) => this.item(x, s, levels)) }
  }
  item(x: Incoming['items'][number], s: Row, levels: Lvl[]): Item {
    const at = x.at.map((i) => levels[i]!.id)
    const real = x.id ?? (s[x.c] as Row[]).find((y) => body(x.c, y) === x.body && (y.levels ?? []).includes(at[0]))?._id
    expect(real, `原件里的${x.c} ${x.body} 要在`).toBeTruthy()
    return { c: x.c, id: real, at, body: x.body, name: x.name, edit: null, src: true, held: [] }
  }
  /** 搬一层：能搬就改账本（新层号先空着），不能搬交回 null。 */
  /** 上一次搬不成是因为会被当成目标原件里的那件（不是眼下撞号）。 */
  taken = false
  carry(from: Mapp, lvl: Lvl, to: Mapp, name: string): { level: Lvl; home: boolean } | null {
    this.taken = false
    const went = from.items.filter((x) => x.at.includes(lvl.id))
    // 原图换过新文件时，搬回去的东西新文件里都得有，不然当外来楼层
    const home = !!lvl.from && to.root?.inst === lvl.from.inst && !to.levels.some((x) => x.id === lvl.from!.lvl) && (lvl.by !== 'frag' || to.root.uvtt || went.every((x) => !x.src || to.root!.orig.includes(`${x.c}|${x.id}`)))
    const moving = went.map((x) => ({ ...structuredClone(x), at: ['?'], held: x.at.length === 1 ? x.held : [] }))
    for (const x of moving) {
      const old = to.items.find((y) => y.c === x.c && y.id === x.id)
      if (!old) continue
      if (!home || !old.at.length || old.body !== x.body || JSON.stringify(old.edit) !== JSON.stringify(x.edit)) return null
    }
    // 自己的东西和目标原件里的同集合同编号：以后会被当成原件的，拦下
    if (to.root && !to.root.uvtt && (home || (lvl.by === 'user' && !(from.root && moving.some((x) => x.src)))) && moving.some((x) => !x.src && to.root!.orig.includes(`${x.c}|${x.id}`))) { this.taken = true; return null }
    let n = name
    for (let i = 2; to.levels.some((x) => x.name === n); i++) n = `${name}（${i}）`
    const level: Lvl = { ...lvl, id: home ? lvl.from!.lvl : '?', name: n, by: home ? 'root' : lvl.by === 'user' && !(from.root && moving.some((x) => x.src)) ? 'user' : 'frag' }
    // 自己的层上带着这张图来源的东西：过去以后由新开的那条拆出记录认领
    if (lvl.by === 'user' && level.by === 'frag') level.orig = from.root!.orig
    from.levels = from.levels.filter((x) => x !== lvl)
    // UVTT 一层一份文件，记录跟着层走：来源带来的层都走光了，这张图就不再是整图
    if (from.root?.uvtt && !from.levels.some((x) => x.by === 'root')) from.root = null
    from.items = from.items.flatMap((x) => (!x.at.includes(lvl.id) ? [x] : x.at.length === 1 ? [] : [{ ...x, at: x.at.filter((k) => k !== lvl.id) }]))
    to.levels.push(level)
    for (const x of moving) { const old = to.items.find((y) => y.c === x.c && y.id === x.id); if (old) { old.at.push('?'); old.held.push(...x.held) } else to.items.push(x) }
    return { level, home }
  }
  /** 新层号从存档抄：回原图必须是原号，别处必须是没用过的新号。 */
  settle(into: Mapp, level: Lvl, home: boolean, real: string, used: ReadonlySet<string>): void {
    if (home) expect(real, '并回要换回原层号').toBe(level.id); else expect(used.has(real), '搬到别的图要给新层号').toBe(false)
    level.id = real
    for (const x of into.items) x.at = x.at.map((k) => (k === '?' ? real : k))
  }

  // ── 对账 ──
  async check(label: string): Promise<void> {
    const raw = this.raw()
    expect(raw.scenes.map((s: Row) => s._id).sort(), `${label}：图`).toEqual(this.L.maps.map((m) => m.id).sort())
    for (const m of this.L.maps) {
      const s = raw.scenes.find((x: Row) => x._id === m.id)
      expect(s.name, `${label}：图名`).toBe(m.title)
      expect(s.levels.map((l: Row) => [l._id, l.name]).sort(), `${label}：「${m.title}」的楼层`).toEqual(m.levels.map((l) => [l.id, l.name]).sort())
      for (const c of COLS) {
        const got = (s[c] ?? []) as Row[]
        expect(new Set(got.map((x) => x._id)).size, `${label}：「${m.title}」的${c}重号`).toBe(got.length)
        expect(got.map((x) => JSON.stringify([x._id, body(c, x), [...(x.levels ?? [])].sort()])).sort(), `${label}：「${m.title}」的${c}`).toEqual(m.items.filter((x) => x.c === c).map((x) => JSON.stringify([x.id, x.body, [...x.at].sort()])).sort())
      }
      setActivePinia(this.pinia); await this.b.map.ensureSources(m.id)
    }
    await nextTick()
    expect((raw.journal as Row[]).map((j) => j.name).sort(), `${label}：笔记库`).toEqual(this.L.notes.map((n) => n.split('#')[0]).sort())
    const held = (raw.noteLinks as Row[]).flatMap((l) => (l.holder.kind === 'embedded' ? [`${l.holder.scene}|${l.holder.field}|${l.holder.id}|${raw.journal.find((j: Row) => j._id === l.note)?.name}`] : []))
    expect(held.sort(), `${label}：挂着的笔记`).toEqual(this.L.maps.flatMap((m) => m.items.flatMap((x) => x.held.map((h) => `${m.id}|${x.c}|${x.id}|${h.split('#')[0]}`))).sort())
    for (const m of this.L.maps) {
      const things = this.b.map.thingsOf(m.id).byKey
      for (const x of m.items) if (x.c === 'notes' || x.c === 'drawings') {
        expect((things.get(`${x.c}:${x.id}`) as Row | undefined)?.name, `${label}：「${m.title}」${x.c} ${x.id} 的名字`).toBe(x.edit?.del ? undefined : x.edit?.name ?? x.name)
        if (!x.edit?.del) { const w = this.b.map.sceneObject({ scene: m.id, collection: x.c, id: x.id }).write as Row; expect(w.to, `${label}：「${m.title}」${x.c} ${x.id} 改到哪（${w.why ?? ''}）`).toBe(x.src ? 'source' : 'scene') }
      }
    }
  }
  /** 这一步没点到的图逐字不变；点到的由对账管。 */
  same(before: Row, touched: readonly string[], label: string): void {
    const now = new Map(this.raw().scenes.map((s: Row) => [s._id, JSON.stringify(s)]))
    for (const s of before.scenes) if (!touched.includes(s._id)) expect(now.get(s._id), `${label}：没点到的「${s.name}」`).toBe(JSON.stringify(s))
  }

  // ── 操作：交回说明；做不了抛 Stop（换一个操作） ──
  async analyze(files: In[]): Promise<{ a: any; plan: any }> {
    setActivePinia(this.pinia)
    const a = (await this.b.map.analyzeBatch(files as never)).analysis!
    return { a, plan: this.b.map.buildPlan(a, { mode: 'new', atlas: this.b.map.atlasList[0] ? { id: this.b.map.atlasList[0]._id } : { name: '测' }, parent: null, name: '' } as never) as any }
  }
  /** 看一遍预览，带上印记。 */
  async look(a: any, plan: any): Promise<any> { setActivePinia(this.pinia); const got = await this.b.map.vttBatch(a, plan); plan.vttSeen = got.seen; return got }
  async bring(kind: FileKind, v: Version): Promise<string> {
    const f = make(kind, v), had = new Set(this.raw().scenes.map((s: Row) => s._id)), { a, plan } = await this.analyze(f.files)
    plan.vtt = Object.fromEntries(plan.maps.map((m: Row) => [m.key, 'copy']))
    const res = await this.b.map.placePlan(a, plan, { open: false })
    const made = plan.maps.map((m: Row) => res.maps[m.key]) as string[]
    for (const sid of made) expect(had.has(sid), '另存要是新图').toBe(false)
    plan.maps.forEach((m: Row, i: number) => this.L.maps.push(this.adopt(f.maps.find((x) => (m.fvtt ? x.part === m.fvtt.scene : true))!, made[i]!, ++this.L.inst)))
    return `导入 ${kind}`
  }
  version(): Version { return { shift: 1 + this.int(5), ...(this.int(4) === 0 ? { short: true } : {}), ...(this.int(4) === 0 ? { moved: true } : {}), ...(this.int(3) === 0 ? { bare: true } : {}) } }
  /**
   * 这份原件该认到哪张图（只看输入文件和账本）：
   *   场景文件 = 同一个原场景号里最近导入的那张整图；
   *   UVTT = 每层是哪份文件整组相同的那栋（同样的几份副本取最近的）；没有整组相同的，只有一栋沾边、而且交得不比原来少才认；别的都是分不清。
   */
  expects(inc: Incoming): { to: Mapp | null; how: 'new' | 'ok' | 'unsure' | 'short' } {
    const roots = this.L.maps.filter((m) => m.root).sort((x, y) => y.root!.seq - x.root!.seq)
    if (!inc.uvtt) { const hit = roots.find((m) => m.root!.part === inc.part); return { to: hit ?? null, how: hit ? 'ok' : 'new' } }
    const tags = (m: Mapp): string[] => {
      const own = m.levels.filter((l) => l.by === 'root').map((l) => l.tag), away = new Map<string, Array<[string, string]>>()
      for (const o of this.L.maps) for (const l of o.levels) if (l.by === 'frag' && l.from?.inst === m.root!.inst && !m.levels.some((x) => x.by === 'root' && x.id === l.from!.lvl)) away.set(l.from.lvl, [...(away.get(l.from.lvl) ?? []), [o.id, l.tag]])
      return [...own, ...[...away.values()].filter((x) => x.length === 1).map((x) => x[0]![1])].sort()
    }
    const want = inc.levels.map((l) => l.tag).sort(), all = roots.filter((m) => m.root!.uvtt).map((m) => ({ m, t: tags(m) }))
    const full = all.find((x) => x.t.join() === want.join())
    if (full) return { to: full.m, how: 'ok' }
    const some = all.filter((x) => x.t.some((k) => want.includes(k)))
    if (!some.length) return { to: null, how: 'new' }
    if (new Set(some.map((x) => x.t.join())).size > 1) return { to: null, how: 'unsure' }
    return { to: some[0]!.m, how: some[0]!.t.length > want.length ? 'short' : 'ok' }
  }
  async overwrite(): Promise<string> {
    const all = this.L.maps.filter((m) => m.root), held = all.filter((m) => m.items.some((x) => x.held.length && x.id === id('pb') && m.levels.some((l) => l.by === 'root' && x.at.includes(l.id))))
    // 挂着笔记的图钉，多半拿没有它的新文件来覆盖
    const wipePin = held.length > 0 && this.int(3) > 0, root = this.need(wipePin ? held : all).root!
    const kind: FileKind = root.uvtt ? root.part as FileKind : root.part === PLAIN ? 'plain' : 'two', v = this.version(), way = kind === 'two' ? this.int(4) : 0, some = root.uvtt && kind !== 'shed' && this.int(4) === 0
    if (wipePin) v.bare = true
    if (root.uvtt) { delete v.short; delete v.moved; delete v.bare }
    // 一张；同一场景的两份不同文件；一个文件里两个场景一起
    const f = way === 1 ? { files: [make(kind, v, root.part), make(kind, { ...v, shift: v.shift + 7 }, root.part)].map((x, i) => ({ ...x.files[0]!, path: `v${i}.json` })), maps: [make(kind, v, root.part).maps[0]!, make(kind, { ...v, shift: v.shift + 7 }, root.part).maps[0]!] } : make(kind, v, way === 2 ? undefined : kind === 'two' ? root.part : undefined)
    if (some) { // 只交其中一层
      const i = this.int(2), m = f.maps[0]!, one = m.levels[i]!
      f.files = [f.files[i]!]; f.maps = [{ ...m, levels: [{ ...one, name: `${kind}_Lvl${i + 1}` }], items: m.items.filter((x) => x.at[0] === i).map((x) => ({ ...x, at: [0] })) }]
    }
    const { a, plan } = await this.analyze(f.files), before = this.raw()
    const fileOf = (m: Row): string => a.docs.find((d: Row) => d.id === m.fvtt?.source)?.entry
    const rows = plan.maps.map((m: Row) => ({ key: m.key as string, inc: way === 1 ? f.maps[fileOf(m) === 'v0.json' ? 0 : 1]! : f.maps.find((x) => !m.fvtt || x.part === m.fvtt.scene)! })).map((r: { key: string; inc: Incoming }) => ({ ...r, ...this.expects(r.inc) })) as Array<{ key: string; inc: Incoming; to: Mapp | null; how: string }>
    plan.vtt = Object.fromEntries(rows.map((r) => [r.key, r.how === 'new' ? 'skip' : 'overwrite']))
    const label = `覆盖${rows.map((r) => `「${r.to?.title ?? r.how}」`).join('')}${JSON.stringify(v)}`
    const got = await this.look(a, plan), of = (key: string): Row => got.rows.find((x: Row) => x.map === key)
    for (const r of rows) expect([of(r.key).repeat, of(r.key).existing], `${label}：认到哪张`).toEqual([r.how !== 'new', r.to?.id ?? null])
    const refuse = async (why: RegExp, tail: string): Promise<string> => {
      setActivePinia(this.pinia); await expect(this.b.map.placePlan(a, plan, { open: false }), label).rejects.toThrow(why)
      expect(this.raw(), `${label}：拦下零写入`).toEqual(before); return `${label}：${tail}拦下`
    }
    if (rows.some((r) => r.how === 'unsure')) return refuse(/分不清/, '分不清')
    if (rows.some((r) => r.how === 'short')) return refuse(/一部分文件/, '交得少')
    const fresh = rows.filter((r) => r.how === 'new'), hits = rows.filter((r) => r.how === 'ok')
    if (!hits.length) { // 哪张都不是：只会新建
      setActivePinia(this.pinia); const res = await this.b.map.placePlan(a, plan, { open: false })
      for (const r of fresh) this.L.maps.push(this.adopt(r.inc, res.maps[r.key]!, ++this.L.inst))
      return `重导 ${kind}：新建`
    }
    if (new Set(hits.map((r) => r.to!.id)).size < hits.length) return refuse(/只留一份/, '撞目标')
    const next = copy(this.L), jobs = hits.map((r) => {
      const m = find(next, r.to!.id), { inc } = r
      const stay = m.items.filter((x) => !x.src || x.at.some((k) => m.levels.find((l) => l.id === k)?.by === 'frag')), out = m.items.filter((x) => !stay.includes(x))
      // 新旧楼层：UVTT 先按同一份文件，再编号、再名字，只在原件自己的层里配
      const roots = m.levels.filter((l) => l.by === 'root'), pair = new Map<string, number>()
      const match = (ok: (l: Lvl, n: Incoming['levels'][number]) => boolean): void => inc.levels.forEach((n, i) => { if ([...pair.values()].includes(i)) return; const hit = roots.find((l) => ok(l, n) && !pair.has(l.id)); if (hit) pair.set(hit.id, i) })
      match((l, n) => inc.uvtt && l.tag === n.tag); match((l, n) => l.id === n.id); match((l, n) => l.name === n.name)
      return { ...r, m, stay, out, pair, lost: roots.filter((l) => !pair.has(l.id)), bad: stay.some((x) => inc.items.some((y) => y.id && y.c === x.c && y.id === x.id)), gone: out.filter((x) => !inc.items.some((y) => y.id && y.c === x.c && y.id === x.id)) }
    })
    if (jobs.some((x) => x.bad)) return refuse(/同编号/, '撞号')
    for (const x of jobs) {
      expect(of(x.key).why, label).toBeUndefined()
      expect(of(x.key).plan.dropped.map((y: Row) => y.id).sort(), `${label}：会去掉哪层`).toEqual(x.lost.map((l) => l.id).sort())
    }
    const gone = jobs.flatMap((x) => x.gone.map((y) => ({ at: `${x.m.id}|${y.c}|${y.id}`, y })))
    expect(got.gone.map((x: Row) => `${x.scene}|${x.field}|${x.id}`).sort(), `${label}：真没了的`).toEqual(gone.map((x) => x.at).sort())
    // 挂在真没了的东西上、别处没挂的笔记：勾了才删
    const lost = new Set(gone.flatMap((x) => x.y.held)), elsewhere = new Set(next.maps.flatMap((m) => m.items.filter((y) => !gone.some((g) => g.y === y)).flatMap((y) => y.held))), only = [...lost].filter((h) => !elsewhere.has(h)), wipe = this.int(2) === 0
    expect(got.loss.notes.filter((n: Row) => !n.elsewhere).map((n: Row) => n.name).sort(), `${label}：能删哪几篇`).toEqual(only.map((h) => h.split('#')[0]).sort())
    plan.vttNotes = wipe
    setActivePinia(this.pinia)
    if (only.length && this.int(2) === 0) { // 看完预览以后，要删的那篇又写了几个字
      const at = gone.find((x) => x.y.held.includes(only[0]!))!, nid = before.noteLinks.find((l: Row) => l.holder.scene === at.at.split('|')[0] && l.holder.field === at.y.c && l.holder.id === at.y.id).note
      this.b.touch((r) => { r.journal.find((j: Row) => j._id === nid).sort += 1 }); await nextTick()
      const later = this.raw(); setActivePinia(this.pinia)
      await expect(this.b.map.placePlan(a, plan, { open: false }), label).rejects.toThrow(/又变了/); expect(this.raw(), `${label}：旧确认零写入`).toEqual(later)
      return `${label}：旧确认拦下`
    }
    const undo = this.b.map.beforeImport(), res = await this.b.map.placePlan(a, plan, { open: false })
    if (this.int(3) === 0) { undo.rollback(); expect(this.raw(), `${label}：撤销逐字还原`).toEqual(before); return `${label}：撤销` }
    if (wipe) next.notes = next.notes.filter((h) => !only.includes(h))
    for (const { m, inc, stay, out, pair, lost: off } of jobs) {
      const s = this.sceneOf(m.id), now = inc.levels.map((n) => n.id ?? s.levels.find((x: Row) => x.name === n.name && !m.levels.some((l) => l.id === x._id))?._id as string)
      const levels = inc.levels.map((n, i): Lvl => ({ id: now[i]!, name: n.id === 'defaultLevel0000' ? s.levels.find((x: Row) => x._id === n.id).name : n.name, by: 'root', from: { inst: m.root!.inst, lvl: now[i]! }, tag: n.tag, orig: origOf(inc) }))
      const items = inc.items.map((x): Item => { const y = this.item(x, s, levels); return { ...y, held: out.find((o) => o.c === y.c && o.id === y.id)?.held ?? [] } })
      for (const x of stay) x.at = [...new Set(x.at.map((k) => {
        if (pair.has(k)) return now[pair.get(k)!]!
        if (!off.some((l) => l.id === k)) return k
        // 那层没了：挪到新文件的某一层（是哪一层由层底高度定，这里只认必须是新文件的层）
        const at = (s[x.c] as Row[]).find((y) => y._id === x.id)?.levels?.[0]; expect(now, `${label}：东西挪到留下的层`).toContain(at); return at as string
      }))]
      m.root!.orig = origOf(inc); m.root!.seq = ++next.seq
      m.items = [...items, ...stay]; m.levels = [...levels, ...m.levels.filter((l) => l.by !== 'root')]
      // 拆出去的那几层记的「原来是哪一层」
      for (const o of next.maps) for (const l of o.levels) if (l.by === 'frag' && l.from?.inst === m.root!.inst) {
        const i = pair.get(l.from.lvl) ?? inc.levels.findIndex((n, k) => (n.id ? n.id === l.from!.lvl : n.tag === l.tag && ![...pair.values()].includes(k)))
        l.from = i >= 0 ? { inst: l.from.inst, lvl: now[i]! } : null
      }
    }
    this.L = next
    for (const r of fresh) this.L.maps.push(this.adopt(r.inc, res.maps[r.key]!, ++this.L.inst))
    this.same(before, jobs.map((x) => x.m.id), label)
    return `${label}${wipe && only.length ? '：连笔记删' : jobs.length > 1 ? '：两张一起' : ''}`
  }
  /** 真点提示条上的撤销，或者留着。 */
  async undoing(before: Row, was: Ledger, label: string): Promise<string> {
    if (this.int(4)) return label
    setActivePinia(this.pinia)
    const t = useToastStore(); await t.runUndo(t.toasts.at(-1)!.id)
    expect(this.raw(), `${label}：撤销逐字还原`).toEqual(before)
    this.L = was
    return `${label}：撤销`
  }
  async split(): Promise<string> {
    const m = this.need(this.L.maps.filter((x) => x.levels.length > 1)), lvl = this.pick(m.levels), name = `拆${++this.serial}`, label = `拆「${m.title}」的「${lvl.name}」成「${name}」`, before = this.raw(), was = copy(this.L), next = copy(this.L)
    setActivePinia(this.pinia)
    const { id: sid } = await this.b.map.splitLevel(m.id, lvl.id, { name })
    const from = find(next, m.id), to: Mapp = { id: sid, title: name, root: null, levels: [], items: [] }
    next.maps.push(to)
    const r = this.carry(from, from.levels.find((l) => l.id === lvl.id)!, to, lvl.name)!
    this.settle(to, r.level, r.home, this.sceneOf(sid).levels[0]._id, new Set(before.scenes.flatMap((s: Row) => s.levels.map((l: Row) => l._id))))
    this.L = next; this.same(before, [m.id, sid], label)
    return this.undoing(before, was, label)
  }
  async carryOver(whole: boolean): Promise<string> {
    const m = this.need(this.L.maps.filter((x) => (whole ? x.levels.length === 1 : x.levels.length > 1) && this.L.maps.length > 1))
    const lvl = this.pick(m.levels), kin = this.L.maps.filter((x) => x !== m && x.root && x.root.inst === lvl.from?.inst), others = this.L.maps.filter((x) => x !== m)
    // 一半时候专挑放得进去、而且是整图的：别家同号的东西进了整图，后面再覆盖才会碰上撞号
    const roomy = others.filter((x) => x.root && !m.items.some((i) => (!i.at.length || i.at.includes(lvl.id)) && x.items.some((j) => j.c === i.c && j.id === i.id)))
    const to = kin.length && this.int(3) ? this.pick(kin) : roomy.length && this.int(2) ? this.pick(roomy) : this.pick(others)
    const label = `${whole ? '并' : '搬'}「${m.title}」${whole ? '' : `的「${lvl.name}」`}进「${to.title}」`, before = this.raw(), was = copy(this.L), next = copy(this.L), from = find(next, m.id), into = find(next, to.id)
    // 自己的楼层搬走了、剩下的是别家的层，自己还有每层都有的东西：拦下
    if (whole && lvl.by === 'frag' && m.items.some((x) => x.src && !x.at.length)) {
      setActivePinia(this.pinia); await expect(this.b.map.mergeMap(m.id, to.id), label).rejects.toThrow(/自己的楼层已经搬走/); expect(this.raw(), `${label}：拦下零写入`).toEqual(before)
      return `${label}：没层可跟拦下`
    }
    // 整张并：这张图只有一层，每层都有的东西就是这一层的
    if (whole) for (const x of from.items) if (!x.at.length) x.at = [lvl.id]
    const r = this.carry(from, from.levels[m.levels.indexOf(lvl)]!, into, whole ? m.title : lvl.name)
    setActivePinia(this.pinia)
    const act = async (): Promise<string> => (whole ? (await this.b.map.mergeMap(m.id, to.id)).level : (await this.b.map.moveLevelTo(m.id, lvl.id, to.id)).level)
    if (!r) { await expect(act(), label).rejects.toThrow(this.taken ? /原件里已经有同编号/ : /目标图里已经有同编号/); expect(this.raw(), `${label}：拦下零写入`).toEqual(before); return `${label}：${this.taken ? '误认' : ''}拦下` }
    const real = await act()
    this.settle(into, r.level, r.home, real, new Set(before.scenes.flatMap((s: Row) => s.levels.map((l: Row) => l._id))))
    if (whole) next.maps = next.maps.filter((x) => x !== from)
    this.L = next; this.same(before, [m.id, to.id], label)
    return this.undoing(before, was, r.home ? `${whole ? '并' : '搬'}回原图「${label}」` : label)
  }
  target(ok: (x: Item) => boolean): { m: Mapp; x: Item } { return this.need(this.L.maps.flatMap((m) => m.items.flatMap((x) => ((x.c === 'notes' || x.c === 'drawings') && x.src && !x.edit?.del && ok(x) ? [{ m, x }] : [])))) }
  async keyOf(m: Mapp, x: Item): Promise<string> {
    setActivePinia(this.pinia); await this.b.map.ensureSources(m.id); this.b.map.open(m.id); await nextTick()
    const w = this.b.map.sceneObject({ scene: m.id, collection: x.c, id: x.id }).write as Row
    expect(w.to, `「${m.title}」${x.c} ${x.id} 要能改（${w.why ?? ''}）`).toBe('source')
    return w.key
  }
  async edit(act: 'name' | 'back' | 'del'): Promise<string> {
    const { m, x } = this.target((i) => act !== 'back' || !!i.edit?.name), key = await this.keyOf(m, x), before = this.raw(), label = `${{ name: '改名', back: '恢复原样', del: '删' }[act]}「${m.title}」${x.c} ${x.id}`
    if (act === 'name') { const n = `改名${++this.serial}`; this.b.map.renameFeature(key, n); x.edit = { name: n } }
    if (act === 'back') { this.b.map.restoreParts(key, 'name'); x.edit = null }
    if (act === 'del') { this.b.map.deleteFeatureAt(key); x.edit = { ...x.edit, del: true }; x.held = [] }
    await nextTick(); this.same(before, [], label)
    return label
  }
  async hold(): Promise<string> {
    const { m, x } = this.target((i) => !i.held.length && (i.id === id('pb') || this.int(3) === 0)), n = `笔记${++this.serial}`
    setActivePinia(this.pinia)
    const note = await this.b.map.createNote({ name: n }); this.b.map.attachScope({ kind: 'embedded', scene: m.id, field: x.c, id: x.id } as never, note, 'whole')
    x.held = [`${n}#0`]; this.L.notes.push(`${n}#0`)
    return `挂笔记「${m.title}」${x.c} ${x.id}`
  }
  own(): string {
    const m = this.need(this.L.maps), n = ++this.serial, kind = this.int(3)
    if (kind === 0) {
      const lid = id(`lv${n}x`); this.b.touch((r) => { r.scenes.find((s: Row) => s._id === m.id).levels.push({ _id: lid, name: '二层', sort: 50 + n }) })
      m.levels.push({ id: lid, name: '二层', by: 'user', from: null, tag: '', orig: [] })
      return `「${m.title}」加自己的层（也叫二层）`
    }
    // 自己的东西：编号故意和原件里的一样：别的集合的，或同集合里、这张图的原件没有的（原件里有的那种，按编号分不出是谁的，真实编号是随机的不会撞）
    const c: Col = kind === 1 ? 'walls' : 'notes', trick = c === 'walls' ? this.pick([id('pb'), id('wb')]) : this.pick([id('wb'), id('pb')]), known = [...(m.root?.orig ?? []), ...m.levels.flatMap((l) => l.orig)].includes(`${c}|${trick}`), oid = known || m.items.some((x) => x.c === c && x.id === trick) ? id(`my${n}x`) : trick, at = [this.pick(m.levels).id]
    const doc: Row = c === 'walls' ? { _id: oid, c: [900, n, 901, n], levels: at } : { _id: oid, x: 900, y: n, text: `我的图钉${n}`, levels: at }
    this.b.touch((r) => { const s = r.scenes.find((x: Row) => x._id === m.id); s[c] = [...(s[c] ?? []), doc] })
    m.items.push({ c, id: oid, at, body: body(c, doc), name: doc.text ?? '', edit: null, src: false, held: [] })
    return `「${m.title}」加自己的${c} ${oid}`
  }
  /** 自己新建一张图，上面的墙编号正好是原件里那段拆走的墙。 */
  async mineMap(): Promise<string> {
    const n = ++this.serial, title = `我的图${n}`, wall = this.pick([id('wb'), id('same'), id('pb')])
    setActivePinia(this.pinia)
    const sid = await this.b.map.create({ name: title, parent: null, size: { width: 1000, height: 1000 } }), lid = id(`lm${n}x`)
    this.b.touch((r) => { const s = r.scenes.find((x: Row) => x._id === sid); s.levels = [{ _id: lid, name: '我的层', sort: 1 }]; s.walls = [{ _id: wall, c: [800, n, 801, n], levels: [lid] }] })
    this.L.maps.push({ id: sid, title, root: null, levels: [{ id: lid, name: '我的层', by: 'user', from: null, tag: '', orig: [] }], items: [{ c: 'walls', id: wall, at: [lid], body: JSON.stringify([800, n, 801, n]), name: '', edit: null, src: false, held: [] }] })
    return `建自己的图「${title}」，墙 ${wall}`
  }
  /** 打成地图包：all = 整个战役搬进空库；否则挑几张在本战役里再放一份。 */
  async pack(all: boolean): Promise<string> {
    const maps = all ? [...this.L.maps] : this.L.maps.filter(() => this.int(2)).slice(0, 3)
    if (!maps.length || (!all && this.L.maps.length > 6)) throw new Stop()
    maps.sort(() => this.rand() - 0.5)
    setActivePinia(this.pinia)
    const before = this.raw(), bytes = await this.b.map.exportCampaign(maps.map((m) => ({ id: m.id, base: true, notes: true, state: false })))
    if (all) { await this.open(); this.L.maps = []; this.L.notes = []; this.L.seq = 0 }
    const copied = new Map<string, string>()
    setActivePinia(this.pinia)
    const pkg = await this.b.map.readMapPackage(new File([bytes as Uint8Array<ArrayBuffer>], 'x.trpgsave')), refs = await this.b.map.placeMapPackage(pkg!, maps.map((m) => m.id)) as Row[]
    // 整图换新的固定编号，一起带的拆出楼层跟着换；没一起带的留旧号
    const inst = new Map(maps.flatMap((m) => (m.root ? [[m.root.inst, ++this.L.inst] as const] : [])))
    for (const m of maps) {
      const c = structuredClone(m); for (const x of c.items) x.held = x.held.map((h) => { const k = copied.get(h) ?? `${h.split('#')[0]}#${++this.serial}`; copied.set(h, k); return k })
      if (c.root) c.root.seq = ++this.L.seq
      c.id = refs.find((r) => r.from === m.id)!.map; c.title = this.sceneOf(c.id).name
      if (c.root) c.root.inst = inst.get(c.root.inst)!
      // 整图没一起带：没有来历，不许冒领原战役里的那一层
      for (const l of c.levels) if (l.from) l.from = inst.has(l.from.inst) ? { ...l.from, inst: inst.get(l.from.inst)! } : null
      this.L.maps.push(c)
      await this.b.map.ensureSources(c.id)
    }
    // 导进来的来源要点一次「重新读取」；碰上后台那次只读的还没结束会接到它的错，再点一次
    for (const [k] of [...this.b.map.sourceErrors]) await this.b.map.rebuildSource(k).catch((e: Error) => { if (!/不在缓存里/.test(e.message)) throw e; return this.b.map.rebuildSource(k) })
    this.L.notes.push(...copied.values())
    const label = `${all ? '整个导出、导进空库' : '复制'}：${maps.map((m) => m.title).join('、')}`
    if (!all) this.same(before, [], label)
    return label
  }
  async step(): Promise<string> {
    const ops: Array<[number, () => Promise<string> | string]> = [
      [this.L.maps.length < 6 ? 1 : 0, () => this.bring(this.pick(['two', 'plain', 'keep', 'twin', 'shed'] as const), { shift: this.int(5) })],
      [3, () => this.split()], [2, () => this.carryOver(false)], [4, () => this.carryOver(true)], [4, () => this.overwrite()],
      [2, () => this.edit('name')], [1, () => this.edit('back')], [1, () => this.edit('del')], [2.5, () => this.hold()], [2, () => this.own()],
      [1, () => this.pack(false)], [this.L.maps.length < 7 ? 1 : 0, () => this.mineMap()], [0.5, () => this.pack(true)],
    ]
    for (let tries = 0; tries < 30; tries++) {
      let at = this.rand() * ops.reduce((n, [w]) => n + w, 0)
      const op = ops.find(([w]) => (at -= w) < 0)![1]
      try { return await op() } catch (e) { if (!(e instanceof Stop)) throw e }
    }
    return '没有可做的'
  }
}

async function sequence(seed: number, only?: number): Promise<{ steps: number; ops: string[] }> {
  const r = new Run(rng(seed)); await r.open()
  const n = 8 + r.int(5)
  try {
    r.log.push(await r.bring(r.pick(['two', 'two', 'keep', 'plain', 'shed'] as const), { shift: 0 })); await r.check(r.log[0]!)
    for (let i = 0; i < Math.min(n, only ?? n); i++) { r.log.push('（没做完的一步）'); r.log[r.log.length - 1] = await r.step(); await r.check(r.log.at(-1)!) }
  } catch (e) { throw new Error(`种子 ${seed}，第 ${r.log.length} 步出错\n${r.log.map((x, i) => `  ${i + 1}. ${x}`).join('\n')}\n${e instanceof Error ? (process.env.账本统计 ? e.stack : e.message) : String(e)}`, { cause: e }) }
  return { steps: r.log.length, ops: r.log }
}

const COUNT = Number(process.env.账本串数 ?? 60), SEED = Number(process.env.账本种子 ?? 20261227), CHUNK = 20
describe('随机连续操作对账本', () => {
  it.each(Array.from({ length: Math.ceil(COUNT / CHUNK) }, (_, i) => i))('第 %i 批', async (i) => {
    const bad: string[] = [], said = new Map<string, number>()
    for (let k = i * CHUNK; k < Math.min(COUNT, (i + 1) * CHUNK); k++) try { for (const o of (await sequence(SEED + k * 7919)).ops) { const w = o.replace(/「[^」]*」|\{[^}]*\}/g, '').replace(/^([^：]*?) .*?(：|$)/, '$1$2').replace(/notes|drawings|walls/g, '').replace(/^(复制|整个导出、导进空库).*/, '$1'); said.set(w, (said.get(w) ?? 0) + 1) } } catch (e) { bad.push((e as Error).message) }
    if (process.env.账本统计) appendFileSync(process.env.账本统计, `${JSON.stringify([...said])}\n`)
    expect(bad.length, bad.sort((x, y) => x.split('\n').length - y.split('\n').length).slice(0, 4).join('\n\n')).toBe(0)
  }, 240_000)
})
