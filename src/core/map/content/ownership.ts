// 来源归属只在这里判断（单元 3A §5.9）：这件东西是谁、归谁、改到哪条记录、搬层时来源怎么跟着走、覆盖换掉什么、复制时怎么换号。纯函数。
//   uses[].origin：root = 整张建出来的（只有它能被覆盖）；fragment = 拆出、搬出的部分；attachment = 额外挂上来的，不认领场景对象；
//   没写 = 早先的存档，身份未知：看、改照常，不给覆盖。
//   uses[].instance（root）= 这张整图的固定编号；uses[].from（fragment）= 从哪张整图的哪一层拆出来。
//   别的文件不许读这三样来做判断，也不许自己拿编号去比。
import { MAP_FLAG } from '../data'
import { docId } from '../ids'
import { layerPrefix } from '../layer-scene'
import { readFvtt } from '../sources/readers/json'
import { editKey, parseEditKey, useKeyOf, type SourceDoc } from '../sources/records'
import type { SourceUse } from '../sources/types'
import { sourceLayerId } from './views'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])
const docsOf = (sources: unknown): SourceDoc[] => rows(sources).filter((s) => typeof s.id === 'string' && Array.isArray(s.uses)) as unknown as SourceDoc[]

export const isVttReader = (reader: unknown): boolean => reader === 'fvtt' || reader === 'uvtt'

// ───────── 一、身份：只有两种写法，都是完整的 ─────────
/** 战役里的一件；楼层也算一种（collection = 'levels'）。 */
export interface SceneItem { scene: string; collection: string; id: string }
/** 原件里的一件：哪条来源记录、哪个原场景、哪个集合、几号。 */
export interface OriginalItem { record: string; part: string; collection: string; id: string }

/** 原件里的一件 → 来源记录里 edits / notes / lost 用的键。 */
export const originalKey = (x: Pick<OriginalItem, 'part' | 'collection' | 'id'>): string => editKey(`${x.part}/${x.collection}`, x.id)
/** 键 → 原件里的一件；不是这个原场景的（整串 part/ 对不上）= null。 */
export function originalItemOf(record: string, part: string, key: string): OriginalItem | null {
  const e = parseEditKey(key), head = `${part}/`
  if (!e || !e.item.startsWith(head)) return null
  const collection = e.item.slice(head.length)
  return collection && !collection.includes('/') ? { record, part, collection, id: e.id } : null
}
const partOf = (u: SourceUse): string => u.part ?? u.scene ?? ''

/** 场景里装物件的集合（官方内嵌集合；templates 是早先版本的）。 */
export const SCENE_COLLECTIONS = ['walls', 'lights', 'sounds', 'tiles', 'tokens', 'drawings', 'regions', 'notes', 'templates'] as const
const KIND_LABEL: Record<string, string> = { walls: '墙', lights: '灯', sounds: '声音', tiles: '瓦片', notes: '图钉', regions: '区域', tokens: '棋子', drawings: '绘图', templates: '模板' }
const labelOf = (collection: string, x: Row): string => `${KIND_LABEL[collection] ?? collection}「${[x.text, x.name, x._id].find((v) => typeof v === 'string' && v.trim()) as string}」`
const listed = (names: readonly string[]): string => `${names.slice(0, 6).join('、')}${names.length > 6 ? ` 等 ${names.length} 件` : ''}`
export const levelsOfObject = (x: Row): string[] => (Array.isArray(x.levels) ? x.levels.filter((l): l is string => typeof l === 'string') : typeof x.level === 'string' ? [x.level] : [])

// ───────── 二、原件清单 ─────────
/** 官方给没有楼层表的场景建的那一层。 */
export const DEFAULT_LEVEL = 'defaultLevel0000'
export type OriginalIndex =
  | { state: 'known'; levels: ReadonlySet<string>; objects: ReadonlyMap<string, ReadonlySet<string>> }
  | { state: 'unreadable'; why: string }
  | { state: 'unknown' }
/** 场景文件的原件清单：键 = originalsKey。UVTT 不用读文件，由记录和对象上的标记直接得出。 */
export type Originals = ReadonlyMap<string, OriginalIndex>
export const entryHash = (d: SourceDoc): string | undefined => d.files.find((f) => f.path === d.entry)?.hash
export const originalsKey = (d: SourceDoc, u: SourceUse): string => `${entryHash(d) ?? d.id}|${partOf(u)}`

/** 一份场景（原件或这次的草稿）里有什么：只数官方内嵌集合自己这一级的编号，不递归。 */
function idsIn(scene: Row): { levels: Array<{ id: string; name: string; bottom: number | null }>; objects: Map<string, Set<string>>; missing: string[] } {
  const levels = rows(scene.levels), missing: string[] = [], objects = new Map<string, Set<string>>()
  for (const c of SCENE_COLLECTIONS) {
    const list = rows(scene[c])
    if (list.some((x) => typeof x._id !== 'string')) missing.push(c)
    objects.set(c, new Set(list.flatMap((x) => (typeof x._id === 'string' ? [x._id] : []))))
  }
  const bottom = (l: Row): number | null => { const v = isRow(l.elevation) ? l.elevation.bottom : undefined; return v !== null && v !== undefined && Number.isFinite(Number(v)) ? Number(v) : null }
  return { levels: levels.length ? levels.map((l) => ({ id: String(l._id), name: String(l.name ?? ''), bottom: bottom(l) })) : [{ id: DEFAULT_LEVEL, name: '', bottom: null }], objects, missing }
}
/** 读当初那份场景原件（走导入用的同一个读取器），取 part 那个场景。 */
export function readOriginal(text: string, part: string): OriginalIndex {
  let scenes: Row[]
  try { scenes = (readFvtt(JSON.parse(text)).objects.get('scenes') ?? []).map((o) => o.value).filter(isRow) } catch (e) { return { state: 'unreadable', why: `当初导入的原件读不懂（${e instanceof Error ? e.message : String(e)}）` } }
  const scene = scenes.find((s) => s._id === part)
  if (!scene) return { state: 'unreadable', why: '当初导入的原件里找不到这个场景' }
  const got = idsIn(scene)
  if (got.missing.length) return { state: 'unreadable', why: `当初导入的原件里有些${got.missing.map((c) => KIND_LABEL[c] ?? c).join('、')}没有编号` }
  return { state: 'known', levels: new Set(got.levels.map((l) => l.id)), objects: got.objects }
}
/** 这几张图上要读哪几份场景原件（只有整图和拆出记录要读）。 */
export function originalsNeeded(sources: unknown, scenes: readonly string[]): Array<{ key: string; doc: SourceDoc; part: string }> {
  const out = new Map<string, { key: string; doc: SourceDoc; part: string }>()
  for (const d of docsOf(sources)) if (d.reader === 'fvtt') for (const u of d.uses) if (u.as === 'data' && u.scene && scenes.includes(u.scene) && (u.origin === 'root' || u.origin === 'fragment')) out.set(originalsKey(d, u), { key: originalsKey(d, u), doc: d, part: partOf(u) })
  return [...out.values()]
}

