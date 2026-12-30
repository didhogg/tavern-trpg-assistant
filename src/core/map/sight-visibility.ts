// 视野只算一份（6C-2 §2）：画面、关掉光影后的遮盖、棋子看不看得见，都问这里。纯函数，不碰 store、DOM、Pixi。
//   射线和光照判断全用仓内 Atlas（sight.ts / perception.ts / lightLevels.ts）；墙、灯、昼夜、明暗区的换算和光影画面是同一份（scene-lighting.ts）。
import type { SceneSightMask } from './sight-types'
import type { SceneLightingFacts } from './scene-view'
import { sealedByHeight, toEngineScene, wallOf } from './scene-lighting'
import { feetIn } from './wall-height'
import { MAP_FLAG } from './data'
import type { ExploreSpec } from './sight-types'
import { sightSources, computeSight, SightCache, type AmbientLight, type LightReach, type LightReachKind, type Sight } from './vendor/atlas-lighting/app/vision/sight'
import { lightReach } from './vendor/atlas-lighting/app/vision/sight'
import { perceive } from './vendor/atlas-lighting/app/vision/perception'
import { lightLevelAt } from './vendor/atlas-lighting/app/vision/lightLevels'
import { showsMap } from './vendor/atlas-lighting/app/gameSystems/senseRules'
import { worldTexel } from './vendor/atlas-lighting/app/lighting/lightingConstants'
import type { SenseDefinition, TokenSense } from './vendor/atlas-lighting/app/types/senseTypes'
import type { TokenEntity } from './vendor/atlas-lighting/app/types'
import type { ConditionDefinition } from './vendor/atlas-lighting/app/types/collectionSettingsTypes'
import type { WallSegment } from './vendor/atlas-lighting/app/types/wallTypes'

/** 一个在看的：位置是画布像素，eye = 眼睛的绝对高度（场景单位）。 */
export interface Viewer {
  id: string; x: number; y: number; eye: number
  senses: readonly TokenSense[]
  /** 普通视觉看多远（场景单位）：不写 = 不限，0 = 没有。 */
  sight?: number
  /** 视野角和朝向（官方 sight.angle、rotation）；不写 = 四周。 */
  angle?: number; rotation?: number
  blinded?: boolean
  /** 占几格。 */
  size?: number
}

export interface ViewInput {
  facts: SceneLightingFacts
  viewers: readonly Viewer[]
  definitions: readonly SenseDefinition[]
  reach: Reach
}

export interface View extends SceneSightMask {
  sight: Sight
  ambient: AmbientLight
  lights: LightReach[]
}

/** 能看多远（像素，Infinity = 不限）；ignoreLight = 大比例图只看距离和墙。 */
export interface Reach { px: number; ignoreLight: boolean }

const isSightWall = (d: Record<string, unknown>): boolean => (typeof d.sight === 'number' ? d.sight : 20) > 0
const hasSightWalls = (facts: SceneLightingFacts): boolean => facts.walls.some((w) => isSightWall(w.doc))
type SceneRow = { walls?: unknown; flags?: unknown }
const mineOf = (s: SceneRow): { fog?: unknown } => ((s.flags as Record<string, { fog?: unknown } | undefined> | undefined)?.[MAP_FLAG] ?? {})
/** 没人改过时，这张图这一层的迷雾开不开：有挡视线的墙就开。墙从哪来不问：导入的和自己画的是同一种数据。level 空 = 随便哪一层。 */
export function fogDefaultOf(scene: SceneRow | null | undefined, level: string | null): boolean {
  return ((scene?.walls ?? []) as Array<Record<string, unknown>>).some((w) => isSightWall(w) && (!level || !Array.isArray(w.levels) || !w.levels.length || w.levels.includes(level)))
}
/** 迷雾开没开：画面、名单、搜索、楼梯名、浮层都只问这一个。 */
export function fogOn(scene: SceneRow | null | undefined, level: string | null): boolean {
  const set = scene ? mineOf(scene).fog : undefined
  return typeof set === 'boolean' ? set : fogDefaultOf(scene, level)
}

