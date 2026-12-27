// 作者只把墙、灯、区域写在玩家版上的图：主图空着的那一项照作者的 mapParent 换算过来（导入和补墙共用这一处）。
//   换算是作者导入器「主图墙 → 玩家版」那段（UtilEntityMap.getScaledOffsetPointsFromExistingScene）反着走：
//   玩家版图片点 =（场景点 − 玩家版底图左上角）÷ 玩家版 grid.scale；主图图片点 = 它 × mapParent 缩放 + 平移；主图场景点 = 它 × 主图 grid.scale + 主图底图左上角。
//   底图左上角用场景自己的（留边、偏移都在里面，scene-frame.ts）。灯的范围是现实距离，不跟着缩放。
import { authorMapKey } from '../../library/map-identity'
import { MAP_FLAG } from './data'
import { playerImageTransform } from './player-fit'
import { sceneRectOf } from './scene-frame'

type Row = Record<string, unknown>
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const list = (v: unknown): Row[] => (Array.isArray(v) ? (v as Row[]) : [])
const FIELDS = ['walls', 'lights', 'regions'] as const

type Field = (typeof FIELDS)[number]
interface Author { key: string; main: string | null; link: Row; scale: number; own: Record<Field, boolean> }

const indexed = new WeakMap<object, Map<string, Author>>()
/** 整本书里每张图的换算事实；同一份书只扫一次。 */
function authorImages(data: unknown): Map<string, Author> {
  const had = object(data) || Array.isArray(data) ? indexed.get(data as object) : undefined
  if (had) return had
  const out = new Map<string, Author>()
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) { for (const x of v) walk(x); return }
    if (!object(v)) return
    if (v.type === 'image' && (v.imageType === 'map' || v.imageType === 'mapPlayer')) {
      const key = authorMapKey(v), link = object(v.mapParent) ? v.mapParent : {}
      const root = object(v.foundrySceneRoot) ? v.foundrySceneRoot : {}
      const written = (field: Field, side: string): boolean => list(root[field]).length > 0 || list(v[side]).length > 0
      const own = { walls: written('walls', 'foundrySceneWalls'), lights: written('lights', 'foundrySceneLights'), regions: written('regions', 'foundrySceneRegions') }
      if (key && !out.has(key)) out.set(key, { key, main: v.imageType === 'mapPlayer' ? authorMapKey(link) : null, link, scale: num(object(v.grid) ? v.grid.scale : null) ?? 1, own })
    }
    for (const x of Object.values(v)) walk(x)
  }
  walk(data)
  if (object(data) || Array.isArray(data)) indexed.set(data as object, out)
  return out
}

/** 要这些图时还得顺带取的玩家版：墙、灯分开看，它写着而主图没写的那一样要换算。取回来只为换算，不当成用户要的图。 */
export function wallPlayers(data: unknown, maps: readonly string[]): string[] {
  const all = authorImages(data), want = new Set(maps)
  return [...all.values()].filter((p) => !!p.main && want.has(p.main) && !want.has(p.key) && FIELDS.some((f) => p.own[f] && !all.get(p.main!)?.own[f])).map((p) => p.key)
}

const flagOf = (s: Row): { map?: unknown; imageType?: unknown; parentMap?: unknown } =>
  ((s.flags as Record<string, { libraryMap?: Row }> | undefined)?.[MAP_FLAG]?.libraryMap) ?? {}

/** 玩家版场景点 → 主图场景点。没有对齐依据 = null。 */
function toMain(main: Row, player: Row, m: Author, p: Author): ((x: number, y: number) => [number, number]) | null {
  const a = sceneRectOf(player), b = sceneRectOf(main)
  if (!a.width || !a.height || !b.width || !b.height) return null
  if (!(p.scale > 0) || !(m.scale > 0)) return null
  const from = { w: a.width / p.scale, h: a.height / p.scale }, to = { w: b.width / m.scale, h: b.height / m.scale }
  const t = playerImageTransform(p.link, from, to)
  // 作者什么都没写：两张图一样大才能原样搬
  if (!t || (!t.said && (Math.abs(from.w - to.w) > 1 || Math.abs(from.h - to.h) > 1))) return null
  return (x, y) => [
    Math.round((((x - a.x) / p.scale) * t.sx + t.ox) * m.scale + b.x),
    Math.round((((y - a.y) / p.scale) * t.sy + t.oy) * m.scale + b.y),
  ]
}

type Move = (x: number, y: number) => [number, number]
/** 区域照作者换区域的做法（DataConverterMapSideDataWrapperRegions）：矩形、椭圆换两个角，多边形逐点换。作者没写的形状不猜 = null。 */
function moveRegion(r: Row, move: Move): Row | null {
  const shapes = list(r.shapes).map((s): Row | null => {
    const x = num(s.x) ?? 0, y = num(s.y) ?? 0
    if (s.type === 'rectangle' || s.type === 'ellipse') {
      const [w, h] = s.type === 'rectangle' ? ['width', 'height'] as const : ['radiusX', 'radiusY'] as const
      const [x0, y0] = move(x, y), [x1, y1] = move(x + (num(s[w]) ?? 0), y + (num(s[h]) ?? 0))
      return { ...s, x: x0, y: y0, [w]: x1 - x0, [h]: y1 - y0 }
    }
    if (s.type !== 'polygon' || !Array.isArray(s.points)) return null
    const points = s.points as number[]
    return { ...s, points: points.flatMap((v, i) => (i % 2 ? [] : move(v, points[i + 1]!))) }
  })
  return shapes.some((s) => !s) ? null : { ...r, shapes }
}

export interface PlayerWalls {
  /** 主图身份 → 换算好的墙 / 灯 / 区域（只有主图那一项空着、玩家版有的）。 */
  fill: Map<string, Partial<Record<Field, Row[]>>>
  /** 玩家版有墙、灯或区域、没有换算依据、没放上的主图名字。 */
  unaligned: string[]
}

/** scenes = 作者导入出来的场景（带 libraryMap 身份），主图和玩家版混在一起。 */
export function playerWalls(scenes: readonly Row[], data: unknown): PlayerWalls {
  const all = authorImages(data), out: PlayerWalls = { fill: new Map(), unaligned: [] }
  for (const main of scenes) {
    const key = flagOf(main).map
    if (typeof key !== 'string' || flagOf(main).imageType === 'mapPlayer') continue
    const m = all.get(key), players = scenes.filter((s) => flagOf(s).imageType === 'mapPlayer' && flagOf(s).parentMap === key)
    if (!m) continue
    for (const field of FIELDS) {
      if (list(main[field]).length) continue
      for (const player of players) {
        const from = list(player[field]), p = all.get(String(flagOf(player).map))
        if (!from.length || !p) continue
        const move = toMain(main, player, m, p)
        const rows = move && from.map((r): Row | null => {
          if (field === 'regions') return moveRegion(r, move)
          if (field === 'walls') { const [x0, y0, x1, y1] = r.c as number[]; return { ...r, c: [...move(x0!, y0!), ...move(x1!, y1!)] } }
          const [x, y] = move(r.x as number, r.y as number)
          return { ...r, x, y }
        })
        if (!rows || rows.some((r) => !r)) { if (!out.unaligned.includes(String(main.name ?? key))) out.unaligned.push(String(main.name ?? key)); continue }
        out.fill.set(key, { ...out.fill.get(key), [field]: rows as Row[] })
        break
      }
    }
  }
  return out
}