// ───────── 三、归属 ─────────
export interface Claim { record: string; use: SourceUse }
export type Owner =
  | { by: 'root'; claim: Claim } | { by: 'fragment'; claim: Claim } | { by: 'user' }
  /** 早先的存档，来源没写身份：能对上唯一一处就照旧能改（scene-object.ts），不能覆盖。 */
  | { by: 'legacy' }
  | { by: 'unclear'; why: string }
export interface Ownership {
  /** 这张图是整张建出来的：全部整图记录（一栋楼几份 UVTT 都在内）和原件清单。 */
  root: { instance: string; claims: Claim[]; index: OriginalIndex } | null
  levelOwner(level: string): Owner
  objectOwner(collection: string, id: string): Owner
}
const flagged = (x: Row): boolean => { const f = isRow(x.flags) ? x.flags[MAP_FLAG] : undefined; return isRow(f) && !!f.kept }
const UNREAD: OriginalIndex = { state: 'unreadable', why: '当初导入的原件还没读出来' }
interface At { d: SourceDoc; use: SourceUse }

export function ownershipOf(map: Row, scene: string, originals: Originals): Ownership {
  const doc = rows(map.scenes).find((s) => s._id === scene) ?? {}
  const claims = docsOf(map.sources).filter((d) => isVttReader(d.reader)).flatMap((d) => d.uses.flatMap((use): At[] => (use.scene === scene && (use.as === 'data' || use.as === 'base') ? [{ d, use }] : [])))
  const roots = claims.filter((c) => c.use.origin === 'root'), fragments = claims.filter((c) => c.use.origin === 'fragment'), legacy = claims.filter((c) => !c.use.origin)
  const claimOf = (c: At): Claim => ({ record: c.d.id, use: c.use })
  // UVTT 的对象没有原编号：带着原件位置标记的墙和灯就是；一件都没有 = 原件没有墙灯
  const marked = (): Map<string, Set<string>> => new Map(['walls', 'lights'].map((c) => [c, new Set(rows(doc[c]).filter(flagged).map((x) => String(x._id)))]))
  const indexOf = (c: At, all: readonly At[]): OriginalIndex => (c.d.reader === 'uvtt'
    ? { state: 'known', levels: new Set(all.flatMap((x) => (x.use.as === 'base' && x.use.level ? [x.use.level] : []))), objects: marked() }
    : originals.get(originalsKey(c.d, c.use)) ?? UNREAD)
  const main = roots.find((c) => c.use.as === 'data') ?? roots[0]
  const index: OriginalIndex = !main ? { state: 'unknown' } : new Set(roots.map((c) => c.use.instance ?? '')).size > 1 ? { state: 'unreadable', why: '这张图上有两份整图记录' } : indexOf(main, roots)
  const root = main ? { instance: main.use.instance ?? '', claims: roots.map(claimOf), index } : null
  const unclear = (i: OriginalIndex): Owner => ({ by: 'unclear', why: i.state === 'unreadable' ? i.why : '分不清' })

  const fragmentAt = (level: string): At | undefined => fragments.find((c) => c.use.level === level && c.use.as === 'data') ?? fragments.find((c) => c.use.level === level)
  const levelOwner = (level: string): Owner => {
    const f = fragmentAt(level)
    if (f) return { by: 'fragment', claim: claimOf(f) }
    if (main) return index.state !== 'known' ? unclear(index) : index.levels.has(level) ? { by: 'root', claim: claimOf(main) } : { by: 'user' }
    return { by: legacy.length ? 'legacy' : 'user' }
  }
  const objects = new Map(SCENE_COLLECTIONS.map((c) => [c as string, new Map(rows(doc[c]).map((x) => [String(x._id), x]))]))
  const has = (i: OriginalIndex, collection: string, id: string): boolean => i.state === 'known' && !!i.objects.get(collection)?.has(id)
  const objectOwner = (collection: string, id: string): Owner => {
    const x = objects.get(collection)?.get(id), on = x ? levelsOfObject(x).map(fragmentAt) : [], hit = on.filter((f) => !!f)
    // 只在拆出来的层上
    if (hit.length && on.every((f) => f && f.d.id === hit[0]!.d.id)) {
      const i = indexOf(hit[0]!, hit)
      return i.state !== 'known' ? unclear(i) : has(i, collection, id) ? { by: 'fragment', claim: claimOf(hit[0]!) } : { by: 'user' }
    }
    // 一半在拆出来的层上、一半在别的层上
    if (hit.length) return [...hit.map((f) => indexOf(f, [f])), ...(main ? [index] : [])].some((i) => i.state !== 'known' || has(i, collection, id)) ? { by: 'unclear', why: '它跨着原图和搬进来的楼层，分不清归哪份来源' } : { by: 'user' }
    if (main) return index.state !== 'known' ? unclear(index) : has(index, collection, id) ? { by: 'root', claim: claimOf(main) } : { by: 'user' }
    return { by: legacy.length ? 'legacy' : 'user' }
  }
  return { root, levelOwner, objectOwner }
}
/** 改这一件时，写到来源的哪一格（要素键）。 */
export const claimKey = (c: Claim, collection: string, id: string): string => `${sourceLayerId(c.record, useKeyOf(c.use), `${partOf(c.use)}/${collection}`)}/${id}`
/** 这处用途认不认领场景里的东西（额外挂上来的不认领）。 */
export const claimsObjects = (u: { origin?: unknown }): boolean => u.origin !== 'attachment'