/** 用户改过的“看多远”：场景单位的数，或图宽的百分比（没校准网格时定的；以后校准了也还是那么大），或不限。 */
export type ReachSet = number | 'any' | `${number}%`
/** 这张图（当前层）能看多远。units = 场景的长度单位；scaled = 网格校准过。 */
export function reachOf(facts: SceneLightingFacts, units: unknown, explore: ExploreSpec | null | undefined, set?: ReachSet, scaled = true): Reach {
  const known = defaultReach(facts, units, explore)
  // 网格没校准：一格多少尺说不准，默认按图宽的 8%
  const usual = scaled || !Number.isFinite(known.px) ? known : { ...known, px: facts.width * 0.08 }
  if (set === undefined) return usual
  if (set === 'any') return { px: Infinity, ignoreLight: usual.ignoreLight }
  if (typeof set === 'string') return { px: (facts.width * parseFloat(set)) / 100, ignoreLight: usual.ignoreLight }
  // 这张图自己定的距离：按场景单位写；没比例尺的图写的是图宽的百分比。看不看光照旧按图的尺度
  return { px: String(units ?? '').trim() ? (set / facts.unit) * facts.cell : (facts.width * set) / 100, ignoreLight: usual.ignoreLight }
}
function defaultReach(facts: SceneLightingFacts, units: unknown, explore: ExploreSpec | null | undefined): Reach {
  const unit = String(units ?? '').trim().toLowerCase(), miles = /^(mi|miles?|英里)$/.test(unit), km = /^(km|kilometers?|kilometres?|公里|千米)$/.test(unit)
  const cellFeet = explore ? feetIn(explore.reach.farCellFt, unit) : null
  const big = miles || km || !unit || !explore || cellFeet === null || facts.unit >= cellFeet
  if (hasSightWalls(facts)) return { px: Infinity, ignoreLight: false }
  if (!explore || !unit) return { px: facts.width * 0.08, ignoreLight: true }
  const px = (distance: number): number => (distance / facts.unit) * facts.cell
  if (miles || km) return { px: Math.max(facts.cell, px(explore.reach.outdoorMiles * (km ? 1.609344 : 1))), ignoreLight: true }
  const indoor = feetIn(explore.reach.indoorFt, unit)
  if (indoor === null) return { px: facts.width * 0.08, ignoreLight: true }
  return big ? { px: explore.reach.farCells * facts.cell, ignoreLight: true } : { px: px(indoor), ignoreLight: false }
}

/** 地形墙只在这么远以内按“看得见它、看不穿后面”算，更远当实墙（算得快）。尺。 */
const LIMITED_FT = 60

/** 每张图一个：墙和各人的视野都记着，只重算动了的。 */
export class ViewCache {
  readonly sight = new SightCache()
  private walls: SceneLightingFacts['walls'] | null = null
  private size = ''
  private byKey = new Map<string, readonly WallSegment[]>()
  private all: readonly WallSegment[] = []
  private solid: readonly WallSegment[] = []
  private reaches = new Map<string, LightReach>()
  /** 有没有带高度的墙、地形墙：换墙时看一次，不每盏灯都把几千段墙翻一遍。 */
  private banded = false
  private limited = false

  /** 每次算之前交一次：墙的内容没变就接着用（每走一步存档都给新的数组，只比是不是同一个会全部重算）。 */
  use(facts: SceneLightingFacts): void {
    const size = `${facts.width}|${facts.height}|${facts.cell}|${facts.unit}`
    if (this.walls && size === this.size && sameWalls(this.walls, facts.walls)) { this.walls = facts.walls; return }
    this.walls = facts.walls; this.size = size; this.byKey.clear(); this.reaches.clear()
    const px = (d: number): number => (d * facts.cell) / facts.unit, seal = (list: WallSegment[]): readonly WallSegment[] => sealedByHeight(list, worldTexel({ width: facts.width, height: facts.height }))
    this.solid = seal(facts.walls.map((w) => wallOf(w, px)))
    this.all = facts.walls.some((w) => w.doc.sight === 10) ? seal(facts.walls.map((w) => { const wall = wallOf(w, px); return w.doc.sight === 10 ? { ...wall, limited: true } : wall })) : this.solid
    this.banded = this.solid.some((w) => w.band); this.limited = this.all.some((w) => w.limited)
  }

  /** 一盏灯照到哪：灯没动、墙没改就用上次的。和光影画面一样，地形墙当实墙。 */
  reachOf(l: { x: number; y: number; z?: number; bright: number; dim: number }, kind: LightReachKind): LightReach {
    const key = JSON.stringify([l.x, l.y, l.z ?? 0, l.bright, l.dim, kind]), banded = this.banded, eye = l.z ?? 0
    let got = this.reaches.get(key)
    if (!got) {
      if (this.reaches.size > 1024) this.reaches.clear()
      this.reaches.set(key, got = lightReach({ x: l.x, y: l.y }, l.dim, banded ? this.solid.filter((w) => !w.band || (eye >= w.band[0] && eye < w.band[1])) : this.solid, l.bright, kind))
    }
    return got
  }

