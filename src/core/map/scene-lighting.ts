// 单元 3C §5.1：场景原件事实 → 光影引擎的东西。换算只在这里；半径、锥光、软边、封口用搬来的 Atlas 函数。纯函数，不引 pixi。
import type { SceneLightingFacts } from './scene-view'
import { animationOf } from './light-edits'
import { LIGHTING_QUALITY } from './vendor/atlas-lighting/app/lighting/lightingQuality'
import { worldTexel } from './vendor/atlas-lighting/app/lighting/lightingConstants'
import { srgbToLinear } from './vendor/atlas-lighting/app/lighting/srgb'
import { MAX_LIGHT_ZONES, MAX_ZONE_CORNERS } from './vendor/atlas-lighting/app/lighting/lightZones'
import { sealedWalls, sealWalls } from './vendor/atlas-lighting/app/lighting/sealWalls'
import { sealTolerance } from './vendor/atlas-lighting/app/lighting/lightingConstants'
import { bandOf } from './wall-height'
import type { EngineLight, EngineScene, EngineZone } from './vendor/atlas-lighting/app/pixi/lighting/engine/types'
import type { LightAnimation } from './vendor/atlas-lighting/app/types/lightingTypes'
import type { WallSegment } from './vendor/atlas-lighting/app/types/wallTypes'
import { engineLight } from './vendor/atlas-lighting/app/vision/lightSources'
import { SEES_ALL } from './vendor/atlas-lighting/app/vision/sight'
import { tokenFacing } from './vendor/atlas-lighting/app/vision/visionCone'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)

/** 官方的白天、全暗两种环境色。 */
const DAY = [0xee, 0xee, 0xee], NIGHT = [0x24, 0x24, 0x48]
const hex = (rgb: readonly number[]): string => `#${rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`
const rgbOf = (color: unknown): number[] => { const s = typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color) ? color : '#ffffff'; return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) }
const towards = (from: readonly number[], to: readonly number[], k: number): number[] => from.map((v, i) => v + (to[i]! - v) * k)
const toSrgb = (v: number): number => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)

/** 全局照明开着时环境至少这么亮（照 Atlas 引擎外的官方做法：bright = 全亮，不然 0.35）。 */
const GLOBAL_DIM = 0.35

/**
 * 这个暗度下的环境光：亮度和颜色分开。亮度 = 1 − 暗度（暗度 1 正好是 0）；颜色从白天到夜晚过渡，或用改过的那个颜色。
 * 全局照明在它的暗度区间内开着时至少 GLOBAL_DIM（原件 bright = 1），区间外不起作用。
 */
export function ambientAt(darkness: number, global: SceneLightingFacts['global'], custom?: string): { ambient: number; ambientColor: string } {
  const lit = !!global && darkness >= global.min && darkness <= global.max
  const ambient = lit ? (global!.bright ? 1 : Math.max(1 - darkness, GLOBAL_DIM)) : 1 - darkness
  if (ambient <= 0) return { ambient: 0, ambientColor: '#000000' }
  if (custom) return { ambient, ambientColor: custom }
  let color = towards(DAY, NIGHT, darkness)
  if (lit) color = towards(color, [255, 255, 255], global!.bright ? 1 : 0.25)
  const linear = color.map((v) => srgbToLinear(v / 255)), top = Math.max(...linear)
  return { ambient, ambientColor: hex(linear.map((v) => toSrgb(v / top))) }
}

/** light = 10（地形墙）当普通挡光墙：Atlas 的「过一道挡一道」作者没发布，实测换图慢 5 倍以上。P8-6 做棋子视野时另定。 */
export function wallOf(w: SceneLightingFacts['walls'][number], px: (d: number) => number): WallSegment {
  const d = w.doc, light = num(d.light, 20), sight = num(d.sight, 20), dir = num(d.dir, 0), door = num(d.door, 0)
  const blocks = light && sight ? undefined : light ? 'light' as const : sight ? 'sight' as const : 'movement' as const
  const threshold = isRow(d.threshold) ? num(d.threshold.light, 0) : 0, band = bandOf(d)
  return {
    ...(band ? { band } : {}),
    id: w.id, kind: 'wall', type: door === 1 ? 'door' : door === 2 ? 'secret-door' : 'solid',
    p1: { x: w.c[0], y: w.c[1] }, p2: { x: w.c[2], y: w.c[3] },
    ...(dir === 1 ? { direction: 'right' as const } : dir === 2 ? { direction: 'left' as const } : {}),
    ...(door ? { closed: d.ds !== 1 } : {}),
    ...(blocks ? { blocks } : {}),
    ...((light === 30 || light === 40) && threshold > 0 ? { seeThrough: { near: light === 30, distance: px(threshold) } } : {}),
  }
}