// ───────── 写身份：导入、挪动、另放 ─────────
/** 导入时：为这次新建的图放的 = 整图；放到已有的图上 = 挂上去的。 */
export const importedAs = (instance: string | undefined): Pick<SourceUse, 'origin' | 'instance'> => (instance ? { origin: 'root', instance } : { origin: 'attachment' })
/** 来源从一处（was）挪 / 另放到一处（now）：同一张图里挪层身份不变；到了别的图、或另放出来的一份，一律是挂上去的，覆盖资格不跟着走。 */
export function relocated(reader: string, was: SourceUse | undefined, now: SourceUse, copy: boolean): SourceUse {
  const { origin: _o, instance: _i, from: _f, ...rest } = now
  if (!was || !isVttReader(reader)) return rest
  if (copy || now.scene !== was.scene) return { ...rest, origin: 'attachment' }
  return { ...rest, ...(was.origin ? { origin: was.origin } : {}), ...(was.instance ? { instance: was.instance } : {}), ...(was.from ? { from: was.from } : {}) }
}

// ───────── 四、搬层：来源怎么跟着走 ─────────
const PER_OBJECT = ['edits', 'notes', 'lost'] as const
type Picks = (x: OriginalItem) => boolean
/** 一条记录里按对象记的几样，拆成「点到的」和「没点到的」；别的原场景的键、整个子层的键一个都不碰（算没点到）。 */
function divide(d: SourceDoc, part: string, pick: Picks): { taken: Row; rest: Row } {
  const taken: Row = {}, rest: Row = {}
  for (const k of PER_OBJECT) {
    const all = Object.entries((d[k] ?? {}) as Row), hit = (key: string): boolean => { const x = originalItemOf(d.id, part, key); return !!x && pick(x) }
    const a = all.filter(([key]) => hit(key)), b = all.filter(([key]) => !hit(key))
    if (a.length) taken[k] = Object.fromEntries(a)
    if (b.length) rest[k] = Object.fromEntries(b)
  }
  return { taken, rest }
}
const stripped = (d: SourceDoc): Row => { const { edits: _e, notes: _n, lost: _l, ...r } = d as SourceDoc & Row; return r }
const without = (d: SourceDoc, part: string, pick: Picks): SourceDoc => ({ ...stripped(d), ...divide(d, part, pick).rest }) as unknown as SourceDoc

export interface Leaving {
  /** 这一层是哪张整图的哪一层；认不出（用户自己的层、早先存档、原件读不到）= 没有。 */
  from?: { instance: string; level: string }
  /** 搬回拆出它的那张整图。 */
  home: boolean
  /** 搬走的东西归这张图自己的整图记录：要从它另分一条拆出记录给目标图。搬进来的外来楼层不算，它自己那条记录会跟着走。 */
  branches: boolean
  warn?: string
}
export function leavingOf(map: Row, scene: string, level: string, to: string, originals: Originals): Leaving {
  const own = ownershipOf(map, scene, originals), owner = own.levelOwner(level), doc = rows(map.scenes).find((s) => s._id === scene)
  if (owner.by === 'user') return { home: false, branches: SCENE_COLLECTIONS.some((c) => rows(doc?.[c]).some((x) => levelsOfObject(x).includes(level) && own.objectOwner(c, String(x._id)).by === 'root')) }
  if (owner.by === 'legacy') return { home: false, branches: true }
  if (owner.by === 'unclear') return { home: false, branches: true, warn: `${owner.why}：这一层以后不能并回原图，只能当别的图的楼层` }
  const from = owner.by === 'fragment' ? owner.claim.use.from : { instance: owner.claim.use.instance ?? '', level }
  const branches = owner.by === 'root'
  if (!from?.instance) return { home: false, branches }
  const taken = rows(rows(map.scenes).find((s) => s._id === to)?.levels).some((l) => l._id === from.level)
  const there = taken ? null : ownershipOf(map, to, originals).root
  // 原图后来换过新文件：搬回去的东西在新文件里都得有，不然它的改动没处记。有一件没有就当外来楼层放，一件不丢
  const fits = there?.instance === from.instance && there.index.state === 'known' && (owner.claim.use.origin !== 'fragment' || there.claims.some((c) => docsOf(map.sources).find((d) => d.id === c.record)?.reader === 'uvtt') || SCENE_COLLECTIONS.every((c) => rows(doc?.[c]).every((x) => !levelsOfObject(x).includes(level) || own.objectOwner(c, String(x._id)).by !== 'fragment' || (there.index.state === 'known' && !!there.index.objects.get(c)?.has(String(x._id))))))
  return { from: { ...from }, home: !!fits, branches }
}
/**
 * 整张并走前：这张图自己的楼层已经搬走、只剩搬进来的一层，可它自己还有「每层都有」的来源物件。这些东西没有自己的楼层可跟，
 * 放到别家的层上就认不出是谁的、改动也没处记：交回是哪几件，由调用处拦下。
 */
export function stranded(map: Row, scene: string, level: string, originals: Originals): string {
  const own = ownershipOf(map, scene, originals), doc = rows(map.scenes).find((s) => s._id === scene)
  if (own.levelOwner(level).by !== 'fragment') return ''
  return listed(SCENE_COLLECTIONS.flatMap((c) => rows(doc?.[c]).filter((x) => !levelsOfObject(x).length && own.objectOwner(c, String(x._id)).by !== 'user').map((x) => labelOf(c, x))))
}

/**
 * 搬完以后还认得对不对：用户自己的、早先存档的、分不清的东西，到了目标图上会被当成目标原件里的那件（同集合同编号，那件多半是拆走了，图上现在看不见），
 * 以后一覆盖就没了。after = 搬完的临时结果。交回为什么不能搬；没问题 = ''。来源记录认得的外来楼层不受影响。
 */
