// 搬层级（驾驶员 12-15）：把一张图的一层搬到另一张图（拆成新图 / 单层图并入别的图都由 store 用它组合）。纯函数：交回新的地图块。
//   跟着这一层走的：层级本身（底图、配准、玩家版、瓦片、高度、名字）；场景物件里只属于这一层的（官方 levels = [这层]；
//   属于几层的拆成两份：搬走的那份只留这一层、原来的去掉这一层；levels 空 = 每层都有，留在原图）；旧图层 / 要素层（level = 这层）；
//   位置（level = 这层）；来源用途（scene + level = 这层）。来源图层编号里带「哪张图哪一层」（content/views.ts sourceLayerId），
//   所以地图块里所有写着旧编号的地方（要素键、相关地点、笔记正文里的链接…）一起换成新编号。
//   整张图都有的（没写 level 的来源用途、levels 空的物件）不搬：它属于原图，不猜。
import { MAP_FLAG, mapBlockOf, pluginFlags, playerImageOf, readMap, type LevelData } from './data'
import { deleteScene, withSceneFlag } from './ops'
import { REL_FIELDS } from './relations'
import { descendantsOf, effectiveParents } from './tree'
import { versionsOf } from './versions'
import { docId } from './ids'
import { rekeyRefs, rekeySpots } from './feature-keys'
import { readRelLink } from './note-links'
import { refKey, wholeOf } from './refs'
import { editKey, parseEditKey, type SourceDoc } from './sources/records'
import type { SourceUse } from './sources/types'
import { isVttReader } from './content/ownership'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const idOf = (v: unknown): string | null => (isObject(v) && typeof v._id === 'string' ? v._id : null)

/** 场景里的内嵌集合（墙、灯、声音、瓦片、笔记标记、区域、棋子…：带 _id 的对象数组；levels 不算）。 */
const embeddedKeys = (s: Doc): string[] => Object.keys(s).filter((k) => k !== 'levels' && Array.isArray(s[k]) && (s[k] as unknown[]).length > 0 && (s[k] as unknown[]).every((x) => isObject(x) && typeof x._id === 'string'))

import { layerPrefix } from './layer-scene'
export { layerPrefix }

/** 把地图块里所有字符串中的旧前缀换成新前缀（来源编号是 uuid，前缀不会误中别的东西）。 */
export function rewrite(v: unknown, pairs: ReadonlyArray<[string, string]>): unknown {
  if (!pairs.length) return v
  if (typeof v === 'string') { let s = v; for (const [a, b] of pairs) if (s.includes(a)) s = s.split(a).join(b); return s }
  if (Array.isArray(v)) return v.map((x) => rewrite(x, pairs))
  if (isObject(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, rewrite(x, pairs)]))
  return v
}

/** 一类场景物件的中文名（给确认窗和拦截原因用；没登记的类别原样写键名，不丢）。 */
const KIND_LABEL: Record<string, string> = { walls: '墙', lights: '灯', sounds: '声音', tiles: '瓦片', notes: '笔记标记', regions: '区域', tokens: '棋子', drawings: '手画', templates: '模板', doors: '门', weather: '天气' }
export const kindLabel = (k: string): string => KIND_LABEL[k] ?? k

/** 搬一层时「带走什么、留下什么」的数字（确认窗的「会发生什么」直接用；和真正搬的是同一次计算，不会各算各的）。 */
export interface LevelFacts {
  /** 带走：底图版本数（只有一个版本 = 1）、是否有玩家版、是否有对齐设置。 */
  versions: number
  player: boolean
  georef: boolean
  /** 只属于这一层的场景物件，按类。 */
  objects: Array<{ kind: string; label: string; n: number }>
  /** 图层个数与它们的要素总数（旧图层、手画）。 */
  layers: number
  features: number
  /** 在这一层上的队伍 / 人物位置个数。 */
  positions: number
  /** 挂在这一层的来源用途（数据、底图…）个数。 */
  sources: number
  /** 留下：整张图共用的（没写层的来源用途、图层、物件）个数；跨几层的物件在原图留一份。 */
  keptShared: number
  keptSplit: number
}

