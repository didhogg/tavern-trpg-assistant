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