export function misclaimed(before: Row, after: Row, m: Pick<Moving, 'from' | 'to' | 'arrived'>, originals: Originals, name: string): string {
  const was = ownershipOf(before, m.from, originals), now = ownershipOf(after, m.to, originals), doc = rows(after.scenes).find((s) => s._id === m.to), taken: string[] = [], unsure: string[] = []
  for (const [c, ids] of m.arrived) for (const x of rows(doc?.[c])) {
    const id = String(x._id)
    if (!ids.has(id)) continue
    const from = was.objectOwner(c, id).by, to = now.objectOwner(c, id).by
    if (from === 'fragment' || from === 'root') continue
    if (to === 'root') taken.push(`${labelOf(c, x)}（编号 ${id}）`)
    else if (to === 'unclear' && now.root && now.root.index.state !== 'known') unsure.push(labelOf(c, x))
  }
  if (taken.length) return `「${name}」的原件里已经有同编号的东西，搬进去会被当成原件的，以后一覆盖就没了，没有搬：${listed(taken)}`
  if (unsure.length) return `「${name}」当初导入的原件现在读不到，没法确认搬进去的东西会不会被当成原件的，没有搬：${listed(unsure)}`
  return ''
}

/** 同一件东西拆开后，这张整图上的和拆出去那一层上的，改动一样不一样（并回时能不能合回一件）。 */
export function sameEdits(map: Row, home: string, away: { scene: string; level: string }, leaving: Leaving, collection: string, id: string): boolean {
  const instance = leaving.from?.instance
  const said = (hit: (u: SourceUse) => boolean): string => {
    for (const d of docsOf(map.sources)) for (const u of d.uses) if (u.as === 'data' && hit(u)) return JSON.stringify(divide(d, partOf(u), (x) => x.collection === collection && x.id === id).taken)
    return '{}'
  }
  return said((u) => u.scene === home && u.origin === 'root' && u.instance === instance) === said((u) => u.scene === away.scene && u.level === away.level && u.origin === 'fragment' && u.from?.instance === instance)
}

export interface Moving {
  from: string; level: string; to: string
  /** 这一层在目标图里的编号。 */
  now: string
  /** 整张图并走（原图随后删掉）。 */
  whole: boolean
  leaving: Leaving
  /** 到了目标图的（连拆成两份的）、整个搬走的：集合 → 编号。 */
  arrived: ReadonlyMap<string, ReadonlySet<string>>
  went: ReadonlyMap<string, ReadonlySet<string>>
}
/**
 * 来源跟着层走。
 *   · 挂在这一层的用途换到目标图那一层；整张图的场景文件记录留在原图，另给目标图一条只记搬走那几件的拆出记录（原件按哈希共用）。
 *   · 搬回拆出它的整图：拆出记录把改动整件交还（没有改动 = 原记录里的也删掉），记录去掉。
 * pairs = 子层编号的旧前缀 → 新前缀；keys = 换了记录的那几件，旧的要素键 → 新的。
 */
export function moveSources(list: readonly unknown[], m: Moving): { sources: unknown[]; pairs: Array<[string, string]>; keys: Array<[string, string]>; count: number; kept: number } {
  const pairs: Array<[string, string]> = [], keys: Array<[string, string]> = [], added: SourceDoc[] = [], back: Array<{ doc: SourceDoc; use: SourceUse }> = []
  let count = 0, kept = 0
  const arrived: Picks = (x) => !!m.arrived.get(x.collection)?.has(x.id), went: Picks = (x) => !!m.went.get(x.collection)?.has(x.id)
  const rekey = (d: SourceDoc, u: SourceUse, n: SourceDoc, w: SourceUse): void => {
    for (const [c, ids] of m.went) { const item = `${partOf(u)}/${c}`, a = sourceLayerId(d.id, useKeyOf(u), item), b = sourceLayerId(n.id, useKeyOf(w), item); for (const id of ids) keys.push([`${a}/${id}`, `${b}/${id}`]) }
  }
  /** 给目标图另记一条，只装搬走的那几件。 */
  const branch = (d: SourceDoc, u: SourceUse): void => {
    const { level: _l, instance: _i, from: _f, ...rest } = u
    const use: SourceUse = { ...structuredClone(rest), scene: m.to, level: m.now, part: partOf(u), origin: 'fragment', ...(m.leaving.from ? { from: { ...m.leaving.from } } : {}) }
    const doc = { ...structuredClone(stripped(d)), ...structuredClone(divide(d, partOf(u), arrived).taken), id: docId(), uses: [use] } as unknown as SourceDoc
    added.push(doc); rekey(d, u, doc, use)
  }
  let out: unknown[] = list.flatMap((x): unknown[] => {
    if (!isRow(x) || !Array.isArray(x.uses)) return [x]
    const s = x as unknown as SourceDoc, isVtt = isVttReader(s.reader)
    /** UVTT 一层一份文件：底图挂在这一层的，整条跟着层走。 */
    const floor = s.reader === 'uvtt' && s.uses.some((u) => u.as === 'base' && u.scene === m.from && u.level === m.level)
    let next: SourceDoc = s
    /** 从这条里拿走搬走的那几件；别的图还用着同一个原场景的改动 = 不能拿。 */
    const drop = (u: SourceUse, pick: Picks): void => { if (!s.uses.some((o) => o !== u && o.as === 'data' && partOf(o) === partOf(u) && o.scene !== m.from)) next = without(next, partOf(u), pick) }
    const uses: SourceUse[] = []
    for (const u of s.uses) {
      if (u.as === 'notes') { uses.push(u); continue }
      const mine = u.scene === m.from, scenic = s.reader === 'fvtt' && u.as === 'data' && u.origin !== 'attachment'
      if (!mine || !(u.level === m.level || (floor && !u.level))) {
        if (mine && !u.level) {
          kept++
          if (scenic && u.origin !== 'fragment' && m.leaving.branches) { branch(s, u); drop(u, went) }
        }
        uses.push(u)
        continue
      }
      count++
      // 整图记录挪在这一层上：整图记录留在原图（不再分层），目标另记
      if (scenic && u.origin === 'root' && !m.whole) { const { level: _l, ...rest } = u; uses.push(rest); branch(s, u); drop(u, went); continue }
      // 整张图并走，剩下的这一层却不是它自己的（自己的层早搬走了）：整图记录跟着这张图一起没，不挂到别家的层上
      if (isVtt && u.origin === 'root' && m.whole && !m.leaving.branches) continue
      if (scenic && u.origin === 'fragment' && m.leaving.home) { back.push({ doc: s, use: u }); drop(u, arrived); continue }
      // 一条记录还装着别的用途：这一层另记一条，别的原封不动
      if (scenic && s.uses.length > 1) { branch(s, u); drop(u, arrived); continue }
      let moved: SourceUse
      if (isVtt && u.origin === 'fragment' && m.leaving.home) {
        const { level: _l, from: _f, ...rest } = u
        moved = { ...rest, scene: m.to, ...(u.as === 'base' ? { level: m.now } : {}), origin: 'root', instance: m.leaving.from!.instance }
      } else if (isVtt && u.origin !== 'attachment') {
        const { instance: _i, from: _f, ...rest } = u
        moved = { ...rest, scene: m.to, level: m.now, origin: 'fragment', ...(m.leaving.from ? { from: { ...m.leaving.from } } : {}) }
      } else moved = { ...u, scene: m.to, level: m.now }
      pairs.push([layerPrefix(s.id, u), layerPrefix(s.id, moved)])
      uses.push(moved)
    }
    return uses.length ? [{ ...next, uses }] : s.uses.length ? [] : [s]
  })
  // 交还改动：拆出记录说了算，只动搬回来的那几件
  for (const { doc, use } of back) out = out.map((x) => {
    const home = x as SourceDoc, at = isRow(x) && home.reader === 'fvtt' ? home.uses?.find((u) => u.as === 'data' && u.scene === m.to && u.origin === 'root' && u.instance === m.leaving.from!.instance) : undefined
    if (!at) return x
    rekey(doc, use, home, at)
    const { rest } = divide(home, partOf(at), arrived), { taken } = divide(doc, partOf(use), arrived), next = stripped(home)
    for (const k of PER_OBJECT) if (rest[k] || taken[k]) next[k] = { ...(rest[k] as Row | undefined), ...(taken[k] as Row | undefined) }
    return next
  })
  return { sources: fold([...out, ...added], m.to), pairs, keys, count, kept }
}
/** 同一张整图拆出来、落在同一张图上的几层，合用一条记录。 */
function fold(list: unknown[], scene: string): unknown[] {
  const at = new Map<string, number>(), out: unknown[] = []
  for (const x of list) {
    const s = x as SourceDoc, first = isRow(x) && s.reader === 'fvtt' && s.uses?.length && s.uses.every((u) => u.scene === scene && u.origin === 'fragment' && u.from) ? s.uses[0]! : null
    const key = first ? JSON.stringify([entryHash(s), first.from!.instance, partOf(first)]) : null, i = key ? at.get(key) : undefined
    if (i === undefined) { if (key) at.set(key, out.length); out.push(x); continue }
    const into = out[i] as SourceDoc, next: Row = { ...stripped(into), uses: [...into.uses, ...s.uses] }
    for (const k of PER_OBJECT) if (into[k] || s[k]) next[k] = { ...into[k], ...s[k] }
    out[i] = next
  }
  return out
}

