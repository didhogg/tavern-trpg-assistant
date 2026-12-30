// 画楼梯、改通向（6C-1b §3）：和导入的是同一种官方区域（changeLevel / teleportToken），认法见 stairs.ts。纯函数。
//   插件画的另记一个记号 flags[插件].stair：还没选通到哪的也认得出，删对面时分得清。区域上别的行为和字段一律原样。
import { MAP_FLAG } from './data'
import { destinationOf } from './stairs'

type Doc = Record<string, unknown>
export type RegionDoc = Doc & { _id: string }
export interface RegionChange { scene: string; id: string; doc: RegionDoc | null }
export interface Link { scene: string; region: string }
export interface StairElevation { bottom: number | null; top: number | null }
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const fin = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const rows = (v: unknown): Doc[] => (Array.isArray(v) ? v.filter(isObj) : [])
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x) : [])
const behaviors = (r: Doc): Doc[] => (Array.isArray(r.behaviors) ? (r.behaviors as Doc[]) : [])
const live = (b: unknown, type: string): boolean => isObj(b) && b.type === type && b.disabled !== true
const systemOf = (b: Doc): Doc => (isObj(b.system) ? b.system : {})
const uuidsOf = (b: Doc): string[] => [...strings(systemOf(b).destinations), ...strings([systemOf(b).destination])]

export const drawnStair = (r: Doc | null | undefined): boolean => isObj(r?.flags) && isObj((r!.flags as Doc)[MAP_FLAG]) && ((r!.flags as Doc)[MAP_FLAG] as Doc).stair === true
/** 是不是楼梯：插件画的，或带换层 / 传送行为（停用的也算，能看能改）。 */
export const isStair = (r: Doc | null | undefined): boolean => !!r && (drawnStair(r) || behaviors(r).some((b) => isObj(b) && (b.type === 'changeLevel' || b.type === 'teleportToken')))
export const uuidOf = (to: Link): string => `Scene.${to.scene}.Region.${to.region}`
/** 同图对面楼梯的显示名：改过名优先显示名字，未改名（空或默认「楼梯 N」）返回「本图另一处」。 */
export const sameMapStairLabel = (region: Doc | null | undefined): string => {
  const n = String(region?.name ?? '').trim()
  return n && !/^楼梯 \d+$/.test(n) ? n : '本图另一处'
}
/** 读官方 region.elevation.{bottom,top}；没写 = null（不限高度）。 */
export function elevationOfStair(r: Doc | null | undefined): StairElevation {
  const e = isObj(r?.elevation) ? r!.elevation : {}
  return { bottom: fin(e.bottom), top: fin(e.top) }
}
/** 写官方 region.elevation.{bottom,top}，保留 topInclusive 等其他字段；两头都空则去掉。 */
export function withElevation<T extends Doc>(r: T, to: StairElevation): T {
  const { bottom: _b, top: _t, ...rest } = isObj(r.elevation) ? r.elevation : {}
  const elevation = { ...rest, ...(to.bottom === null ? {} : { bottom: to.bottom }), ...(to.top === null ? {} : { top: to.top }) }
  const { elevation: _old, ...others } = r
  return (Object.keys(elevation).length ? { ...others, elevation } : others) as T
}

export function newStair(ids: { region: string }, points: ReadonlyArray<{ x: number; y: number }>, name: string, level: string | null): RegionDoc {
  return {
    _id: ids.region, name, color: '#8a6a3a', ...(level ? { levels: [level] } : {}),
    shapes: [{ type: 'polygon', hole: false, points: points.flatMap((p) => [Math.round(p.x), Math.round(p.y)]) }],
    behaviors: [], flags: { [MAP_FLAG]: { stair: true } },
  }
}
/** “楼梯 1”接着往下排。 */
export const nextStairName = (regions: ReadonlyArray<Doc>): string => `楼梯 ${Math.max(0, ...regions.map((r) => Number(/^楼梯 (\d+)$/.exec(String(r.name ?? ''))?.[1] ?? 0))) + 1}`

/** 楼层从低到高。 */
export function floorsOf(levels: ReadonlyArray<unknown>): Array<{ id: string; name: string }> {
  const height = (l: Doc): number => { const e = isObj(l.elevation) ? l.elevation : {}; return typeof e.bottom === 'number' ? e.bottom : Number(l.sort) || 0 }
  return rows(levels).map((l, i) => ({ l, i })).sort((a, b) => height(a.l) - height(b.l) || a.i - b.i).map(({ l }) => ({ id: String(l._id), name: String(l.name ?? '另一层') }))
}
/** 新画的默认通到上一层；没有上一层就下一层。 */
export function defaultFloor(levels: ReadonlyArray<unknown>, here: string): string | null {
  const floors = floorsOf(levels), i = floors.findIndex((f) => f.id === here)
  return i < 0 ? null : floors[i + 1]?.id ?? floors[i - 1]?.id ?? null
}