export interface LevelMove {
  map: Doc
  /** 被改了的两张图（store 逐张交官方类洗）。 */
  touched: [string, string]
  /** 搬过去但可能对不齐的地方（两张图尺寸不同：坐标原样保留）。 */
  warnings: string[]
  /** 这一层在目标图里的编号（目标图里有同编号的层时换新编号，所有指着它的地方一起改）。 */
  level: string
  /** 搬过去后的名字被目标图里同名的层占了，自动改成「名（2）」（设计 A5：系统起的名自动加序号）。 */
  renamed: { from: string; to: string } | null
  facts: LevelFacts
}

/**
 * 把 from 图的 level 层搬到 to 图。层级编号只在一张图里唯一（官方新建场景自带的第一层是同一个固定编号），
 * 目标图里已有同编号的层时换新编号：物件的 levels、图层 / 位置的 level、来源用途的 level 和图层编号一起换。
 * lastOk：并入时允许搬走最后一层（之后整张图删掉）。levelName：搬过去时给这一层起的名字（并入时用原地图的名字）；
 * 名字和目标图里已有的层同名 = 自动加（2）。
 * 搬到别的图一律给新层号；搬回它拆出来的那张整图时换回原号、交还改动、跨层的合回一件（单元 3A §5.7）。
 * original = 各整图原件里有哪些楼层（instance → 层号）；没给 = 整图上的层都算原件的。
 */