// ───────── 五、覆盖 ─────────
/**
 * 这次要导入的是哪份原件，只用来找候选图。场景文件认场景编号（加包编号）；UVTT 认一栋楼里每层是哪几份文件（同一层的日夜几版一组），
 * 组和重复次数都算数，不去重。
 */
export type Origin = { kind: 'fvtt'; scene: string; pack?: string } | { kind: 'uvtt'; groups: ReadonlyArray<readonly string[]> }
export const packOf = (d: SourceDoc): string | undefined => {
  const p = (d as { package?: { id?: unknown } }).package
  return typeof p?.id === 'string' && p.id ? p.id : undefined
}
export interface Match {
  /** 战役里导过同一份（或其中几份文件）。 */
  repeat: boolean
  /** 能确定是哪一张；分不清 = null，不猜。 */
  target: string | null
  /** 有关的几张（分不清时写给用户看、算覆盖时先把它们的原件读好）。 */
  near: string[]
  /** 为什么不能覆盖。 */
  why?: string
  /** 只有一部分文件相同：能覆盖，但要用户核对。 */
  partial?: true
}
const sorted = (l: Iterable<string>): string[] => [...l].sort()
const shapeOf = (groups: ReadonlyArray<readonly string[]>): string => JSON.stringify(sorted(groups.map((g) => JSON.stringify(sorted(g)))))
const OLD = '这张图是早先版本导入的，分不清是整张导入的还是后来挂上去的，不能覆盖；可以另存为新'
/** 战役里哪张图是这份原件整张建出来的。拆出来的、挂上来的都不是；scenes = 可以当候选的图；先后只看存档里的次序，不看这一批的。 */
export function candidatesOf(o: Origin, sources: readonly SourceDoc[], scenes: ReadonlySet<string>, nameOf: (scene: string) => string): Match {
  const uses = sources.filter((d) => d.location?.kind !== 'library' && d.reader === o.kind).flatMap((d) => d.uses.flatMap((u) => (u.scene && scenes.has(u.scene) ? [{ d, u, scene: u.scene }] : [])))
  const uniq = (l: ReadonlyArray<{ scene: string }>): string[] => [...new Set(l.map((x) => x.scene).reverse())]
  const names = (l: readonly string[]): string => l.map((s) => `「${nameOf(s)}」`).join('')
  const lost = (near: string[], why: string): Match => ({ repeat: true, target: null, near, why: `${why}；可以跳过或另存为新` })
  if (o.kind === 'fvtt') {
    const same = uses.filter((x) => x.u.part === o.scene && (x.u.as === 'data' || x.u.as === 'base')), roots = same.filter((x) => x.u.origin === 'root')
    const exact = roots.filter((x) => packOf(x.d) === o.pack), pool = exact.length ? exact : o.pack ? roots.filter((x) => !packOf(x.d)) : roots
    if (new Set(pool.map((x) => packOf(x.d))).size > 1) return lost(uniq(pool), `${names(uniq(pool))}来自不同的包，场景编号却一样，分不清要覆盖哪一张`)
    if (pool.length) return { repeat: true, target: uniq(pool)[0]!, near: uniq(pool) }
    const old = same.filter((x) => !x.u.origin && !(o.pack && packOf(x.d) && packOf(x.d) !== o.pack))
    return old.length ? { repeat: true, target: uniq(old)[0]!, near: uniq(old), why: OLD } : { repeat: false, target: null, near: [] }
  }
  // UVTT：只数底图用途（每份文件另有一条数据用途，不能多算一次）
  const bases = uses.filter((x) => x.u.as === 'base'), here = new Set(o.groups.flat()), hashOf = (d: SourceDoc): string => entryHash(d) ?? d.id
  const standing = new Map<string, { scene: string; instances: Set<string>; levels: Map<string, string[]> }>()
  for (const { d, u, scene } of bases) if (u.origin === 'root') {
    const s = standing.get(scene) ?? { scene, instances: new Set<string>(), levels: new Map<string, string[]>() }
    standing.delete(scene); standing.set(scene, s) // 最近导入的排最后
    s.instances.add(u.instance ?? ''); s.levels.set(u.level ?? '', [...(s.levels.get(u.level ?? '') ?? []), hashOf(d)])
  }
  // 拆走的那几层：来历只指着一处的，算这栋楼原来有过的证据；拆出来的那张自己不是候选
  for (const s of standing.values()) {
    const away = new Map<string, { scenes: Set<string>; files: string[] }>()
    for (const { d, u, scene } of bases) if (u.origin === 'fragment' && u.from && s.instances.has(u.from.instance) && !s.levels.has(u.from.level)) {
      const a = away.get(u.from.level) ?? { scenes: new Set<string>(), files: [] }
      a.scenes.add(scene); a.files.push(hashOf(d)); away.set(u.from.level, a)
    }
    for (const [level, a] of away) if (a.scenes.size === 1) s.levels.set(level, a.files)
  }
  const all = [...standing.values()].reverse().map((s) => ({ ...s, groups: [...s.levels.values()] })), want = shapeOf(o.groups)
  const full = all.filter((s) => shapeOf(s.groups) === want), some = all.filter((s) => s.groups.flat().some((h) => here.has(h)))
  const near = some.map((s) => s.scene), old = uniq(bases.filter((x) => !x.u.origin && here.has(hashOf(x.d))))
  if (full.length) return { repeat: true, target: full[0]!.scene, near }
  if (!some.length) return old.length ? { repeat: true, target: old[0]!, near: old, why: OLD } : { repeat: false, target: null, near: [] }
  if (old.length) return lost([...near, ...old], `${names([...near, ...old])}都用着其中的文件，有的是早先版本导入的，分不清要覆盖哪一张`)
  if (new Set(some.map((s) => shapeOf(s.groups))).size > 1) return lost(near, `${names(near)}都只有一部分文件和这次的相同，分不清要覆盖哪一张`)
  const it = some[0]!, mates = (g: readonly string[], list: ReadonlyArray<readonly string[]>): Array<readonly string[]> => list.filter((x) => x.some((h) => g.includes(h)))
  if (it.groups.some((g) => mates(g, o.groups).length > 1) || o.groups.some((g) => mates(g, it.groups).length > 1)) return lost(near, `和${names([it.scene])}只有一部分文件相同，楼层和版本的分法对不上`)
  const left = it.groups.filter((g) => !mates(g, o.groups).length).length, fresh = o.groups.filter((g) => !mates(g, it.groups).length).length
  if (left > fresh || it.groups.some((g) => { const m = mates(g, o.groups)[0]; return !!m && m.length < g.length })) return { repeat: true, target: it.scene, near, why: `这次只给了${names([it.scene])}原来的一部分文件，缺的不能当成要删掉，不能覆盖；可以跳过或另存为新` }
  return { repeat: true, target: it.scene, near, partial: true }
}

