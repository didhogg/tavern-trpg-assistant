// 搬层级（驾驶员 12-15）：把一张图的一层搬到另一张图（拆成新图 / 单层图并入别的图都由 store 用它组合）。纯函数：交回新的地图块。
//   跟着这一层走的：层级本身（底图、配准、玩家版、瓦片、高度、名字）；场景物件里只属于这一层的（官方 levels = [这层]；
//   属于几层的拆成两份：搬走的那份只留这一层、原来的去掉这一层；levels 空 = 每层都有，留在原图）；旧图层 / 要素层（level = 这层）；
//   位置（level = 这层）；来源用途（scene + level = 这层）。来源图层编号里带「哪张图哪一层」（content/views.ts sourceLayerId），
//   所以地图块里所有写着旧编号的地方（要素键、相关地点、笔记正文里的链接…）一起换成新编号。
//   整张图都有的（没写 level 的来源用途、levels 空的物件）不搬：它属于原图，不猜。
import { mapBlockOf } from './data'
import { docId } from './ids'
import { useKeyOf, type SourceDoc } from './sources/records'
import type { SourceUse } from './sources/types'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const idOf = (v: unknown): string | null => (isObject(v) && typeof v._id === 'string' ? v._id : null)

/** 场景里的内嵌集合（墙、灯、声音、瓦片、笔记标记、区域、棋子…：带 _id 的对象数组；levels 不算）。 */
const embeddedKeys = (s: Doc): string[] => Object.keys(s).filter((k) => k !== 'levels' && Array.isArray(s[k]) && (s[k] as unknown[]).length > 0 && (s[k] as unknown[]).every((x) => isObject(x) && typeof x._id === 'string'))

/** 一个来源图层编号前缀（content/views.ts sourceLayerId 的写法：src.<来源>.<编码后的用途键>.<子层>）。 */
const layerPrefix = (source: string, use: SourceUse): string => `src.${source}.${encodeURIComponent(useKeyOf(use))}.`

/** 把地图块里所有字符串中的旧前缀换成新前缀（来源编号是 uuid，前缀不会误中别的东西）。 */
function rewrite(v: unknown, pairs: ReadonlyArray<[string, string]>): unknown {
  if (!pairs.length) return v
  if (typeof v === 'string') { let s = v; for (const [a, b] of pairs) if (s.includes(a)) s = s.split(a).join(b); return s }
  if (Array.isArray(v)) return v.map((x) => rewrite(x, pairs))
  if (isObject(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, rewrite(x, pairs)]))
  return v
}

export interface LevelMove {
  map: Doc
  /** 被改了的两张图（store 逐张交官方类洗）。 */
  touched: [string, string]
  /** 搬过去但可能对不齐的地方（两张图尺寸不同：坐标原样保留）。 */
  warnings: string[]
  /** 这一层在目标图里的编号（目标图里有同编号的层时换新编号，所有指着它的地方一起改）。 */
  level: string
}

/**
 * 把 from 图的 level 层搬到 to 图。层级编号只在一张图里唯一（官方新建场景自带的第一层是同一个固定编号），
 * 目标图里已有同编号的层时换新编号：物件的 levels、图层 / 位置的 level、来源用途的 level 和图层编号一起换。
 * lastOk：并入时允许搬走最后一层（之后整张图删掉）。 */
export function moveLevel(raw: unknown, from: string, level: string, to: string, lastOk = false): LevelMove {
  if (from === to) throw new Error('搬到的图就是它自己')
  const { block } = mapBlockOf(raw)
  const src = block.scenes.find((s) => idOf(s) === from) as Doc | undefined
  const dst = block.scenes.find((s) => idOf(s) === to) as Doc | undefined
  if (!src || !dst) throw new Error('要搬的图或目标图不存在')
  const srcLevels = Array.isArray(src.levels) ? (src.levels as Doc[]) : []
  const lv = srcLevels.find((l) => idOf(l) === level)
  if (!lv) throw new Error('这张图上没有这一层')
  if (srcLevels.length <= 1 && !lastOk) throw new Error('这张图只有这一层：整张图并进去用「并入」，挪位置用换上级 / 换地图集')
  const dstLevels = Array.isArray(dst.levels) ? (dst.levels as Doc[]) : []
  const nid = dstLevels.some((l) => idOf(l) === level) ? docId() : level
  const warnings: string[] = []
  if ((src.width !== dst.width || src.height !== dst.height) && src.width && dst.width) warnings.push(`两张图尺寸不同（${String(src.width)}×${String(src.height)} → ${String(dst.width)}×${String(dst.height)}）：这一层的墙、灯等坐标原样保留，可能对不齐`)
  // 层级 + 只属于这一层的场景物件
  const nextSrc: Doc = { ...src, levels: srcLevels.filter((l) => idOf(l) !== level), ...(src.initialLevel === level ? { initialLevel: null } : {}) }
  const top = Math.max(0, ...dstLevels.map((l) => (typeof l.sort === 'number' ? l.sort : 0)))
  const nextDst: Doc = { ...dst, levels: [...dstLevels, { ...lv, _id: nid, sort: top + 1 }] }
  for (const k of embeddedKeys(src)) {
    const keep: Doc[] = [], move: Doc[] = []
    for (const o of src[k] as Doc[]) {
      const ls = Array.isArray(o.levels) ? (o.levels as unknown[]) : []
      if (o.level === level) { move.push({ ...o, level: nid }); continue }
      if (!ls.includes(level)) { keep.push(o); continue }
      if (ls.length === 1) { move.push({ ...o, levels: [nid] }); continue }
      keep.push({ ...o, levels: ls.filter((x) => x !== level) })
      move.push({ ...o, levels: [nid] })
    }
    if (!move.length) continue
    const taken = new Set(((dst[k] as Doc[] | undefined) ?? []).map(idOf))
    if (move.some((o) => taken.has(idOf(o)))) throw new Error(`目标图里已经有同编号的${k}`)
    nextSrc[k] = keep
    nextDst[k] = [...((dst[k] as Doc[] | undefined) ?? []), ...move]
  }
  const scenes = block.scenes.map((s) => (idOf(s) === from ? nextSrc : idOf(s) === to ? nextDst : s))
  const onLevel = (x: unknown): boolean => isObject(x) && x.scene === from && x.level === level
  const layers = block.layers.map((l) => (onLevel(l) ? { ...(l as Doc), scene: to, level: nid } : l))
  const positions = block.positions.map((p) => (onLevel(p) ? { ...(p as Doc), scene: to, level: nid } : p))
  // 来源用途：这一层的（底图 / 数据）换到目标图；旧图层编号前缀 → 新前缀
  const pairs: Array<[string, string]> = []
  const list = Array.isArray((raw as Doc | undefined)?.sources) ? ((raw as Doc).sources as unknown[]) : []
  const sources = list.map((x) => {
    if (!isObject(x) || !Array.isArray(x.uses)) return x
    const s = x as unknown as SourceDoc
    let changed = false
    const uses = s.uses.map((u) => {
      if (u.as === 'notes' || u.scene !== from || u.level !== level) return u
      changed = true
      const moved = { ...u, scene: to, level: nid }
      pairs.push([layerPrefix(s.id, u), layerPrefix(s.id, moved)])
      return moved
    })
    return changed ? { ...s, uses } : x
  })
  const next = { ...(raw as Doc), scenes, layers, positions, sources }
  return { map: rewrite(next, pairs) as Doc, touched: [from, to], warnings, level: nid }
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