export function moveLevel(raw: unknown, from: string, level: string, to: string, lastOk = false, levelName?: string, original?: Originals): LevelMove {
  if (from === to) throw new Error('搬到的图就是它自己')
  const { block } = mapBlockOf(raw)
  const src = block.scenes.find((s) => idOf(s) === from) as Doc | undefined
  const dst = block.scenes.find((s) => idOf(s) === to) as Doc | undefined
  if (!src || !dst) throw new Error('要搬的图或目标图不存在')
  const srcLevels = Array.isArray(src.levels) ? (src.levels as Doc[]) : []
  const lv = srcLevels.find((l) => idOf(l) === level)
  if (!lv) throw new Error('这张图上没有这一层')
  if (srcLevels.length <= 1 && !lastOk) throw new Error('这张图只有这一层：整张并进别的图用「并入…」，挪位置用改上级或移至其他集')
  const dstLevels = Array.isArray(dst.levels) ? (dst.levels as Doc[]) : []
  const list = Array.isArray((raw as Doc | undefined)?.sources) ? ((raw as Doc).sources as unknown[]) : []
  const vtt = list.filter((x): x is Doc => isObject(x) && isVttReader(x.reader) && Array.isArray(x.uses)).map((x) => x as unknown as SourceDoc)
  // 这一层是哪张整图的哪一层：先看拆出记录，再看整图记录（原件里有它）
  const fragment = vtt.flatMap((d) => d.uses).find((u) => u.scene === from && u.level === level && u.origin === 'fragment' && u.from)?.from
  const rooted = vtt.flatMap((d) => d.uses.flatMap((u) => (u.scene === from && u.origin === 'root' && u.instance && (original?.get(u.instance)?.has(level) ?? (d.reader !== 'uvtt' || d.uses.some((b) => b.as === 'base' && b.scene === from && b.level === level))) ? [{ instance: u.instance, level }] : [])))[0]
  const came = fragment ?? rooted
  const returning = !!came && !dstLevels.some((l) => idOf(l) === came.level) && vtt.some((d) => d.uses.some((u) => u.scene === to && u.origin === 'root' && u.instance === came.instance))
  const nid = returning ? came.level : docId()
  const warnings: string[] = []
  if ((src.width !== dst.width || src.height !== dst.height) && src.width && dst.width) warnings.push(`两张图尺寸不同（${String(src.width)}×${String(src.height)} → ${String(dst.width)}×${String(dst.height)}）：这一层的墙、灯等坐标原样保留，可能对不齐`)
  // 名字：同名自动加（2）、（3）…
  const taken = new Set(dstLevels.map((l) => String(l.name ?? '')))
  const wanted = (levelName ?? String(lv.name ?? '')).trim() || String(lv.name ?? '')
  let finalName = wanted
  for (let i = 2; taken.has(finalName); i++) finalName = `${wanted}（${i}）`
  const renamed = finalName !== String(lv.name ?? '') && taken.has(wanted) ? { from: wanted, to: finalName } : null
  // 层级 + 只属于这一层的场景物件
  const nextSrc: Doc = { ...src, levels: srcLevels.filter((l) => idOf(l) !== level), ...(src.initialLevel === level ? { initialLevel: null } : {}) }
  const top = Math.max(0, ...dstLevels.map((l) => (typeof l.sort === 'number' ? l.sort : 0)))
  const nextDst: Doc = { ...dst, levels: [...dstLevels, { ...lv, _id: nid, name: finalName, sort: top + 1 }] }
  const objects: LevelFacts['objects'] = []
  /** 整个搬走的物件（几层都有的那种，原图上还留着一个，指着它的不动）。 */
  const went = new Set<string>()
  /** 到了目标图的（连拆成两份的）：集合 → 编号。 */
  const arrived = new Map<string, Set<string>>()
  let keptShared = 0, keptSplit = 0
  const clash: string[] = []
  for (const k of embeddedKeys(src)) {
    const keep: Doc[] = [], move: Doc[] = []
    for (const o of src[k] as Doc[]) {
      const ls = Array.isArray(o.levels) ? (o.levels as unknown[]) : []
      if (o.level === level) { move.push({ ...o, level: nid }); continue }
      if (!ls.includes(level)) { keep.push(o); if (o.level === undefined && !ls.length) keptShared++; continue }
      if (ls.length === 1) { move.push({ ...o, levels: [nid] }); continue }
      keep.push({ ...o, levels: ls.filter((x) => x !== level) })
      move.push({ ...o, levels: [nid] })
      keptSplit++
    }
    if (!move.length) continue
    arrived.set(k, new Set(move.map((o) => String(o._id))))
    for (const o of move) if (!keep.some((x) => idOf(x) === idOf(o))) went.add(JSON.stringify([k, idOf(o)]))
    nextSrc[k] = keep
    const there = new Map(((dst[k] as Doc[] | undefined) ?? []).map((o) => [idOf(o), o]))
    /** 拆开时一分为二的那种：除了楼层以外内容和改动都一样，就合回一件。 */
    const joined = new Map<string, Doc>()
    for (const o of move) {
      const old = there.get(idOf(o))
      if (!old) continue
      const same = returning && !!old.levels && !!o.levels && bare(old) === bare(o) && editsOf(vtt, to, k, String(o._id), came.instance, 'root') === editsOf(vtt, from, k, String(o._id), came.instance, 'fragment')
      if (same) joined.set(String(o._id), { ...old, levels: [...new Set([...(old.levels as unknown[]), ...(o.levels as unknown[])])] })
      else clash.push(`${kindLabel(k)} ${String(o._id)}`)
    }
    nextDst[k] = [...((dst[k] as Doc[] | undefined) ?? []).map((o) => joined.get(String(o._id)) ?? o), ...move.filter((o) => !there.has(idOf(o)))]
    objects.push({ kind: k, label: kindLabel(k), n: move.length })
  }
  if (clash.length) throw new Error(`目标图里已经有同编号${returning ? '、内容或改动不一样' : ''}的东西，无法搬过去：${clash.slice(0, 8).join('、')}${clash.length > 8 ? ` 等 ${clash.length} 件` : ''}`)
  const scenes = block.scenes.map((s) => (idOf(s) === from ? nextSrc : idOf(s) === to ? nextDst : s))
  const onLevel = (x: unknown): boolean => isObject(x) && x.scene === from && x.level === level
  const movedLayers = block.layers.filter(onLevel) as Doc[]
  const features = movedLayers.reduce((n, l) => n + (isObject(l.data) && Array.isArray(l.data.features) ? l.data.features.length : 0), 0)
  keptShared += block.layers.filter((l) => isObject(l) && l.scene === from && !l.level).length
  const layers = block.layers.map((l) => (onLevel(l) ? { ...(l as Doc), scene: to, level: nid } : l))
  const positions = block.positions.map((p) => (onLevel(p) ? { ...(p as Doc), scene: to, level: nid } : p))
  const moved_ = moveSources(list, { from, level, to, nid, whole: srcLevels.length === 1, came, returning, arrived, went })
  const pairs = moved_.pairs, sourceUses = moved_.count
  keptShared += moved_.kept
  const next = { ...(raw as Doc), scenes, layers, positions, sources: moved_.sources }
  const vs = versionsOf(lv as unknown as LevelData)
  const facts: LevelFacts = {
    versions: Math.max(1, vs.length),
    player: vs.length ? vs.some((v) => !!v.player) : !!playerImageOf(lv as unknown as LevelData),
    georef: pluginFlags(lv as unknown as LevelData).georef != null,
    objects, layers: movedLayers.length, features, positions: block.positions.filter(onLevel).length, sources: sourceUses, keptShared, keptSplit,
  }
  // 指着这一层、指着搬走的物件的：笔记挂接、手动关联、正文里的引用一起换
  const moved = rekeySpots(rewrite(next, pairs) as Doc, (scene, field, id) => (scene !== from ? undefined : field === 'levels' ? (id === level ? { scene: to, id: nid } : undefined) : went.has(JSON.stringify([field, id])) ? { scene: to, id } : undefined))
  return { map: moved, touched: [from, to], warnings, level: nid, renamed, facts }
}