/** 新文件里有什么。objects = null：对象编号是这次新生成的，不会和图上的撞（UVTT）。 */
export interface Incoming { levels: ReadonlyArray<{ id: string; name: string; bottom: number | null; /** 这一层是哪几份文件（UVTT；层号每次新生成，靠它认）。 */ files?: readonly string[] }>; objects: ReadonlyMap<string, ReadonlySet<string>> | null; /** 预览里又给这张图添的楼层有几层。 */ more: number }
export function incomingOf(scene: Row, kind: Origin['kind'], more: number): Incoming {
  const got = idsIn(scene)
  return { levels: got.levels, objects: kind === 'uvtt' ? null : got.objects, more }
}
/** 写之前核对：新建出来的图和计划里的清单对不对得上。对不上交回原因。 */
export function mismatch(scene: Row, incoming: Incoming): string | null {
  const got = idsIn(scene), ids = new Set(got.levels.map((l) => l.id))
  if (got.levels.length !== incoming.levels.length + incoming.more || incoming.levels.some((l) => !ids.has(l.id))) return '楼层'
  if (incoming.objects) for (const [c, now] of got.objects) if ([...now].some((id) => !incoming.objects!.get(c)?.has(id))) return KIND_LABEL[c] ?? c
  return null
}

export interface OverwritePlan {
  target: string
  instance: string
  /** 不能覆盖的原因；有它就不执行。 */
  blocked?: string
  /** 要提醒的话（会去掉哪层、东西挪到哪）。 */
  notes: string[]
  /** 换掉的整图记录（记录编号）。 */
  records: string[]
  replaced: { levels: string[]; objects: SceneItem[] }
  kept: { levels: string[]; objects: SceneItem[] }
  /** 图上原来的层号 → 覆盖后的层号（对上的、去掉后挪去的、撞号改掉的）；没列的不变。 */
  levels: ReadonlyMap<string, string>
  /** 只有新旧对上的那几层：拆出去的记录按它改「原来是哪一层」。 */
  paired: ReadonlyMap<string, string>
  /** 原件里有、新文件没有的楼层。 */
  dropped: Array<{ id: string; name: string }>
  /** 留下的和新文件撞号的。 */
  clash: SceneItem[]
  /** 真没了的（换掉的里面，新文件没有同集合同编号的）：笔记和关联只断这些。 */
  gone: SceneItem[]
  incoming: Incoming
  /** 这张图当时的样子和算出来的结果：预览和确认对不上就停下。 */
  seen: string
}
/** 这张图现在的样子（本身、挂着的来源和改动、图层、队伍）。会断开的笔记和关联由整批的损失清单管（vtt-plan.ts），不相干的不算变。 */
function stateOf(map: Row, target: string, instance: string): unknown {
  const here = (k: string): Row[] => rows(map[k]).filter((x) => x.scene === target)
  return [rows(map.scenes).filter((s) => s._id === target), docsOf(map.sources).filter((d) => d.uses.some((u) => u.scene === target || (!!instance && u.from?.instance === instance))), here('layers'), here('positions')]
}

