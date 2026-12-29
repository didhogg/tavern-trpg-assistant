// 楼梯和通道（6C-1 §7）：只读官方区域行为 changeLevel / teleportToken，不改原件。纯函数。
//   changeLevel：这块区域列着的几层之间换（没写层 = 所有层）。teleportToken：destinations（或旧的 destination）指向另一块区域。
//   旧 Levels 插件画的楼梯：drawings 上的 flags.levels.drawingMode。定义查自插件 v11 源码 scripts/handlers/drawingHandler.js（没有许可声明，只照定义自己写）：
//   2 = 双向，21 = 只下，22 = 只上，两头是 rangeBottom 和 rangeTop + 1；3 = 电梯，elevatorFloors = 「高度,名字|高度,名字」；1 = 洞，不搬人；stairLocked = 锁着不能用。
import { areaPolygons, type Polygons } from './region-shapes'
import { MAP_FLAG } from './data'

type Doc = Record<string, unknown>
const isObj = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Doc[] => (Array.isArray(v) ? v.filter(isObj) : [])

/** 官方相对编号：「..区块」= 本场景；「...场景.Region.区块」= 同一份里的另一个场景；「Scene.场景.Region.区块」= 写全的。 */
export function destinationOf(uuid: string, scene: string): { scene: string; region: string } | null {
  const p = uuid.split('.')
  if (uuid.startsWith('Scene.') && p.length === 4) return { scene: p[1]!, region: p[3]! }
  if (uuid.startsWith('...') && p.length === 6) return { scene: p[3]!, region: p[5]! }
  if (uuid.startsWith('..') && p.length === 3) return { scene, region: p[2]! }
  return null
}

export type Way = { kind: 'level'; level: string } | { kind: 'region'; scene: string; region: string } | { kind: 'missing' }
/** 一块通道区域：形状是存档坐标。 */
export interface Passage { region: string; polygons: Polygons; ways: Way[]; /** 写明的高度范围（绝对高度）；没写 = 多高都算。 */ band?: HeightBand }
export interface HeightBand { bottom: number; top: number; /** 正好在顶上算不算在里面。 */ closed: boolean }
/** 这个高度在不在通道里（官方区域也这么判：顶上那一点看 topInclusive）。 */
export const atHeight = (p: Passage, z: number): boolean => !p.band || (z >= p.band.bottom && (z < p.band.top || (p.band.closed && z === p.band.top)))

const levelsIn = (r: Doc): string[] => (Array.isArray(r.levels) ? r.levels.filter((l): l is string => typeof l === 'string') : [])
/** 限知下秘密、藏起来的通道当没有。 */
const concealed = (r: Doc): boolean => r.hidden === true || (isObj(r.flags) && isObj((r.flags as Doc)[MAP_FLAG]) && ((r.flags as Doc)[MAP_FLAG] as Doc).secret === true)

function shapesOf(r: Doc, cell: number): Polygons {
  try { return areaPolygons(Array.isArray(r.shapes) ? r.shapes : [], cell, (x, y) => [x, y]) } catch (e) { console.warn('[trpg-assistant] 通道区域的形状算不出，当没有', r._id, e); return [] }
}

const fin = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
function bandOfRegion(r: Doc): HeightBand | undefined {
  const e = isObj(r.elevation) ? r.elevation : {}, bottom = fin(e.bottom), top = fin(e.top)
  return bottom === null && top === null ? undefined : { bottom: bottom ?? -Infinity, top: top ?? Infinity, closed: e.topInclusive === true }
}

/** 绘图的形状换成区域那套写法（官方绘图：x y 是左上角，绕中心转）。 */
function drawingShape(d: Doc): Doc | null {
  const s = isObj(d.shape) ? d.shape : {}, x = fin(d.x) ?? 0, y = fin(d.y) ?? 0, w = fin(s.width) ?? 0, h = fin(s.height) ?? 0, rotation = fin(d.rotation) ?? 0
  if (s.type === 'r') return { type: 'rectangle', x, y, width: w, height: h, rotation }
  if (s.type === 'e') return { type: 'ellipse', x: x + w / 2, y: y + h / 2, radiusX: w / 2, radiusY: h / 2, rotation }
  if (s.type !== 'p' || !Array.isArray(s.points)) return null
  const a = (rotation * Math.PI) / 180, cx = w / 2, cy = h / 2, points = s.points as number[]
  return { type: 'polygon', points: points.map((_, i) => { const k = i - (i % 2), u = points[k]! - cx, v = points[k + 1]! - cy; return i % 2 ? y + cy + u * Math.sin(a) + v * Math.cos(a) : x + cx + u * Math.cos(a) - v * Math.sin(a) }) }
}
/** 旧 Levels 插件画的楼梯，在这一层能去哪几层。 */
function levelsStairs(s: Doc, level: string, limited: boolean, cell: number): Passage[] {
  const floors = rows(s.levels).map((l) => { const e = isObj(l.elevation) ? l.elevation : {}; return { id: String(l._id), bottom: fin(e.bottom) ?? -Infinity, top: fin(e.top) ?? Infinity } })
  /** 这个高度站在哪一层；交界上归上层。 */
  const floorAt = (z: number): string | null => floors.filter((f) => z >= f.bottom && z <= f.top).sort((a, b) => b.bottom - a.bottom)[0]?.id ?? null
  return rows(s.drawings).flatMap((d): Passage[] => {
    const own = isObj(d.flags) && isObj((d.flags as Doc).levels) ? (d.flags as Doc).levels as Doc : {}, mode = Number(own.drawingMode), bottom = fin(own.rangeBottom), above = fin(own.rangeTop)
    if (![2, 21, 22, 3].includes(mode) || bottom === null || above === null || own.stairLocked === true || (limited && concealed(d))) return []
    const top = above + 1, low = floorAt(bottom), high = floorAt(top), to = new Set<string>()
    if (mode === 3) {
      const stops = String(own.elevatorFloors ?? '').split('|').flatMap((x) => { const z = parseFloat(x.split(',')[0]!), at = Number.isFinite(z) ? floorAt(z) : null; return at ? [at] : [] })
      if (stops.includes(level) || low === level || high === level) for (const id of stops) to.add(id)
    } else {
      if (mode !== 21 && low === level && high) to.add(high)
      if (mode !== 22 && high === level && low) to.add(low)
    }
    to.delete(level)
    const shape = to.size ? drawingShape(d) : null, polygons = shape ? shapesOf({ _id: d._id, shapes: [shape] }, cell) : []
    return polygons.length ? [{ region: String(d._id), polygons, ways: [...to].map((id) => ({ kind: 'level' as const, level: id })), band: { bottom, top, closed: true } }] : []
  })
}