export type Originals = ReadonlyMap<string, ReadonlySet<string>>
const bare = (o: Doc): string => { const { levels: _l, level: _v, ...rest } = o; return JSON.stringify(rest) }
/** 这张图上这份整图（或它拆出来的记录）对这一件做过什么改动。 */
function editsOf(vtt: readonly SourceDoc[], scene: string, field: string, id: string, instance: string, as: 'root' | 'fragment'): string {
  for (const d of vtt) for (const u of d.uses) {
    if (u.as !== 'data' || u.scene !== scene || u.origin !== as || (as === 'root' ? u.instance : u.from?.instance) !== instance) continue
    const key = editKey(`${u.part ?? u.scene}/${field}`, id)
    if (d.edits?.[key]) return JSON.stringify(d.edits[key])
  }
  return ''
}

interface Moving {
  from: string; level: string; to: string; nid: string
  /** 整张图并走（原图随后删掉）。 */
  whole: boolean
  came: { instance: string; level: string } | undefined
  returning: boolean
  arrived: ReadonlyMap<string, ReadonlySet<string>>
  /** 整个搬走的（跨层拆成两份的不算）：[集合, 编号]。 */
  went: ReadonlySet<string>
}
const PER_OBJECT = ['edits', 'notes', 'lost'] as const
/** 这一条按对象记的东西里，只留（或去掉）这些对象的。 */
const pickKeys = (v: unknown, keys: (field: string, id: string) => boolean): Doc => Object.fromEntries(Object.entries(isObject(v) ? v : {}).filter(([k]) => { const e = parseEditKey(k); return !!e && keys(e.item.slice(e.item.lastIndexOf('/') + 1), e.id) }))

/**
 * 来源跟着走（单元 3A §5.7）。
 *   · 挂在这一层的用途换到目标图那一层；整张图的场景文件（Foundry）记录留在原图，另给目标图一条只记搬走那几件的拆出记录。
 *   · 搬回拆出它的整图：拆出记录把改动整件交还（没有改动 = 原记录里的也删掉），记录去掉。
 */