/**
 * 补墙缝要按高度分开补：矮墙拐角补出来的小段只能和矮墙一样高，不然高处的灯也被挡。
 * 没有带高度的墙 = 原来那一套。有的话，每个高度区间只拿那个区间里在的墙补一遍；到处都一样的那几段不带高度。
 */
export function sealedByHeight(walls: readonly WallSegment[], texel: number): readonly WallSegment[] {
  if (!walls.some((w) => w.band)) return sealedWalls(walls, texel)
  const cuts = [-Infinity, ...[...new Set(walls.flatMap((w) => w.band ?? []).filter(Number.isFinite))].sort((a, b) => a - b), Infinity]
  const made = new Map<string, { wall: WallSegment; spans: Array<readonly [number, number]> }>()
  for (let i = 0; i + 1 < cuts.length; i++) {
    const lo = cuts[i]!, hi = cuts[i + 1]!, active = walls.filter((w) => !w.band || (lo >= w.band[0] && lo < w.band[1]))
    for (const b of sealWalls(active, sealTolerance(texel)).slice(active.length)) {
      const key = `${b.id}|${b.p1.x},${b.p1.y},${b.p2.x},${b.p2.y}|${b.blocks ?? ''}|${b.limited ? 1 : 0}`, had = made.get(key)
      if (had) had.spans.push([lo, hi])
      else made.set(key, { wall: b, spans: [[lo, hi]] })
    }
  }
  const bridges = [...made.values()].flatMap(({ wall, spans }) => (spans.length === cuts.length - 1 ? [wall] : spans.map(([lo, hi]) => ({ ...wall, id: `${wall.id}@${lo}`, band: [lo, hi] as const }))))
  return [...walls, ...bridges] as WallSegment[]
}

function lightOf(l: SceneLightingFacts['lights'][number], facts: SceneLightingFacts): EngineLight {
  const config = isRow(l.doc.config) ? l.doc.config : {}
  const angle = num(config.angle, 360), e = 2 * num(config.luminosity, 0.5) - 1
  const z = num(l.doc.elevation, 0)
  const made = engineLight({
    key: `light:${l.id}`, x: l.x, y: l.y, rotation: tokenFacing(num(l.doc.rotation, 0)),
    emission: {
      bright: num(config.bright, 0), dim: num(config.dim, 0),
      color: hex(towards([255, 255, 255], rgbOf(config.color), Math.max(0, Math.min(1, num(config.alpha, 0.5) * 2)))),
      intensity: Math.max(0, e < 0 ? 1 + e : 1 + e / 2),
      animation: animationOf(l.doc) as LightAnimation,
      ...(angle > 0 && angle < 360 ? { angle } : {}),
      ...(config.negative === true ? { darkness: true } : {}),
      ...(typeof config.priority === 'number' ? { priority: config.priority } : {}),
    },
  }, { unitDistance: facts.unit, cellSize: facts.cell })
  const lifted = z ? { ...made, z } : made
  if (l.doc.walls !== false) return lifted
  // 不受墙挡：追踪画法跳过追踪；流畅画法要一个圆形的照射范围
  return { ...lifted, noWalls: true, area: Array.from({ length: 64 }, (_, i) => ({ x: l.x + made.dim * Math.cos((i / 64) * 2 * Math.PI), y: l.y + made.dim * Math.sin((i / 64) * 2 * Math.PI) })) }
}