export function planOverwrite(map: Row, target: string, originals: Originals, incoming: Incoming): OverwritePlan {
  const scene = rows(map.scenes).find((s) => s._id === target), own = ownershipOf(map, target, originals), before = rows(scene?.levels)
  const out: OverwritePlan = { target, instance: own.root?.instance ?? '', notes: [], records: [...new Set((own.root?.claims ?? []).map((c) => c.record))], replaced: { levels: [], objects: [] }, kept: { levels: [], objects: [] }, levels: new Map(), paired: new Map(), dropped: [], clash: [], gone: [], incoming, seen: '' }
  const done = (blocked?: string): OverwritePlan => ({ ...out, ...(blocked ? { blocked } : {}), seen: JSON.stringify([stateOf(map, target, out.instance), incoming.levels.map((l) => [l.name, l.files ?? null]), incoming.more, incoming.objects && [...incoming.objects].map(([c, ids]) => [c, [...ids]]), blocked ?? '']) })
  if (!scene) return done('要覆盖的地图不在了')
  if (!own.root) return done(OLD)
  if (own.root.index.state !== 'known') return done(`${own.root.index.state === 'unreadable' ? own.root.index.why : '原件读不到'}，分不清哪些东西是后来加的，不能覆盖；可以另存为新`)
  // 对象：归整图的换掉，别的留下
  const doubt: string[] = []
  for (const c of SCENE_COLLECTIONS) for (const x of rows(scene[c])) {
    const item: SceneItem = { scene: target, collection: c, id: String(x._id) }, by = own.objectOwner(c, item.id).by, again = !!incoming.objects?.get(c)?.has(item.id)
    if (by === 'unclear' || by === 'legacy') doubt.push(labelOf(c, x))
    if (by === 'root') { out.replaced.objects.push(item); if (!again) out.gone.push(item) } else { out.kept.objects.push(item); if (again) out.clash.push(item) }
  }
  // 楼层：新旧只在整图自己的楼层里配，UVTT 先按是不是同一份文件，再按编号，再按层名；用户自己的层同名也不碰
  const mine = new Set(before.map((l) => String(l._id)).filter((id) => own.levelOwner(id).by === 'root'))
  out.replaced.levels = [...mine]; out.kept.levels = before.map((l) => String(l._id)).filter((id) => !mine.has(id))
  const levels = new Map<string, string>(), paired = new Map<string, string>()
  const free = (l: Row): boolean => mine.has(String(l._id)) && !paired.has(String(l._id))
  const pair = (hit: Row | undefined, id: string): void => { if (hit) { paired.set(String(hit._id), id); levels.set(String(hit._id), id) } }
  const filesAt = (level: string): string[] => docsOf(map.sources).flatMap((d) => (d.uses.some((u) => u.as === 'base' && u.scene === target && u.origin === 'root' && u.level === level) ? [entryHash(d) ?? ''] : []))
  const byFile = new Map(incoming.levels.flatMap((n): Array<[string, Row]> => { const hit = n.files?.length ? before.filter((l) => free(l) && filesAt(String(l._id)).some((h) => n.files!.includes(h))) : []; return hit.length === 1 ? [[n.id, hit[0]!]] : [] }))
  for (const n of incoming.levels) { const hit = byFile.get(n.id); if (hit && free(hit)) { if (!n.files!.every((h) => filesAt(String(hit._id)).includes(h))) out.notes.push(`会更新：${n.name}`); pair(hit, n.id) } }
  const matched = new Set(paired.values())
  const left = incoming.levels.filter((n) => !matched.has(n.id)).filter((n) => { const hit = before.find((l) => l._id === n.id && free(l)); pair(hit, n.id); return !hit })
  // 剩下的按层名配：两边都只剩这一个叫这名字的才算；同名的分不出谁是谁，不看先后猜
  const rest = before.filter(free), named = (l: Row): string => String(l.name ?? ''), sameName = (name: string): boolean => rest.filter((l) => named(l) === name).length === 1 && left.filter((n) => n.name === name).length === 1
  for (const n of left) if (n.name && sameName(n.name)) { if (n.files) out.notes.push(`会更新：${n.name}`); pair(rest.find((l) => named(l) === n.name), n.id) }
  const bottomOf = (l: Row): number | null => { const v = isRow(l.elevation) ? l.elevation.bottom : undefined; return v !== null && v !== undefined && Number.isFinite(Number(v)) ? Number(v) : null }
  /** 层名；有同名的带上底高，看得出是哪一层。 */
  const say = (name: string, bottom: number | null, all: readonly string[]): string => `${name || '没有名字的层'}${bottom !== null && all.filter((x) => x === name).length > 1 ? `（底高 ${bottom}）` : ''}`
  const olds = before.map(named), news = incoming.levels.map((n) => n.name), used = new Set(paired.values())
  for (const n of left) if (!used.has(n.id)) out.notes.push(`会多出：${say(n.name, n.bottom, news)}`)
  for (const id of out.kept.levels) if (incoming.levels.some((n) => n.id === id)) levels.set(id, docId())
  // 新文件里没有的原件楼层：去掉；用户放在那层的东西挪到最近一层（按层底高度，没写高度按先后）
  const lost: string[] = []
  for (const l of before) {
    const id = String(l._id)
    if (!mine.has(id) || paired.has(id)) continue
    const far = (n: Incoming['levels'][number]): number => Math.abs((n.bottom ?? incoming.levels.indexOf(n)) - (bottomOf(l) ?? before.indexOf(l)))
    const near = incoming.levels.reduce((a, b) => (far(b) < far(a) ? b : a))
    // 两层一样近，或同名、又没写高度可比：往哪放说不准
    const measured = bottomOf(l) !== null && incoming.levels.every((n) => n.bottom !== null), twin = olds.filter((x) => x === named(l)).length > 1 || news.filter((x) => x === named(l)).length > 1
    const unsure = incoming.levels.length > 1 && (measured ? incoming.levels.filter((n) => far(n) === far(near)).length > 1 : twin)
    levels.set(id, near.id); out.dropped.push({ id, name: String(l.name ?? '') })
    const onIt = out.kept.objects.filter((k) => { const x = rows(scene[k.collection]).find((v) => v._id === k.id); return !!x && levelsOfObject(x).includes(id) }).length + ['layers', 'positions'].flatMap((k) => rows(map[k])).filter((x) => x.scene === target && x.level === id).length
    if (onIt && unsure) lost.push(`「${say(named(l), bottomOf(l), olds)}」上的 ${onIt} 件`)
    out.notes.push(`会去掉：${say(named(l), bottomOf(l), olds)}${onIt && !unsure ? `；你放在上面的 ${onIt} 件东西挪到「${near.name ? say(near.name, near.bottom, news) : '第一层'}」` : ''}`)
  }
  out.levels = levels; out.paired = paired
  if (doubt.length) return done(`有些东西分不清归哪份来源，不能覆盖：${listed(doubt)}；可以另存为新`)
  if (lost.length) return done(`你放在这几层上的东西，分不清该挪到新文件的哪一层，不能覆盖：${listed(lost)}；可以跳过或另存为新`)
  if (out.clash.length) return done(`图上有和新文件同编号的东西，覆盖后会混在一起，不能覆盖：${listed(out.clash.map((k) => labelOf(k.collection, rows(scene[k.collection]).find((x) => x._id === k.id)!)))}；可以另存为新`)
  return done()
}