function moveSources(list: unknown[], m: Moving): { sources: unknown[]; pairs: Array<[string, string]>; count: number; kept: number } {
  const pairs: Array<[string, string]> = []
  let count = 0, kept = 0
  const added: SourceDoc[] = [], back: SourceDoc[] = []
  const inMoved = (field: string, id: string): boolean => !!m.arrived.get(field)?.has(id)
  const gone = (field: string, id: string): boolean => m.went.has(JSON.stringify([field, id]))
  let out = list.flatMap((x): unknown[] => {
    if (!isObject(x) || !Array.isArray(x.uses)) return [x]
    const s = x as unknown as SourceDoc, isVtt = isVttReader(s.reader)
    /** 这条记录里有挂在这一层的底图（UVTT 一层一份文件）：整条跟着层走。 */
    const floor = s.reader === 'uvtt' && s.uses.some((u) => u.as === 'base' && u.scene === m.from && u.level === m.level)
    let next: SourceDoc = s
    const uses: SourceUse[] = []
    for (const u of s.uses) {
      if (u.as === 'notes') { uses.push(u); continue }
      const here = u.scene === m.from && (u.level === m.level || (floor && !u.level))
      if (!here) {
        if (u.scene === m.from && !u.level) {
          kept++
          // 整张图的场景记录：给目标图另记一条只装搬走那几件的（整图记录本身不动）
          if (s.reader === 'fvtt' && u.as === 'data' && u.origin !== 'attachment' && m.came && u.instance === m.came.instance) added.push(fragmentOf(s, u, m, inMoved))
          if (s.reader === 'fvtt' && u.as === 'data' && !u.origin && ['notes', 'drawings'].some((k) => m.arrived.has(k))) added.push(fragmentOf(s, u, m, inMoved))
          if (s.reader === 'fvtt' && u.as === 'data' && u.origin !== 'attachment') next = { ...next, ...without(s, gone) }
        }
        uses.push(u)
        continue
      }
      count++
      // 挪到某一层的整图场景记录：整图记录留在原图（不再分层），目标另记
      if (s.reader === 'fvtt' && u.origin === 'root' && !m.whole) {
        const { level: _l, ...rest } = u
        uses.push(rest)
        added.push(fragmentOf(s, u, m, inMoved))
        next = { ...next, ...without(s, gone) }
        continue
      }
      // 一条拆出记录装着几层、只搬走其中一层：这一层另记一条，只带它的那几件
      if (s.reader === 'fvtt' && u.origin === 'fragment' && !m.returning && s.uses.filter((x) => x.as === 'data').length > 1) {
        added.push(fragmentOf(s, u, { ...m, came: u.from }, inMoved))
        next = { ...next, ...without(s, inMoved) }
        continue
      }
      const { level: was, from: _f, instance: _i, ...rest } = u
      let moved: SourceUse
      if (m.returning && u.origin === 'fragment' && u.from?.instance === m.came!.instance) {
        if (s.reader === 'fvtt') { back.push(s); next = { ...next, ...without(s, inMoved) }; continue }
        moved = { ...rest, scene: m.to, ...(u.as === 'base' ? { level: m.nid } : {}), origin: 'root', instance: m.came!.instance }
      } else {
        const origin = isVtt && u.origin !== 'attachment' ? 'fragment' as const : u.origin
        moved = { ...u, scene: m.to, level: m.nid, ...(origin ? { origin } : {}), ...(origin === 'fragment' && m.came ? { from: m.came } : {}) }
        if (origin === 'fragment') delete moved.instance
      }
      pairs.push([layerPrefix(s.id, u), layerPrefix(s.id, moved)])
      uses.push(moved)
    }
    return uses.length ? [{ ...next, uses }] : s.uses.length ? [] : [s]
  })
  // 交还改动：拆出记录说了算
  for (const frag of back) {
    const use = frag.uses.find((u) => u.scene === m.from && u.level === m.level)!, part = use.part ?? use.scene!
    out = out.map((x) => {
      const home = x as SourceDoc
      if (!isObject(x) || home.reader !== 'fvtt' || !home.uses?.some((u) => u.scene === m.to && u.origin === 'root' && u.instance === m.came!.instance)) return x
      const next: Doc = { ...(x as Doc) }
      for (const k of PER_OBJECT) {
        const merged: Doc = { ...pickKeys(home[k], (f, id) => !inMoved(f, id)), ...pickKeys(frag[k], (f, id) => inMoved(f, id)) }
        // 子层整体的键（不是按对象记的）原样留着
        const whole = Object.fromEntries(Object.entries(isObject(home[k]) ? home[k] as Doc : {}).filter(([key]) => !parseEditKey(key)?.item.startsWith(`${part}/`)))
        const all = { ...whole, ...merged }
        if (Object.keys(all).length) next[k] = all; else delete next[k]
      }
      return next
    })
  }
  return { sources: fold([...out, ...added], m.to), pairs, count, kept }
}
/** 按对象记的几样里去掉这些对象的。 */
const without = (s: SourceDoc, drop: (field: string, id: string) => boolean): Doc => Object.fromEntries(PER_OBJECT.flatMap((k) => (s[k] ? [[k, pickKeys(s[k], (f, id) => !drop(f, id))]] : [])))
/** 同一张整图拆出来、落在同一张图上的几层，合用一条记录。 */
function fold(list: unknown[], scene: string): unknown[] {
  const at = new Map<string, number>(), out: unknown[] = []
  for (const x of list) {
    const s = x as SourceDoc & Doc
    const first = isObject(x) && s.reader === 'fvtt' && s.uses.every((u) => u.scene === scene && u.origin === 'fragment' && u.from) ? s.uses[0]! : null
    const key = first ? JSON.stringify([s.entry, s.files.map((f) => f.hash), first.from!.instance, first.part]) : null
    const i = key ? at.get(key) : undefined
    if (i === undefined) { if (key) at.set(key, out.length); out.push(x); continue }
    const into = out[i] as SourceDoc & Doc
    out[i] = { ...into, uses: [...into.uses, ...s.uses], ...Object.fromEntries(PER_OBJECT.flatMap((k) => (into[k] || s[k] ? [[k, { ...(into[k] as Doc | undefined), ...(s[k] as Doc | undefined) }]] : []))) }
  }
  return out
}
/** 给目标图的拆出记录：原件和依赖按哈希共用，按对象记的东西只带搬走的那几件。 */
function fragmentOf(s: SourceDoc, u: SourceUse, m: Moving, inMoved: (field: string, id: string) => boolean): SourceDoc {
  const copy = structuredClone(s) as SourceDoc & Doc
  for (const k of PER_OBJECT) if (copy[k]) copy[k] = pickKeys(copy[k], inMoved) as never
  const use: SourceUse = { as: 'data', scene: m.to, level: m.nid, part: u.part ?? m.from, origin: 'fragment', ...(m.came ? { from: m.came } : {}), ...(u.view ? { view: structuredClone(u.view) } : {}) }
  return { ...copy, id: docId(), uses: [use] }
}