/** 一圈点换成引擎收的样子：去掉和起点重合的尾点，超过上限就抽稀。 */
function corners(ring: ReadonlyArray<readonly [number, number]>): { x: number; y: number }[] {
  const last = ring.length - 1, open = last > 0 && ring[0]![0] === ring[last]![0] && ring[0]![1] === ring[last]![1] ? ring.slice(0, last) : ring
  const kept = open.length <= MAX_ZONE_CORNERS ? open : Array.from({ length: MAX_ZONE_CORNERS }, (_, i) => open[Math.floor((i * open.length) / MAX_ZONE_CORNERS)]!)
  return kept.map(([x, y]) => ({ x, y }))
}

/** 要不要叠颜色层：追踪画法、有光影层（lights 非空）、其中有真发光又带颜色的灯。 */
export function hasTint(quality: keyof typeof LIGHTING_QUALITY, lights: readonly EngineLight[] | null): boolean {
  return LIGHTING_QUALITY[quality].picture !== 'polygons' && !!lights?.some((l) => !l.darkness && l.intensity > 0 && Math.max(l.bright, l.dim) > 0 && Math.max(...l.color) > Math.min(...l.color))
}

export interface LightingScene extends EngineScene { /** 超上限被简化的地方（记进诊断）。 */ notes: string[] }

/** 上一次的墙：墙的内容没变就交回同一份（几千段墙补缝要几十毫秒，光影每次更新都会来问）。 */
let kept: { from: SceneLightingFacts['walls']; size: string; walls: readonly WallSegment[] } | null = null
function engineWalls(facts: SceneLightingFacts, px: (d: number) => number): readonly WallSegment[] {
  const size = `${facts.width}|${facts.height}|${facts.cell}|${facts.unit}`, was = kept
  if (was && was.size === size && was.from.length === facts.walls.length && facts.walls.every((w, i) => { const o = was.from[i]!; return w === o || (w.id === o.id && w.doc === o.doc && w.c.every((n, k) => n === o.c[k])) })) return was.walls
  const walls = sealedByHeight(facts.walls.map((w) => wallOf(w, px)), worldTexel({ width: facts.width, height: facts.height }))
  kept = { from: facts.walls, size, walls }
  return walls
}
/** noWalls：只要明暗和灯（视野那头自己记着墙，不用在这里再算一份）。 */
export function toEngineScene(facts: SceneLightingFacts, noWalls = false): LightingScene {
  const bounds = { width: facts.width, height: facts.height }, px = (d: number): number => (d * facts.cell) / facts.unit
  const whole = ambientAt(facts.darkness, facts.global, facts.ambientColor), zones: EngineZone[] = [], notes: string[] = []
  const d = facts.darkness
  for (const zone of facts.zones) {
    const m = zone.modifier, at = zone.mode === 1 ? d * (1 - m) : zone.mode === 2 ? 1 - (1 - d) * (1 - m) : m
    const light = ambientAt(Math.max(0, Math.min(1, at)), facts.global, facts.ambientColor)
    for (const [outer, ...holes] of zone.polygons) {
      for (const [ring, level] of [[outer, light], ...holes.map((h) => [h, whole] as const)] as const) {
        if (!ring || ring.length < 3) continue
        if (ring.length > MAX_ZONE_CORNERS + 1) notes.push(`局部明暗的一块有 ${ring.length} 个角，抽稀到 ${MAX_ZONE_CORNERS}`)
        zones.push({ polygon: corners(ring), ...level, soft: facts.cell / 2 })
      }
    }
  }
  if (zones.length > MAX_LIGHT_ZONES) notes.push(`局部明暗有 ${zones.length} 块，只画前 ${MAX_LIGHT_ZONES} 块`)
  return {
    bounds, albedo: null,
    walls: noWalls ? [] : engineWalls(facts, px),
    lights: facts.lights.map((l) => lightOf(l, facts)),
    sight: SEES_ALL, sightRadius: facts.cell / 2, cellSize: facts.cell,
    ...whole,
    ...(zones.length ? { zones: zones.slice(0, MAX_LIGHT_ZONES) } : {}),
    notes,
  }
}