  /** 这个眼高、这个位置看到的墙：高度够不着的不算；远处的地形墙当实墙。 */
  wallsFor(facts: SceneLightingFacts, viewer: { x: number; y: number; eye: number }): readonly WallSegment[] {
    const { limited, banded } = this
    const key = `${banded ? viewer.eye : ''}|${limited ? `${viewer.x},${viewer.y}` : ''}`
    let got = this.byKey.get(key)
    if (!got) {
      const near = (LIMITED_FT * facts.cell) / facts.unit
      got = !banded && !limited ? this.all : this.all.filter((w) => !w.band || (viewer.eye >= w.band[0] && viewer.eye < w.band[1]))
        .map((w) => (w.limited && distanceTo(viewer, w) > near ? { ...w, limited: false } : w))
      if (this.byKey.size > 64) this.byKey.clear()
      this.byKey.set(key, got)
    }
    return got
  }
}
export function sameWalls(a: SceneLightingFacts['walls'], b: SceneLightingFacts['walls']): boolean {
  return a === b || (a.length === b.length && a.every((w, i) => { const o = b[i]!; return w.id === o.id && w.c.every((n, j) => n === o.c[j]) && (w.doc === o.doc || JSON.stringify(w.doc) === JSON.stringify(o.doc)) }))
}
function distanceTo(p: { x: number; y: number }, w: WallSegment): number {
  const dx = w.p2.x - w.p1.x, dy = w.p2.y - w.p1.y, t = Math.max(0, Math.min(1, ((p.x - w.p1.x) * dx + (p.y - w.p1.y) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(p.x - w.p1.x - t * dx, p.y - w.p1.y - t * dy)
}

// 只有失明要引擎收走眼睛；别的状态由调用方作为目标的样子交进来
const CONDITIONS = [{ id: 'blinded', effect: 'blinded' }] as unknown as ConditionDefinition[]

/** 限知下的视野。没有在看的 = 什么都看不见（NO_SIGHT）。 */
export function computeView(input: ViewInput, cache: ViewCache = new ViewCache()): View {
  const { facts, viewers, definitions, reach } = input, bounds = { width: facts.width, height: facts.height }
  const scale = { unitDistance: facts.unit, cellSize: facts.cell }
  cache.use(facts)
  const scene = toEngineScene(facts, true)
  const ambient: AmbientLight = reach.ignoreLight ? { ambient: 1 } : { ambient: scene.ambient ?? 1, ...(scene.zones?.length ? { zones: scene.zones.map((z) => ({ polygon: z.polygon, ambient: z.ambient })) } : {}) }
  const lights: LightReach[] = reach.ignoreLight ? [] : scene.lights.map((l) => {
    const kind = { ...(l.darkness ? { darkness: true } : {}), ...(l.priority !== undefined ? { priority: l.priority } : {}), ...(l.cone ? { cone: l.cone } : {}) }
    return l.noWalls && l.area ? { origin: { x: l.x, y: l.y }, bright: l.bright, dim: l.dim, polygon: l.area, ...kind }
      : cache.reachOf(l, kind)
  })
  const limit = (px: number): number => Math.min(px, reach.px), units = (px: number): number => (px * facts.unit) / facts.cell
  const sources = viewers.flatMap((v) => {
    const range = v.sight === undefined ? reach.px : limit((v.sight * facts.cell) / facts.unit)
    const token = { id: v.id, x: v.x, y: v.y, rotation: v.rotation ?? 0, size: v.size ?? 1, vision: { enabled: true, angle: v.angle ?? 360 }, conditions: v.blinded ? ['blinded'] : [] } as unknown as TokenEntity
    const [source] = sightSources({ [v.id]: token }, scale, bounds, {
      definitions, conditions: CONDITIONS,
      visionOf: () => ({ senses: v.senses, ...(Number.isFinite(range) ? { sightRange: units(range) } : {}) }),
    })
    // 感官在探索距离以外也不生效
    return source ? [{ ...source, senses: source.senses.map((s) => ({ ...s, range: limit(s.range) })) }] : []
  })
  cache.sight.retain(new Set(sources.map((s) => s.tokenId)))
  const sight: Sight = { all: false, regions: sources.flatMap((s) => { const v = viewers.find((x) => x.id === s.tokenId)!; return computeSight([s], cache.wallsFor(facts, v), cache.sight, true).regions }) }
  return {
    bounds, sight, ambient, lights,
    at: (point, target) => perceive(point, sight, () => lightLevelAt(point, ambient, lights), target),
    areas: sight.regions.filter((r) => showsMap(r.sense)).map((r) => ({ polygon: r.polygon, dark: r.sense.sees.dark !== 'none' })),
  }
}