/** 搬层前的「只算不写」：能不能搬、会带走和留下什么（和真搬是同一个 moveLevel，原因文字也是它抛的）。 */
export type LevelImpact = { ok: true; move: LevelMove } | { ok: false; why: string }
export function levelMoveImpact(raw: unknown, from: string, level: string, to: string, lastOk = false, levelName?: string, original?: Originals): LevelImpact {
  try { return { ok: true, move: moveLevel(raw, from, level, to, lastOk, levelName, original) } } catch (e) { return { ok: false, why: e instanceof Error ? e.message : String(e) } }
}

/** 拆成独立地图前的「只算不写」：搬进一张同尺寸的临时空图，不会有尺寸 / 同名 / 同编号问题；只剩「这张图只有这一层」之类的拦截。 */
const TMP_SCENE = '__split_preview__'
export function splitImpact(raw: unknown, from: string, level: string): LevelImpact {
  const { block } = mapBlockOf(raw)
  const src = block.scenes.find((s) => idOf(s) === from) as Doc | undefined
  if (!src) return { ok: false, why: '要拆的图不存在' }
  const tmp: Doc = { _id: TMP_SCENE, name: '', levels: [], flags: {}, ...(src.width ? { width: src.width, height: src.height } : {}) }
  return levelMoveImpact({ ...(raw as Doc), scenes: [...block.scenes, tmp] }, from, level, TMP_SCENE)
}

