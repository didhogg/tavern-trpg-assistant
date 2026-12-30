// 楼层高度（6C-1 §6）：官方 level.elevation.bottom / top。改底高时这一层的棋子、灯、写了高度的墙一起平移（离地不变）。纯函数。
//   只挪“只属于这一层”的东西：单层图 = 全部；多层图 = levels 只写着这一层的（不写层的东西各层共用，不跟着某一层走）。
//   收起来的队伍记的是离地高度（elevation.ts 的 lifted），不在这里挪。
import { bandOf, withBand } from './wall-height'

type Doc = Record<string, unknown>
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Doc[] => (Array.isArray(v) ? (v as Doc[]) : [])

export interface FloorHeight { bottom: number | null; top: number | null }
const read = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
export function floorOf(scene: unknown, levelId: string): FloorHeight {
  const l = rows((scene as Doc | null)?.levels).find((x) => x._id === levelId), e = isObj(l?.elevation) ? l.elevation : {}
  return { bottom: read(e.bottom), top: read(e.top) }
}

export function withFloor(scene: Doc, levelId: string, to: FloorHeight): Doc {
  const delta = (to.bottom ?? 0) - (floorOf(scene, levelId).bottom ?? 0), single = rows(scene.levels).length <= 1
  const levels = rows(scene.levels).map((l) => {
    if (l._id !== levelId) return l
    const { bottom: _b, top: _t, ...rest } = isObj(l.elevation) ? l.elevation : {}
    const elevation = { ...rest, ...(to.bottom === null ? {} : { bottom: to.bottom }), ...(to.top === null ? {} : { top: to.top }) }
    const { elevation: _old, ...others } = l
    return Object.keys(elevation).length ? { ...others, elevation } : others
  })
  if (!delta) return { ...scene, levels }
  const only = (d: Doc): boolean => single || (Array.isArray(d.levels) && d.levels.length === 1 && d.levels[0] === levelId)
  const lift = (d: Doc): Doc => ({ ...d, elevation: (Number(d.elevation) || 0) + delta })
  return {
    ...scene, levels,
    ...(Array.isArray(scene.tokens) ? { tokens: rows(scene.tokens).map((t) => (single || t.level === levelId ? lift(t) : t)) } : {}),
    ...(Array.isArray(scene.lights) ? { lights: rows(scene.lights).map((l) => (only(l) ? lift(l) : l)) } : {}),
    ...(Array.isArray(scene.walls) ? { walls: rows(scene.walls).map((w) => { const b = only(w) ? bandOf(w) : null; if (!b) return w; const [lo, hi] = b.map((n) => n + delta) as [number, number]; return shiftBand(w, lo, hi) }) } : {}),
  }
}
/** 只写了一头的照样只写一头。 */
function shiftBand(w: Doc, lo: number, hi: number): Doc {
  if (Number.isFinite(lo) && Number.isFinite(hi)) return withBand(w, { bottom: lo, top: hi })
  const flags = w.flags as Doc, own = flags['wall-height'] as Doc
  return { ...w, flags: { ...flags, 'wall-height': { ...own, ...(Number.isFinite(lo) ? { bottom: lo } : {}), ...(Number.isFinite(hi) ? { top: hi } : {}) } } }
}

// ───────── 多层底图垫底（level.visibility.levels）─────────
const levelHeight = (levels: readonly Doc[], l: Doc): number => {
  const e = isObj(l.elevation) ? l.elevation : {}
  return read(e.bottom) ?? levels.indexOf(l)
}
/** 哪些楼层比当前层矮（可以勾为「同时显示下层底图」）。 */
export function lowerLevelsOf(scene: unknown, levelId: string): Doc[] {
  const list = rows((scene as Doc | null)?.levels), cur = list.find((l) => l._id === levelId)
  if (!cur) return []
  const h = levelHeight(list, cur)
  return list.filter((l) => {
    if (l === cur) return false
    const lh = levelHeight(list, l)
    return lh < h || (lh === h && list.indexOf(l) < list.indexOf(cur))
  }).sort((a, b) => levelHeight(list, b) - levelHeight(list, a))
}
/** 当前层已经勾选的下层底图编号。 */
export function levelBelowOf(scene: unknown, levelId: string): string[] {
  const list = rows((scene as Doc | null)?.levels), cur = list.find((l) => l._id === levelId)
  if (!cur) return []
  const lower = new Set(lowerLevelsOf(scene, levelId).map((l) => String(l._id ?? '')))
  const vis = isObj(cur.visibility) && Array.isArray(cur.visibility.levels) ? cur.visibility.levels : []
  return vis.filter((id): id is string => typeof id === 'string' && lower.has(id))
}
/** 改写这一层 visibility.levels 里的下层底图列表；原件里指向更高楼层的和 visibility 其他字段原样保留。 */
export function withLevelBelow(scene: Doc, levelId: string, belowIds: readonly string[]): Doc {
  const list = rows(scene.levels), cur = list.find((l) => l._id === levelId)
  if (!cur) return scene
  const lower = new Set(lowerLevelsOf(scene, levelId).map((l) => String(l._id ?? '')))
  const vis = isObj(cur.visibility) ? cur.visibility : {}
  const prev = Array.isArray(vis.levels) ? vis.levels.filter((id): id is string => typeof id === 'string') : []
  const keptHigher = prev.filter((id) => !lower.has(id) && id !== levelId)
  const nextBelow = [...new Set(belowIds.filter((id) => lower.has(id)))]
  const merged = [...nextBelow, ...keptHigher]
  return {
    ...scene,
    levels: list.map((l) => (l._id === levelId ? { ...l, visibility: { ...vis, levels: merged } } : l)),
  }
}
/** 同一张图里有哪几对楼层的底高~顶高区间真正重叠（用于柔和提醒，不阻断保存）。 */
export function overlappingLevels(scene: unknown): Array<[string, string]> {
  const list = rows((scene as Doc | null)?.levels), out: Array<[string, string]> = []
  for (let i = 0; i < list.length; i++) {
    const a = list[i]!, ea = isObj(a.elevation) ? a.elevation : {}, ab = read(ea.bottom), at = read(ea.top)
    if (ab === null || at === null || at <= ab) continue
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j]!, eb = isObj(b.elevation) ? b.elevation : {}, bb = read(eb.bottom), bt = read(eb.top)
      if (bb === null || bt === null || bt <= bb) continue
      if (Math.min(at, bt) > Math.max(ab, bb)) out.push([String(a._id ?? ''), String(b._id ?? '')])
    }
  }
  return out
}
