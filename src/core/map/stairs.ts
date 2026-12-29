// 楼梯和通道（6C-1 §7）：只读官方区域行为 changeLevel / teleportToken，不改原件。纯函数。
//   changeLevel：这块区域列着的几层之间换（没写层 = 所有层）。teleportToken：destinations（或旧的 destination）指向另一块区域。
//   旧 Levels 插件画的楼梯（drawings 上的 flags.levels）不在这里认。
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
export interface Passage { region: string; polygons: Polygons; ways: Way[] }

const levelsIn = (r: Doc): string[] => (Array.isArray(r.levels) ? r.levels.filter((l): l is string => typeof l === 'string') : [])
/** 限知下秘密、藏起来的通道当没有。 */
const concealed = (r: Doc): boolean => r.hidden === true || (isObj(r.flags) && isObj((r.flags as Doc)[MAP_FLAG]) && ((r.flags as Doc)[MAP_FLAG] as Doc).secret === true)

function shapesOf(r: Doc, cell: number): Polygons {
  try { return areaPolygons(Array.isArray(r.shapes) ? r.shapes : [], cell, (x, y) => [x, y]) } catch (e) { console.warn('[trpg-assistant] 通道区域的形状算不出，当没有', r._id, e); return [] }
}

/** 这一层上的通道。 */
export function passagesOf(scene: unknown, level: string | null | undefined, limited: boolean): Passage[] {
  const s = isObj(scene) ? scene : {}, id = String(s._id), grid = isObj(s.grid) ? s.grid : {}, all = rows(s.levels).map((l) => String(l._id))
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
    return polygons.length ? [{ region: String(r._id), polygons, ways }] : []
  })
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

/** 区域中间那一点（第一块外圈的外接框中心）。 */
export function middleOf(polygons: Polygons): { x: number; y: number } {
  const ring = (polygons[0]?.[0] ?? []) as ReadonlyArray<readonly number[]>, xs = ring.map((p) => p[0]!), ys = ring.map((p) => p[1]!)
  return ring.length ? { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 } : { x: 0, y: 0 }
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