/**
 * 单层图并进另一张图之前：把这张图上「整张图都有」的东西改成只属于它唯一的那一层（这张图只有一层，整张图 = 这一层，不是猜），
 * 并把指着这张图本身的关联（scene:编号）改指到目标图。之后 moveLevel 就能把它们一起搬走。
 */
export function pinToOnlyLevel(raw: unknown, from: string, into: string): Doc {
  const { block } = mapBlockOf(raw)
  const src = block.scenes.find((s) => idOf(s) === from) as Doc | undefined
  if (!src) throw new Error('要并入的图不存在')
  const levels = Array.isArray(src.levels) ? (src.levels as Doc[]) : []
  if (levels.length !== 1) throw new Error('只有一层的图才能整张并成另一张图的一层')
  const level = idOf(levels[0])!
  const nextSrc: Doc = { ...src }
  for (const k of embeddedKeys(src)) nextSrc[k] = (src[k] as Doc[]).map((o) => (o.level === undefined && !(Array.isArray(o.levels) && o.levels.length) ? { ...o, levels: [level] } : o))
  const scenes = block.scenes.map((s) => (idOf(s) === from ? nextSrc : s))
  const whole = (x: unknown): boolean => isObject(x) && x.scene === from && !x.level
  const layers = block.layers.map((l) => (whole(l) ? { ...(l as Doc), level } : l))
  const positions = block.positions.map((p) => (whole(p) ? { ...(p as Doc), level } : p))
  const pairs: Array<[string, string]> = [[`scene:${from}`, `scene:${into}`]]
  const list = Array.isArray((raw as Doc | undefined)?.sources) ? ((raw as Doc).sources as unknown[]) : []
  const sources = list.map((x) => {
    if (!isObject(x) || !Array.isArray(x.uses)) return x
    const s = x as unknown as SourceDoc
    let changed = false
    const uses = s.uses.map((u) => {
      if (u.as === 'table' && u.scene === from) { changed = true; return { ...u, scene: into } } // 跟着这张图的表：改跟并进去的那张
      if (u.as === 'notes' || u.scene !== from || u.level) return u
      changed = true
      const pinned = { ...u, level }
      pairs.push([layerPrefix(s.id, u), layerPrefix(s.id, pinned)])
      return pinned
    })
    return changed ? { ...s, uses } : x
  })
  return rewrite({ ...(raw as Doc), scenes, layers, positions, sources }, pairs) as Doc
}

// ───────── 单层图整张并进另一张图（设计 A5-3）：先算后写，store 与确认窗共用 ─────────
/** 能不能并：只有一层的图才行；不能并进自己或自己的子地图。原因写成确认窗里直接显示的话；null = 能。 */
export function mergeMapBlocker(raw: unknown, from: string, into: string): string | null {
  const { block } = mapBlockOf(raw)
  const src = block.scenes.find((s) => idOf(s) === from) as Doc | undefined
  if (!src) return '要并入的图不存在'
  if (from === into) return '不能并进自己'
  if (!block.scenes.some((s) => idOf(s) === into)) return '目标图不存在'
  if ((Array.isArray(src.levels) ? src.levels.length : 0) !== 1) return '只有一层的图才能并成别的图的一层，可以先把其他层拆出去'
  const view = readMap(raw).view
  if (descendantsOf(view.scenes, from).has(into)) return '不能并进自己的子地图'
  return null
}