/** 从 here 这层看，勾着哪几层。没写层 = 所有层。 */
export function floorsTicked(r: Doc, here: string, all: readonly string[]): string[] {
  if (!behaviors(r).some((b) => live(b, 'changeLevel'))) return []
  const on = strings(r.levels)
  return (on.length ? on : all).filter((l) => l !== here && all.includes(l))
}
/** 改勾着的层：区域列着“这一层 + 勾上的层”；一层都不勾 = 拿掉换层行为。停用的那条原样，不替它打开。 */
export function withFloors<T extends Doc>(r: T, here: string, ticked: readonly string[], behaviorId: string): T {
  const rest = behaviors(r).filter((b) => !live(b, 'changeLevel')), had = behaviors(r).some((b) => live(b, 'changeLevel'))
  const next = !ticked.length ? rest : had ? behaviors(r) : [...behaviors(r), { _id: behaviorId, type: 'changeLevel', disabled: false, system: { movementActions: [] } }]
  return { ...r, levels: [here, ...ticked.filter((l) => l !== here)], behaviors: next }
}

/** 通到哪几块区域（含同一张图的别处）。 */
export function linksOf(r: Doc, scene: string): Link[] {
  const out = behaviors(r).filter((b) => live(b, 'teleportToken')).flatMap(uuidsOf).flatMap((u) => destinationOf(u, scene) ?? [])
  return out.filter((a, i) => out.findIndex((b) => a.scene === b.scene && a.region === b.region) === i)
}
export function withLink<T extends Doc>(r: T, to: Link, behaviorId: string): T {
  const list = behaviors(r), i = list.findIndex((b) => live(b, 'teleportToken'))
  if (i < 0) return { ...r, behaviors: [...list, { _id: behaviorId, type: 'teleportToken', disabled: false, system: { destinations: [uuidOf(to)] } }] }
  return { ...r, behaviors: list.map((b, k) => (k === i ? { ...b, system: { ...systemOf(b), destinations: [...strings(systemOf(b).destinations), uuidOf(to)] } } : b)) }
}
/** 断开指向 to 的那几条；一条都不剩的传送行为拿掉。r 所在的图是 scene。没指过去 = 原样交回。 */
export function withoutLink<T extends Doc>(r: T, scene: string, to: Link): T {
  const hits = (u: unknown): boolean => { const d = typeof u === 'string' ? destinationOf(u, scene) : null; return !!d && d.scene === to.scene && d.region === to.region }
  let touched = false
  const next = behaviors(r).flatMap((b) => {
    if (!isObj(b) || b.type !== 'teleportToken' || !uuidsOf(b).some(hits)) return [b]
    touched = true
    const { destination, destinations, ...system } = systemOf(b)
    const left = strings(destinations).filter((u) => !hits(u))
    const kept = { ...b, system: { ...system, ...(Array.isArray(destinations) ? { destinations: left } : {}), ...(typeof destination === 'string' && !hits(destination) ? { destination } : {}) } }
    return uuidsOf(kept).length ? [kept] : []
  })
  return touched ? { ...r, behaviors: next } : r
}
const hasWay = (r: Doc): boolean => behaviors(r).some((b) => (live(b, 'changeLevel') && strings(r.levels).length !== 1) || (live(b, 'teleportToken') && uuidsOf(b).length > 0))

const find = (scenes: ReadonlyArray<unknown>, at: Link): RegionDoc | null => (rows(rows(scenes).find((s) => s._id === at.scene)?.regions).find((r) => r._id === at.region) as RegionDoc | undefined) ?? null

/** 只断开这一条，两头一起。 */
export function unlinkStairs(scenes: ReadonlyArray<unknown>, from: Link, to: Link): RegionChange[] {
  return [[from, to], [to, from]].flatMap(([a, b]): RegionChange[] => {
    const r = find(scenes, a!), next = r && withoutLink(r, a!.scene, b!)
    return r && next !== r ? [{ scene: a!.scene, id: a!.region, doc: next }] : []
  })
}
/** 删一头：指过来的一起断开；对面是插件画的、断开后又没别的通向就一起删掉，导入的只断开。 */
export function removeStair(scenes: ReadonlyArray<unknown>, at: Link): RegionChange[] {
  const out: RegionChange[] = [{ scene: at.scene, id: at.region, doc: null }]
  for (const scene of rows(scenes)) for (const r of rows(scene.regions) as RegionDoc[]) {
    if (scene._id === at.scene && r._id === at.region) continue
    const next = withoutLink(r, String(scene._id), at)
    if (next !== r) out.push({ scene: String(scene._id), id: r._id, doc: drawnStair(r) && !hasWay(next) ? null : next })
  }
  return out
}