/** 执行时：整图记录换成新的（固定编号不变），拆出去的记录跟着改层号，别的来源留下。renamed = 子层编号的旧前缀 → 新前缀。 */
export function overwriteSources(sources: unknown, plan: OverwritePlan, added: ReadonlySet<string>): { sources: Row[]; renamed: Array<[string, string]> } {
  const renamed: Array<[string, string]> = []
  // 拆出去的那几层「原来是哪一层」：对上的换新号；UVTT 的层号每次新生成，按同一份文件认；新文件里已经没有那一层的，去掉来历（当普通外来楼层，不会并错）
  const ids = new Set(plan.incoming.levels.map((l) => l.id)), used = new Set(plan.paired.values())
  const sameFloor = (hash: string): string | undefined => { const hit = plan.incoming.levels.filter((l) => !used.has(l.id) && l.files?.includes(hash)); return hit.length === 1 ? hit[0]!.id : undefined }
  const refrom = (d: SourceDoc, u: SourceUse): SourceUse => {
    if (u.from?.instance !== plan.instance) return u
    const now = plan.paired.get(u.from.level) ?? (ids.has(u.from.level) ? u.from.level : d.reader === 'uvtt' ? sameFloor(entryHash(d) ?? '') : undefined)
    if (now) return { ...u, from: { ...u.from, level: now } }
    const { from: _f, ...rest } = u
    return rest
  }
  const out = rows(sources).flatMap((s): Row[] => {
    const d = s as unknown as SourceDoc
    if (!Array.isArray(d.uses)) return [s]
    const isNew = added.has(d.id), off = (u: SourceUse): boolean => !isNew && u.scene === plan.target && u.origin === 'root'
    const stay = d.uses.filter((u) => !off(u)), gone = d.uses.filter(off)
    if (gone.length && !stay.length) return []
    let next = d
    // 旧记录里还有别的场景在用：只去掉这个原场景的改动
    for (const u of gone) if (u.as === 'data' && !stay.some((o) => o.as === 'data' && partOf(o) === partOf(u))) next = without(next, partOf(u), () => true)
    const uses = stay.map((u): SourceUse => {
      if (isNew) return u.scene === plan.target && u.origin === 'root' ? { ...u, instance: plan.instance } : u
      let v = refrom(d, u)
      if (v.as !== 'notes' && v.scene === plan.target && v.level && plan.levels.has(v.level)) { const w = { ...v, level: plan.levels.get(v.level)! }; renamed.push([layerPrefix(d.id, v), layerPrefix(d.id, w)]); v = w }
      return v
    })
    return [{ ...next, uses } as unknown as Row]
  })
  return { sources: out, renamed }
}

// ───────── 六、复制时换号 ─────────
/**
 * 一批图一起复制（地图库存放、地图包、别的战役）：先看整批，每张图只收挂在它自己上面的整图记录，各给一个新的固定编号；
 * 拆出去的几张按同一张表换。整图没一起带、或同一张整图放了几份分不清指哪份 = 去掉来历，当普通外来楼层：留着旧号会冒领原战役里的那一层。
 */
export function renumberInstances(batch: ReadonlyArray<{ scene: string; sources: readonly Row[] }>, newId: () => string): Row[][] {
  const own = batch.map((b) => { const m = new Map<string, string>(); for (const d of docsOf(b.sources)) for (const u of d.uses) if (u.scene === b.scene && u.origin === 'root' && u.instance && !m.has(u.instance)) m.set(u.instance, newId()); return m })
  const all = new Map<string, string[]>()
  for (const m of own) for (const [a, b] of m) all.set(a, [...(all.get(a) ?? []), b])
  return batch.map((b, i) => b.sources.map((s): Row => {
    if (!Array.isArray(s.uses)) return s
    const uses = (s.uses as SourceUse[]).map((u): SourceUse => {
      if (u.scene !== b.scene) return u
      const now = u.instance ? own[i]!.get(u.instance) : undefined, other = u.from ? all.get(u.from.instance) : undefined
      const came = u.from ? own[i]!.get(u.from.instance) ?? (other?.length === 1 ? other[0] : undefined) : undefined
      const { from: _f, ...rest } = u
      return now || u.from ? { ...rest, ...(now ? { instance: now } : {}), ...(came ? { from: { ...u.from!, instance: came } } : {}) } : u
    })
    return { ...s, uses }
  }))
}