export interface MapMerge {
  map: Doc
  /** 这张图消失后，改挂到它原来的上级下的子地图编号（下级上移一级，同删图）。 */
  movedUp: string[]
  /** 它原来的上级（没有 = 集顶层）。 */
  newParent: { id: string; name: string } | null
  level: string
  warnings: string[]
  renamed: { from: string; to: string } | null
  facts: LevelFacts
}

/** 并入：这张图整张都有的东西归到它唯一的那一层 → 整层搬进目标图（层名 = 原地图名，同名加（2））→ 它自己的关联并进目标 → 删掉这张图。 */
export function mergeMapPlan(raw: unknown, from: string, into: string, original?: Originals): MapMerge {
  const why = mergeMapBlocker(raw, from, into)
  if (why) throw new Error(why)
  const view = readMap(raw).view
  const srcScene = view.scenes.find((s) => s._id === from)!
  const upId = effectiveParents(view.scenes).get(from) ?? null
  const up = upId ? view.scenes.find((s) => s._id === upId) ?? null : null
  const { block: b0 } = mapBlockOf(raw)
  const srcDoc = b0.scenes.find((s) => idOf(s) === from) as Doc
  const only = idOf((srcDoc.levels as Doc[])[0])!
  const pinned0 = pinToOnlyLevel(raw, from, into)
  // 指着这张图本身的手动关联、笔记挂接、正文链接改指目标图（指着它某一层、某件东西的，由 moveLevel 换）
  const held = Object.fromEntries((['relLinks', 'noteLinks', 'journal'] as const).filter((k) => k in pinned0).map((k) => [k, pinned0[k]]))
  const pinned = { ...pinned0, ...rekeyRefs(held, [[`scene:${from}`, `scene:${into}`]], true) }
  const r = moveLevel(pinned, from, only, into, true, srcScene.name, original)
  // 这张图自己身上的关联轻字段并进目标图（去重）；官方 Scene.journal 目标没有才带过去
  const mineOf = (s: unknown): Doc => { const f = isObject((s as Doc).flags) ? (s as Doc).flags as Doc : {}; return isObject(f[MAP_FLAG]) ? f[MAP_FLAG] as Doc : {} }
  const a = mineOf(srcDoc), dstDoc = b0.scenes.find((s) => idOf(s) === into) as Doc, b = mineOf(dstDoc)
  const scenes = (r.map.scenes as Doc[]).map((s) => {
    if (s._id !== into) return s
    let next = s
    for (const k of [REL_FIELDS.places, REL_FIELDS.links, REL_FIELDS.lib, 'images']) {
      const add = Array.isArray(a[k]) ? a[k] as unknown[] : []
      if (!add.length) continue
      const cur = Array.isArray(b[k]) ? b[k] as unknown[] : []
      const seen = new Set(cur.map((x) => JSON.stringify(x)))
      next = withSceneFlag(next, k, [...cur, ...add.filter((x) => !seen.has(JSON.stringify(x)) && x !== `scene:${into}`)])
    }
    const j = srcDoc.journal
    return j && !next.journal ? { ...next, journal: j } : next
  })
  // 已经并过去的那几格从原图上拿掉，删图时不再翻一遍；两张图互相关联的，并成一张以后就没有这条了
  const cleared = scenes.map((s) => (s._id === from ? withSceneFlag(s, REL_FIELDS.places, undefined) : s))
  const self = (x: unknown): boolean => { const l = readRelLink(x); return l?.type === 'entity' && refKey(l.holder) === refKey(wholeOf(l.to)) }
  const rows = Array.isArray(r.map.relLinks) ? { relLinks: (r.map.relLinks as unknown[]).filter((x) => !self(x)) } : {}
  const del = deleteScene({ ...r.map, scenes: cleared, ...rows }, from)
  return { map: del.map, movedUp: del.movedUp, newParent: up ? { id: up._id, name: up.name } : null, level: r.level, warnings: r.warnings, renamed: r.renamed, facts: r.facts }
}