/** 这一层上的通道。 */
export function passagesOf(scene: unknown, level: string | null | undefined, limited: boolean): Passage[] {
  const s = isObj(scene) ? scene : {}, id = String(s._id), grid = isObj(s.grid) ? s.grid : {}, all = rows(s.levels).map((l) => String(l._id))
  const drawn = level && all.length > 1 ? levelsStairs(s, level, limited, Number(grid.size) || 100) : []
  return rows(s.regions).flatMap((r): Passage[] => {
    const on = levelsIn(r)
    if ((level && on.length && !on.includes(level)) || (limited && concealed(r))) return []
    const ways: Way[] = []
    for (const b of rows(r.behaviors)) {
      if (b.disabled === true) continue
      const system = isObj(b.system) ? b.system : {}
      if (b.type === 'changeLevel') for (const to of on.length ? on : all) { if (to !== level && all.includes(to)) ways.push({ kind: 'level', level: to }) }
      if (b.type === 'teleportToken') {
        for (const uuid of [...(Array.isArray(system.destinations) ? system.destinations : []), system.destination]) {
          if (typeof uuid !== 'string' || !uuid) continue
          const to = destinationOf(uuid, id)
          ways.push(to ? { kind: 'region', ...to } : { kind: 'missing' })
        }
      }
    }
    const polygons = ways.length ? shapesOf(r, Number(grid.size) || 100) : []
    const band = bandOfRegion(r)
    return polygons.length ? [{ region: String(r._id), polygons, ways, ...(band ? { band } : {}) }] : []
  }).concat(drawn)
}

/** 在不在里面（挖掉的洞不算）。 */
export function inside(polygons: Polygons, x: number, y: number): boolean {
  const inRing = (ring: ReadonlyArray<readonly number[]>): boolean => {
    let hit = false
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[i]! as [number, number], [bx, by] = ring[j]! as [number, number]
      if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit
    }
    return hit
  }
  return polygons.some(([outer, ...holes]) => !!outer && inRing(outer) && !holes.some(inRing))
}

/** 区域里靠中间的一点：外接框中心在里面就用它；弯的、中间有洞的，取横着切过去最宽那一段的中点。 */
export function middleOf(polygons: Polygons): { x: number; y: number } {
  const ring = (polygons[0]?.[0] ?? []) as ReadonlyArray<readonly number[]>, xs = ring.map((p) => p[0]!), ys = ring.map((p) => p[1]!)
  if (!ring.length) return { x: 0, y: 0 }
  const top = Math.min(...ys), bottom = Math.max(...ys), middle = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (top + bottom) / 2 }
  if (inside(polygons, middle.x, middle.y)) return middle
  let best = { ...middle, width: 0 }
  for (let k = 1; k < 16; k++) {
    // 错开一点点，不正好切在顶点上
    const y = top + ((bottom - top) * (k + 0.013)) / 16, cuts: number[] = []
    for (const r of polygons[0]!) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [ax, ay] = r[i]!, [bx, by] = r[j]!; if ((ay > y) !== (by > y)) cuts.push(((bx - ax) * (y - ay)) / (by - ay) + ax) }
    cuts.sort((a, b) => a - b)
    for (let i = 0; i + 1 < cuts.length; i += 2) { const width = cuts[i + 1]! - cuts[i]!; if (width > best.width) best = { x: (cuts[i]! + cuts[i + 1]!) / 2, y, width } }
  }
  return { x: best.x, y: best.y }
}

/** 对面那块区域：在哪张图哪一层、中间在哪（存档坐标）。图没导入、区域没了 = null。 */
export function landingOf(scenes: ReadonlyArray<unknown>, to: { scene: string; region: string }, prefer: string | null): { scene: Doc; level: string | null; polygons: Polygons } | null {
  const scene = scenes.find((s): s is Doc => isObj(s) && s._id === to.scene), region = scene ? rows(scene.regions).find((r) => r._id === to.region) : undefined
  if (!scene || !region) return null
  const on = levelsIn(region), all = rows(scene.levels).map((l) => String(l._id)), grid = isObj(scene.grid) ? scene.grid : {}
  const level = prefer && on.includes(prefer) ? prefer : on.find((l) => all.includes(l)) ?? (prefer && all.includes(prefer) ? prefer : all[0] ?? null)
  const polygons = shapesOf(region, Number(grid.size) || 100)
  return polygons.length ? { scene, level, polygons } : null
}
