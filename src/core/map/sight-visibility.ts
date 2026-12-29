// 视野只算一份（6C-2 §2）：画面、关掉光影后的遮盖、棋子看不看得见，都问这里。纯函数，不碰 store、DOM、Pixi。
//   射线和光照判断全用仓内 Atlas（sight.ts / perception.ts / lightLevels.ts）；墙、灯、昼夜、明暗区的换算和光影画面是同一份（scene-lighting.ts）。
import type { SceneLightingFacts } from './scene-view'
import { sealedByHeight, toEngineScene, wallOf } from './scene-lighting'
import { feetIn } from './wall-height'
import type { ExploreSpec } from './sight-types'
import { sightSources, computeSight, SightCache, type AmbientLight, type LightReach, type Sight, type SightRegion } from './vendor/atlas-lighting/app/vision/sight'
import { lightReach } from './vendor/atlas-lighting/app/vision/sight'
import { perceive, type Perception, type PerceivedTarget } from './vendor/atlas-lighting/app/vision/perception'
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

export interface View {
  bounds: { width: number; height: number }
  sight: Sight
  ambient: AmbientLight
  lights: LightReach[]
  /** 这一点（画布坐标）看不看得见、怎么看见的。 */
  at(point: { x: number; y: number }, target?: PerceivedTarget): Perception
  /** 看得到地图的那些范围；dark = 不靠光也看得见。关掉光影时照这个盖黑。 */
  areas: Array<{ polygon: SightRegion['polygon']; dark: boolean }>
}

/** 能看多远（像素，Infinity = 不限）；ignoreLight = 大比例图只看距离和墙。 */
export interface Reach { px: number; ignoreLight: boolean }

const isSightWall = (d: Record<string, unknown>): boolean => (typeof d.sight === 'number' ? d.sight : 20) > 0
/** 迷雾开没开的默认值：有挡视线的墙的图开。 */
export const fogByDefault = (facts: SceneLightingFacts): boolean => facts.walls.some((w) => isSightWall(w.doc))

/** 这张图（当前层）能看多远。units = 场景的长度单位。 */
export function reachOf(facts: SceneLightingFacts, units: unknown, explore: ExploreSpec | null | undefined): Reach {
  const unit = String(units ?? '').trim().toLowerCase(), miles = /^(mi|miles?|英里)$/.test(unit), km = /^(km|kilometers?|kilometres?|公里|千米)$/.test(unit)
  const cellFeet = explore ? feetIn(explore.reach.farCellFt, unit) : null
  const big = miles || km || !unit || !explore || cellFeet === null || facts.unit >= cellFeet
  if (fogByDefault(facts)) return { px: Infinity, ignoreLight: false }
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
  private byKey = new Map<string, readonly WallSegment[]>()
  private all: readonly WallSegment[] = []

  /** 这个眼高、这个位置看到的墙：高度够不着的不算；远处的地形墙当实墙。 */
  wallsFor(facts: SceneLightingFacts, viewer: { x: number; y: number; eye: number }): readonly WallSegment[] {
    if (this.walls !== facts.walls) {
      this.walls = facts.walls; this.byKey.clear()
      const px = (d: number): number => (d * facts.cell) / facts.unit
      const made = facts.walls.map((w) => { const wall = wallOf(w, px); return w.doc.sight === 10 ? { ...wall, limited: true } : wall })
      this.all = sealedByHeight(made, worldTexel({ width: facts.width, height: facts.height }))
    }
    const limited = this.all.some((w) => w.limited), banded = this.all.some((w) => w.band)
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
  const scene = toEngineScene(facts)
  const ambient: AmbientLight = reach.ignoreLight ? { ambient: 1 } : { ambient: scene.ambient ?? 1, ...(scene.zones?.length ? { zones: scene.zones.map((z) => ({ polygon: z.polygon, ambient: z.ambient })) } : {}) }
  const lights: LightReach[] = reach.ignoreLight ? [] : scene.lights.map((l) => {
    const kind = { ...(l.darkness ? { darkness: true } : {}), ...(l.priority !== undefined ? { priority: l.priority } : {}), ...(l.cone ? { cone: l.cone } : {}) }
    return l.noWalls && l.area ? { origin: { x: l.x, y: l.y }, bright: l.bright, dim: l.dim, polygon: l.area, ...kind }
      : lightReach({ x: l.x, y: l.y }, l.dim, cache.wallsFor(facts, { x: l.x, y: l.y, eye: l.z ?? 0 }), l.bright, kind)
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
