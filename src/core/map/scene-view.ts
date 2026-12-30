// 一张图的一层现在看得见什么（单元 3A §5.1）：归层、版本、秘密、头顶、分类和各处用途只在这里算一次。纯函数。
//   sceneThings = 整张图唯一的一份名单（叫什么、秘密、限知、编号、图钉名都在这里定）；sceneView 在它上面按楼层、版本、勾选过滤。
//   左栏、画布、附近、搜索、笔记树、关联、右栏都问这两个，不各自认对象。限知下看不到的东西不在名单里。
//   坐标 = 插件画布坐标（官方场景坐标减去参照层底图左上角，只减一次）。
import { envState } from './scene-environment'
import { groundOf } from './elevation'
import { artRotation } from './facing'
import { tokenLook } from './token-look'
import { tokenFootprint } from './space-place'
import { gridOf } from './grid'
import { shownTokenName } from './token-data'
import type { PointIcon } from './point-icon'
import { isFoundryIcon } from '../assets/builtin/foundry-icons'
import { DOC_GEOMETRY } from './content/doc-geometry'
import { applyLegacyDoc, type LegacyEditOf } from './content/legacy-objects'
import { MAP_FLAG } from './data'
import { OBJECT_KEYS } from './objects'
import { areaPolygons, type Polygons } from './region-shapes'
import { levelPicture, sceneRectOf, sceneTilesOf, type SceneTile } from './scene-frame'
import { foregroundElevation } from './tile-edit'
import { currentVersionOf, shownBackgroundOf } from './versions'
import type { LevelData } from './data'
import { asSeen, blockedSide, WALL_SUB_NAMES, wallKind, wallProps, wallSub, type WallSub } from './wall-props'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])
const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const own = (x: Row): Row => { const f = isRow(x.flags) ? x.flags[MAP_FLAG] : undefined; return isRow(f) ? f : {} }

export type ViewCategory = 'door' | 'window' | 'secret' | 'token' | 'tile' | 'pin' | 'drawing' | 'wall' | 'light' | 'sound' | 'region' | 'head'
/** 左栏的分类次序、名字、默认开不开（设计 §2）。 */
export const VIEW_CATEGORIES: ReadonlyArray<{ id: ViewCategory; label: string; on: boolean }> = [
  { id: 'door', label: '门', on: true }, { id: 'window', label: '窗', on: false }, { id: 'secret', label: '暗门', on: true }, { id: 'token', label: '棋子', on: true },
  { id: 'tile', label: '图块', on: true }, { id: 'pin', label: '图钉', on: true }, { id: 'drawing', label: '绘图', on: true }, { id: 'wall', label: '墙', on: false },
  { id: 'light', label: '光源', on: false }, { id: 'sound', label: '声音', on: false }, { id: 'region', label: '区域', on: false }, { id: 'head', label: '头顶', on: false },
]
const DEFAULT_ON = new Set(VIEW_CATEGORIES.filter((c) => c.on).map((c) => c.id))

export type ViewShape =
  | { type: 'segment'; c: [number, number, number, number] }
  | { type: 'point'; x: number; y: number }
  | { type: 'rect'; x: number; y: number; width: number; height: number; rotation: number }
  | { type: 'area'; polygons: Polygons }
  | { type: 'path'; points: Array<[number, number]> }
  | { type: 'picture' }
/** 绘图原件写的外观（线宽、字号是场景像素）。 */
export interface DrawingPaint { stroke: string; strokeWidth: number; strokeAlpha: number; fill: string | null; fillAlpha: number; text?: string; size: number; textColor: string; textAlpha: number; font?: string; /** 文字框：中心、宽、顺时针度数。 */ box?: { x: number; y: number; width: number; rotation: number } }

/** 棋子的框：只有插件记了外观、或没有贴图的棋子才有；导入原件自带贴图的照原样画。 */
export interface TokenFace { ring: string | null; back: string | null; shape: 'round' | 'square' | 'none'; view?: { x: number; y: number; scale: number } }
export interface ViewItem {
  /** `集合:编号`。改分类、改名、换楼层都不变。 */
  key: string
  face?: TokenFace
  /** 棋子锁定位置（官方 token.locked）。 */
  locked?: boolean
  /** 棋子离这一层地面多高（地图单位；在地面 = 不带）。画影子用。 */
  lift?: number
  /** 棋子朝哪（官方 rotation）。图转不转另看 shape.rotation。 */
  facing?: number
  collection: 'walls' | 'lights' | 'sounds' | 'tokens' | 'tiles' | 'drawings' | 'regions' | 'notes' | 'levels'
  id: string
  category: ViewCategory
  name: string
  shape: ViewShape
  /** 全知下提示「这是秘密」（限知下秘密根本不在结果里）。 */
  secret: boolean
  /** 墙段：画不画线、画不画门标（画布照着画、照着点，不自己判断）。没有这两项 = 照勾选。 */
  line?: boolean
  badge?: number
  /** 绘图原件写着画在光影上面（官方 interface）。 */
  interface?: boolean
  /** 区域自己的名字（画在区域里）；没起名的不写。 */
  label?: string
  /** 棋子的透明度（原件没写、或是 1 = 不带）。 */
  alpha?: number
  /** 灯关着。 */
  off?: boolean
  /** 墙的小类。 */
  kind?: WallSub
  /** 门的状态（只看原始 ds，和有没有门扇图无关）。 */
  doorState?: 0 | 1 | 2
  /** 单向墙挡哪一侧（单位向量）。 */
  blockedSide?: { x: number; y: number }
  /** 灯、声的照亮 / 传声半径（画布像素）。 */
  radius?: number
  bright?: number
  color?: string
  /** 灯是黑暗光（官方 config.negative）。 */
  dark?: boolean
  /** 棋子贴图、门扇图的地址和贴图缩放、染色、摆法（门扇：种类、方向、翻面、开没开）。限知下的暗门不给。 */
  art?: { src: string; /** 图钉在地图上多大（原件 iconSize，只有自带图标的图钉记）。 */ size?: number; scaleX?: number; scaleY?: number; tint?: string; fit?: string; door?: { type: string; direction: number; flip: boolean; open: boolean } }
  /** 写着的楼层一层都不存在：列出来（标「未归层」），勾了才画，不当成每层都有。 */
  unplaced?: boolean
  /** 画不画（勾没勾）。 */
  checked: boolean
  /** 勾选记在哪个键上：头顶分层记（键@楼层），别的就是 key。 */
  mark: string
  scope?: string
  /** 写明在哪几层；空 = 每层都有。 */
  levels: string[]
  /** 用户放的笔记图钉（画布上由图钉图层画）。 */
  pinned?: boolean
  /** 图钉指的笔记没了。 */
  gone?: boolean
  drawing?: DrawingPaint
  /** 来源带来的图钉现在的图标；没有 = 画圆点。 */
  look?: PinLook
}

/** 名单里的一件：还没按楼层、版本、勾选过滤。 */
export type SceneThing = Omit<ViewItem, 'checked' | 'mark' | 'scope'> & { /** 墙、灯、区域的原件（叠过旧改动），只给光影读。 */ doc?: Record<string, unknown>; versions?: string[]; /** 区域有自己的名字。 */ named?: boolean; /** 测量模板：认得它，但不进场景物件名单。 */ template?: boolean; /** 图块：盖到第几层高度、是不是前景图。 */ tile?: { foreground: boolean; elevation: number } }
/** 图钉现在叫什么；null = 它指着的笔记这个视角看不见。 */
export type PinFace = (doc: Record<string, unknown>) => { name: string; gone: boolean } | null
/** 名单里要向外面问的名字：图钉指着的笔记、图块贴图在资源库里的名字。同一个对象 = 同一种问法（名单按它缓存）。 */
export interface Faces {
  /** 人物现在的名字（有人物卡的棋子没单独改名时用它）。 */
  person?: (id: string) => string | undefined; /** 人物现在的头像。 */ avatar?: (id: string) => string | undefined; pin?: PinFace; asset?: (src: string) => string | null; /** 旧数据层上做过的改动。 */ edit?: LegacyEditOf | null; /** 来源带来的点现在用哪张图标（用户换的、分类的、原件自带的）；null = 只画圆点，undefined = 这里不管。 */ icon?: (collection: string, id: string) => PinLook | null | undefined }
/** 点的图标、像素大小、颜色（和地点图标同一套）。 */
export interface PinLook { icon: PointIcon; px: number; color: string }
export interface SceneThings { list: SceneThing[]; byKey: ReadonlyMap<string, SceneThing>; /** 有这件、但这个视角看不见的。 */ hidden: ReadonlySet<string>; /** 以前在旧数据层上删掉的。 */ removed: ReadonlySet<string> }

export interface ViewAsk {
  level: string
  limited: boolean
  /** 本机勾选记录：默认开的记「`obj:分类`/`对象键` 藏起来」；默认关的记「+键 打开」。 */
  marks: ReadonlySet<string>
  /** 挂着用户笔记的对象键（进附近和搜索）。 */
  held?: ReadonlySet<string>
  /** 图钉、图块的名字，图钉看不看得见。 */
  faces?: Faces
}

export interface SceneViewResult {
  /** 左栏：这一层有权看的全部条目，没勾的也列。 */
  items: ViewItem[]
  /** 画布画、可点的。 */
  paint: ViewItem[]
  /** 附近和顶栏搜索。 */
  narrative: ViewItem[]
  /** 这一层画出来的范围模板（不混进左栏普通区域、附近、搜索；只给画布和点中用）。 */
  templates: ViewItem[]
  /** 这一层画光影要的原件事实；null = 这张图不叠光（没有暗度也没有亮着的灯）。 */
  lighting: SceneLightingFacts | null
}

/** 光影的原件事实（单元 3C §5）：谁亮、谁挡在这里定，换算成引擎的东西在 `scene-lighting.ts`。坐标同画布。 */
export interface SceneLightingFacts {
  width: number
  height: number
  /** 一格多少像素、代表多远。 */
  cell: number
  unit: number
  /** 改过的环境光颜色；不写 = 跟着昼夜走。 */
  ambientColor?: string
  darkness: number
  /** 图里已经画好光影：照样能叠，默认不叠。 */
  baked: boolean
  /** 开着的全局光（和它管的暗度范围）。 */
  global: { bright: boolean; min: number; max: number } | null
  walls: Array<{ id: string; c: [number, number, number, number]; doc: Row }>
  /** carried = 有人拿着：doc.elevation 是脚下的高度，拿灯的人占几格；灯心多高由知道体系的那一层加（stores/map.ts）。 */
  lights: Array<{ id: string; x: number; y: number; doc: Row; carried?: number }>
  zones: Array<{ polygons: Polygons; mode: number; modifier: number }>
}

/** 两份场景是不是只差探索图的引用（存探索图会写它；墙、灯、棋子都没动，全图的东西不用重过一遍）。 */
export function sameButExplored(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (!isRow(a) || !isRow(b)) return false
  const same = (x: Row, y: Row, deep: Record<string, (p: unknown, q: unknown) => boolean>): boolean => { const keys = Object.keys(x); return keys.length === Object.keys(y).length && keys.every((k) => x[k] === y[k] || (k in y && !!deep[k]?.(x[k], y[k]))) }
  const mark = (p: unknown, q: unknown): boolean => { const x = isRow(p) ? p : {}, y = isRow(q) ? q : {}; return [...new Set([...Object.keys(x), ...Object.keys(y)])].every((k) => k === 'explored' || x[k] === y[k]) }
  const flags = (p: unknown, q: unknown): boolean => { const x = isRow(p) ? p : {}, y = isRow(q) ? q : {}; return [...new Set([...Object.keys(x), ...Object.keys(y)])].every((k) => x[k] === y[k] || (k === MAP_FLAG && mark(x[k], y[k]))) }
  const level = (p: unknown, q: unknown): boolean => p === q || (isRow(p) && isRow(q) && [...new Set([...Object.keys(p), ...Object.keys(q)])].every((k) => p[k] === q[k] || (k === 'flags' && flags(p[k], q[k]))))
  return same(a, b, { levels: (p, q) => Array.isArray(p) && Array.isArray(q) && p.length === q.length && p.every((l, i) => level(l, q[i])) })
}

/** 两次的光影事实一不一样：先比是不是同一份原件，不是才比这一件的内容，不把整张图写成文字来比。 */
export function sameLighting(a: SceneLightingFacts, b: SceneLightingFacts | null): boolean {
  if (a === b) return true
  if (!b || a.walls.length !== b.walls.length || a.lights.length !== b.lights.length) return false
  const text = JSON.stringify, head = ({ walls: _w, lights: _l, ...rest }: SceneLightingFacts): string => text(rest)
  if (head(a) !== head(b)) return false
  const doc = (x: Row, y: Row): boolean => x === y || text(x) === text(y)
  return a.walls.every((w, i) => { const o = b.walls[i]!; return w.id === o.id && w.c.every((n, j) => n === o.c[j]) && doc(w.doc, o.doc) })
    && a.lights.every((l, i) => { const o = b.lights[i]!; return l.id === o.id && l.x === o.x && l.y === o.y && doc(l.doc, o.doc) })
}

/** 官方 angle = 0 是关灯。 */
const switchedOff = (l: Row): boolean => l.hidden === true || (isRow(l.config) && l.config.angle === 0)

/** 要不要真的叠一层光：暗着、有灯、有局部明暗、或改过环境光颜色。大白天什么都没有时叠了也是白的。 */
export const needsLight = (f: SceneLightingFacts): boolean => f.darkness > 0 || f.lights.length > 0 || f.zones.length > 0 || !!f.ambientColor

/** 按层、版本取（和左栏同一份名单）；不看勾选，灯和墙也不看秘密。秘密区域的局部明暗限知下不算。 */
function lightingOf(s: Row, level: Row | undefined, version: string | null, limited: boolean, faces?: Faces): SceneLightingFacts | null {
  const env = isRow(s.environment) ? s.environment : {}, own = level ? currentVersionOf(level as unknown as LevelData)?.environment : undefined
  const darkness = Math.max(0, Math.min(1, num(own?.darkness, num(env.darknessLevel))))
  const g = isRow(env.globalLight) && env.globalLight.enabled === true ? env.globalLight : null, range = isRow(g?.darkness) ? g!.darkness as Row : {}
  const at = str(level?._id), things = sceneThings(s, { limited: false }, faces).list, here = things.filter((t) => t.doc && !t.unplaced && (!t.levels.length || t.levels.includes(at)) && !(t.versions && version && !t.versions.includes(version)))
  const color = envState(s, at || null).color
  const out: SceneLightingFacts = { width: 0, height: 0, cell: 100, unit: 5, darkness, ...(color ? { ambientColor: color } : {}), baked: own?.baked === true, global: g ? { bright: g.bright === true, min: num(range.min), max: num(range.max, 1) } : null, walls: [], lights: [], zones: [] }
  for (const t of here) {
    const doc = t.doc!
    if (t.collection === 'walls' && t.shape.type === 'segment') out.walls.push({ id: t.id, c: t.shape.c, doc: asSeen(doc, limited) })
    else if (t.collection === 'lights' && t.shape.type === 'point') {
      const config = isRow(doc.config) ? doc.config : {}, when = isRow(config.darkness) ? config.darkness : {}
      if (!switchedOff(doc) && darkness >= num(when.min) && darkness <= num(when.max, 1) && Math.max(num(config.dim), num(config.bright)) > 0) out.lights.push({ id: t.id, x: t.shape.x, y: t.shape.y, doc })
    } else if (t.collection === 'regions' && t.shape.type === 'area' && !(limited && t.secret)) {
      for (const b of rows(doc.behaviors)) {
        if (b.type !== 'adjustDarknessLevel' || b.disabled === true) continue
        const system = isRow(b.system) ? b.system : {}
        out.zones.push({ polygons: t.shape.polygons, mode: num(system.mode), modifier: num(system.modifier) })
      }
    }
  }
  // 随身光（6C-2 §5）：和场景灯同一份字段；灯心在棋子中间；离脚下多高看体系登记的身高，这里只写占几格。棋子那一类视图项不带原件，按编号回查
  const carriers = new Map(rows(s.tokens).map((x) => [str(x._id), x]))
  for (const t of things) {
    const doc = t.collection === 'tokens' && !(limited && t.secret) ? carriers.get(t.id) : undefined
    if (!doc || !isRow(doc.light) || doc.hidden === true || t.shape.type !== 'rect' || t.unplaced || (t.levels.length && !t.levels.includes(at))) continue
    const config = doc.light as Row, when = isRow(config.darkness) ? config.darkness : {}
    if (darkness < num(when.min) || darkness > num(when.max, 1) || Math.max(num(config.dim), num(config.bright)) <= 0) continue
    const cells = Math.max(num(doc.width, 1), num(doc.height, 1))
    out.lights.push({ id: `token:${t.id}`, x: t.shape.x + t.shape.width / 2, y: t.shape.y + t.shape.height / 2, doc: { config, walls: true, rotation: num(doc.rotation, 0), elevation: num(doc.elevation, 0) }, carried: cells })
  }
  // 有画布大小就交出来（没灯、大白天也一样：◐ 和昼夜每张图都有）；要不要真的叠光由画布那头看
  const frame = sceneRectOf(s as never), grid = isRow(s.grid) ? s.grid : {}
  if (!(frame.width > 0 && frame.height > 0)) return null
  return { ...out, width: frame.width, height: frame.height, cell: num(grid.size, 100), unit: num(grid.distance, 5) || 5 }
}

/** 附近里场景物件那一组的组号。 */
export const SCENE_NEARBY = 'scene-objects'
/** 整类开关记在本机勾选里的键：记上 = 和默认相反。头顶分层记。 */
export const categoryMark = (c: ViewCategory, level?: string): string => `${DEFAULT_ON.has(c) ? '' : '+'}obj:${c}${c === 'head' && level ? `@${level}` : ''}`
/** 这个分类 / 这个记号现在勾没勾。 */
export function isChecked(marks: ReadonlySet<string>, category: ViewCategory, mark: string, level?: string): boolean {
  const on = DEFAULT_ON.has(category) ? !marks.has(categoryMark(category, level)) : marks.has(categoryMark(category, level))
  return !mark ? on : on ? !marks.has(mark) : marks.has(`+${mark}`)
}

const flip = (marks: ReadonlySet<string>, mark: string): string[] => { const next = new Set(marks); if (!next.delete(mark)) next.add(mark); return [...next] }
/** 勾 / 取消一整类。 */
export function withCategory(marks: ReadonlySet<string>, c: ViewCategory, on: boolean, level?: string): string[] {
  return isChecked(marks, c, '', level) === on ? [...marks] : flip(marks, categoryMark(c, level))
}
/** 勾 / 取消一件。 */
export function withItem(marks: ReadonlySet<string>, item: Pick<ViewItem, 'category' | 'mark' | 'scope' | 'checked' | 'unplaced'>, on: boolean): string[] {
  if (item.checked === on) return [...marks]
  if (item.unplaced) return flip(marks, `+${item.mark}`)
  return flip(marks, isChecked(marks, item.category, '', item.scope) ? item.mark : `+${item.mark}`)
}
/** 全显（不带头顶）/ 全隐（连头顶）。逐件的记号一起清掉。 */
export function withAll(marks: ReadonlySet<string>, items: ReadonlyArray<Pick<ViewItem, 'mark'>>, on: boolean, level: string): string[] {
  const own = new Set(items.flatMap((i) => [i.mark, `+${i.mark}`]))
  return VIEW_CATEGORIES.reduce<string[]>((m, c) => withCategory(new Set(m), c.id, on && c.id !== 'head', level), [...marks].filter((k) => !own.has(k)))
}
/** 早先图块、图钉整类开关记在 `tiles:场景`、`pins:场景` 上：读到时换成现在的记号。 */
export function upgradeMarks(marks: ReadonlySet<string>, scene: string): ReadonlySet<string> {
  if (!marks.has(`tiles:${scene}`) && !marks.has(`pins:${scene}`)) return marks
  const next = new Set(marks)
  if (next.delete(`tiles:${scene}`)) next.add('obj:tile')
  if (next.delete(`pins:${scene}`)) next.add('obj:pin')
  return next
}

export { wallKind }

const toPoints = (ring: ReadonlyArray<ReadonlyArray<number>>, x: (v: unknown) => number, y: (v: unknown) => number): Array<[number, number]> => ring.map((p) => [x(p[0]), y(p[1])])
const colour = (v: unknown, d: string): string => (typeof v === 'string' && v ? v : d)

/** 场景文件里的文件名当图块的名字（哈希当名字没用，不取）。 */
const fileStem = (src: string): string => { let f = src.split(/[?#]/)[0]!.split('/').pop() ?? ''; try { f = decodeURIComponent(f) } catch { /* 名字里带单个 %：原样用 */ } f = f.replace(/\.[a-z0-9]+$/i, ''); return /^[0-9a-f]{20,}$/i.test(f) || src.startsWith('data:') ? '' : f }

const cache = new WeakMap<object, Map<Faces | null, Array<SceneThings | undefined>>>()
/** 整张图（全部楼层、全部集合）这个视角看得见的东西。同一份场景、同一种视角只算一次。 */
/** 每张图最近的那一份（只留几张）。 */
const recent = new Map<string, Row>()
export function sceneThings(scene: unknown, view: { limited: boolean }, faces?: Faces): SceneThings {
  const s = isRow(scene) ? scene : {}
  let byFaces = cache.get(s)
  if (!byFaces) {
    // 只是探索图换了引用（走一趟存一次）：接着用上一份，不把全图几千件重收一遍
    const id = str(s._id), was = id ? recent.get(id) : undefined
    byFaces = (was && sameButExplored(was, s) ? cache.get(was) : undefined) ?? new Map()
    cache.set(s, byFaces)
    if (id) { recent.delete(id); recent.set(id, s); if (recent.size > 8) recent.delete(recent.keys().next().value!) }
  }
  let hit = byFaces.get(faces ?? null)
  if (!hit) byFaces.set(faces ?? null, hit = [])
  return (hit[view.limited ? 1 : 0] ??= collect(s, view.limited, faces ?? {}))
}

/** 旧数据层上改过的名字、挪过的位置（记的就是地图坐标）。 */
function moveAndRename(t: SceneThing, e: ReturnType<LegacyEditOf>): void {
  if (!e) return
  const name = str(e.props?.name).trim() || (t.collection === 'notes' ? str(e.props?.text).trim() : '')
  if (name) t.name = name
  const g = e.geometry
  if (!g) return
  const before = middle(t.shape)
  if (g.type === 'Point' && t.shape.type === 'point') { const [x, y] = g.coordinates as number[]; t.shape = { type: 'point', x: x!, y: y! } }
  else if (g.type === 'Polygon') t.shape = { type: 'area', polygons: [(g.coordinates as number[][][]).map((r) => r.map((p) => [p[0]!, p[1]!]))] as Polygons }
  else if (g.type === 'LineString') t.shape = { type: 'path', points: (g.coordinates as number[][]).map((p) => [p[0]!, p[1]!]) }
  const after = middle(t.shape)
  if (t.drawing?.box && before && after) t.drawing = { ...t.drawing, box: { ...t.drawing.box, x: t.drawing.box.x + after[0] - before[0], y: t.drawing.box.y + after[1] - before[1] } }
}
/** 面、线的外框中心。 */
function middle(s: ViewShape): [number, number] | null {
  const points = s.type === 'area' ? s.polygons.flat(2) : s.type === 'path' ? s.points : []
  if (!points.length) return null
  const xs = points.map((p) => p[0]!), ys = points.map((p) => p[1]!)
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]
}

function collect(s: Row, limited: boolean, faces: Faces): SceneThings {
  const levels = rows(s.levels), ids = new Set(levels.map((l) => str(l._id)))
  const frame = sceneRectOf(s as never)
  const X = (v: unknown): number => num(v) - frame.x, Y = (v: unknown): number => num(v) - frame.y
  const grid = isRow(s.grid) ? s.grid : {}, size = num(grid.size, 100), unit = num(grid.distance, 5) || 5
  const reach = (d: unknown): number => (num(d) * size) / unit
  const list: SceneThing[] = [], hidden = new Set<string>()
  const count = new Map<string, number>()
  const numbered = (label: string): string => { const n = (count.get(label) ?? 0) + 1; count.set(label, n); return `${label} ${n}` }
  const where = (x: Row): string[] => (Array.isArray(x.levels) ? x.levels.map(str).filter(Boolean) : [])
  const concealed = (x: Row): boolean => x.hidden === true || own(x).secret === true
  /** 先过滤、后起名编号：看不见的不占号。 */
  const add = (collection: ViewItem['collection'], x: Row, secret: boolean, make: () => Omit<SceneThing, 'key' | 'collection' | 'id' | 'secret' | 'levels' | 'versions' | 'unplaced'>, at = where(x)): void => {
    const id = str(x._id), key = `${collection}:${id}`
    if (limited && secret) { hidden.add(key); return }
    const versions = own(x).versions
    list.push({ key, collection, id, secret, levels: at, ...(Array.isArray(versions) ? { versions: versions.map(str) } : {}), ...(ids.size && at.length && !at.some((l) => ids.has(l)) ? { unplaced: true } : {}), ...make() })
  }
  /** 以前删掉的不出；改过属性的叠上再读。 */
  const removed = new Set<string>()
  const docs = (c: ViewItem['collection']): Row[] => rows(s[c]).flatMap((raw) => { const e = faces.edit?.(c, str(raw._id)); if (e?.removed) { removed.add(`${c}:${str(raw._id)}`); return [] } return [applyLegacyDoc(raw, e)] })
  const art = (t: Row): Partial<ViewItem> => { const x = isRow(t.texture) ? t.texture : {}; return str(x.src) ? { art: { src: str(x.src), scaleX: num(x.scaleX, 1), scaleY: num(x.scaleY, 1), fit: str(x.fit) || 'contain', ...(str(x.tint) && str(x.tint).toLowerCase() !== '#ffffff' ? { tint: str(x.tint) } : {}) } } : {} }

  /** 棋子的图和框：只听 token-look.ts。没框的导入原件照它自己的贴图设置画。 */
  const tokenFace = (t: Row): Partial<ViewItem> => {
    const person = (own(t).personId as string | undefined) ?? ''
    const look = tokenLook(t, person ? faces.avatar?.(person) : undefined)
    const texture = isRow(t.texture) ? t.texture : {}
    const mine = str(texture.src) === look.src
    return {
      ...(t.locked === true ? { locked: true } : {}),
      ...(look.src ? (mine ? art(t) : { art: { src: look.src, scaleX: 1, scaleY: 1, fit: 'cover' } }) : {}),
      ...(look.framed || look.view ? { face: { shape: look.shape, ring: look.ring, back: look.back, ...(look.view ? { view: look.view } : {}) } } : {}),
    }
  }

  for (const raw of docs('walls')) {
    if (!Array.isArray(raw.c)) continue
    add('walls', raw, own(raw).secret === true, () => {
      // 限知下暗门就是一段普通墙：分类、名字、计数、门标、详情都看不出来（wall-props.ts）
      const w = asSeen(raw, limited), [x0, y0, x1, y1] = w.c as number[]
      const kind = wallKind(w), sub = kind === 'wall' ? wallSub(w) : undefined, side = blockedSide(w)
      const label = kind === 'door' ? '门' : kind === 'window' ? '窗' : kind === 'secret' ? '暗门' : WALL_SUB_NAMES[sub!]
      const anim = isRow(w.animation) ? w.animation : {}, gate = kind === 'door' || kind === 'secret'
      const door = gate && str(anim.texture) ? { src: str(anim.texture), door: { type: str(anim.type) || 'swing', direction: num(anim.direction, 1), flip: anim.flip === true, open: w.ds === 1 } } : undefined
      return { doc: w, category: kind, name: numbered(label), shape: { type: 'segment', c: [X(x0), Y(y0), X(x1), Y(y1)] }, ...(sub ? { kind: sub } : {}), ...(gate ? { doorState: wallProps(w).ds } : {}), ...(side ? { blockedSide: side } : {}), ...(door ? { art: door } : {}) }
    })
  }
  for (const l of docs('lights')) add('lights', l, own(l).secret === true, () => {
    const config = isRow(l.config) ? l.config : {}
    return { doc: l, category: 'light', name: numbered('光源'), shape: { type: 'point', x: X(l.x), y: Y(l.y) }, off: switchedOff(l), radius: reach(config.dim), bright: reach(config.bright), ...(str(config.color) ? { color: str(config.color) } : {}), ...(config.negative === true ? { dark: true } : {}) }
  })
  for (const n of docs('sounds')) add('sounds', n, own(n).secret === true, () => ({ category: 'sound', name: numbered('声音'), shape: { type: 'point', x: X(n.x), y: Y(n.y) }, radius: reach(n.radius), off: n.hidden === true }))
  // 棋子按 level（单数）归层
  // 占地只有一种算法（space-place.ts）：画、点选、选中框、拖动、居中都读这个框
  const net = gridOf(s)
  const tokenBox = (t: Row): { width: number; height: number } => { const f = tokenFootprint({ x: 0, y: 0, width: num(t.width, 1), height: num(t.height, 1), ...(typeof t.shape === 'number' ? { shape: t.shape } : {}) }, net); return { width: f.width, height: f.height } }
  /** 自带图标的图钉照作者的大小画，没写用官方默认 40。 */
  const pinArt = (n: Row): Partial<ViewItem> => { const a = art(n).art; return a && isFoundryIcon(a.src) ? { art: { ...a, size: num(n.iconSize, 40) } } : art(n) }
  const liftOf = (t: Row): { lift?: number } => { const up = num(t.elevation, 0) - groundOf(s, str(t.level) || str(levels[0]?._id)); return up ? { lift: up } : {} }
  for (const t of docs('tokens')) add('tokens', t, concealed(t), () => ({ category: 'token', name: shownTokenName(t, (id) => faces.person?.(id)) || numbered('棋子'), shape: { type: 'rect', x: X(t.x), y: Y(t.y), ...tokenBox(t), rotation: artRotation(t) }, facing: num(t.rotation), ...liftOf(t), ...(num(t.alpha, 1) < 1 ? { alpha: Math.max(0, num(t.alpha, 1)) } : {}), ...tokenFace(t) }), str(t.level) ? [str(t.level)] : [])
  const tiles = new Map(rows(s.tiles).map((t) => [str(t._id), t])), same = new Map<string, number>()
  const tileName = (base: string): string => { if (!base) return numbered('图块'); const n = (same.get(base) ?? 0) + 1; same.set(base, n); return n > 1 ? `${base} #${n}` : base }
  for (const t of sceneTilesOf(s as never)) {
    const raw = tiles.get(t.id) ?? {}, foreground = t.kind === 'foreground'
    add('tiles', { ...raw, _id: t.id }, t.hidden || own(raw).secret === true, () => ({ category: 'tile', name: foreground ? '本层屋顶、屋檐、树冠' : tileName(t.name || faces.asset?.(t.src) || fileStem(t.src)), shape: { type: 'rect', x: t.x, y: t.y, width: t.width, height: t.height, rotation: t.rotation }, tile: { foreground, elevation: t.order[0] } }), t.levels)
  }
  for (const d of docs('drawings')) add('drawings', d, concealed(d), () => {
    const sh = isRow(d.shape) ? d.shape : {}, g = DOC_GEOMETRY['fvtt-drawing']!.geometry(d)
    const shape: ViewShape = g?.type === 'Polygon' ? { type: 'area', polygons: [g.coordinates.map((r) => toPoints(r, X, Y))] as Polygons }
      : g?.type === 'LineString' ? { type: 'path', points: toPoints(g.coordinates, X, Y) }
        : { type: 'rect', x: X(d.x), y: Y(d.y), width: num(sh.width, num(sh.radius) * 2), height: num(sh.height, num(sh.radius) * 2), rotation: num(d.rotation) }
    const user = isRow(d._style) && faces.edit?.('drawings', str(d._id))?.props?._style ? d._style : {}
    const own = typeof user.color === 'string' ? user.color : null
    const fillAlpha = num(user.fillOpacity, num(d.fillAlpha, 0.5)), filled = num(d.fillType) !== 0 || (own !== null && num(user.fillOpacity) > 0)
    const w = num(sh.width, num(sh.radius) * 2), h = num(sh.height, num(sh.radius) * 2)
    return { category: 'drawing', name: str(d.text).trim() || numbered('绘图'), shape, ...(d.interface === true ? { interface: true } : {}), drawing: {
      stroke: own ?? colour(d.strokeColor, '#d0d0d0'), strokeWidth: user.borderStyle === 'none' ? 0 : num(d.strokeWidth, 8), strokeAlpha: num(d.strokeAlpha, 1),
      fill: filled ? own ?? colour(d.fillColor, colour(d.strokeColor, '#d0d0d0')) : null, fillAlpha,
      ...(str(d.text).trim() ? { text: str(d.text), box: { x: X(d.x) + w / 2, y: Y(d.y) + h / 2, width: w, rotation: num(d.rotation) } } : {}), size: num(d.fontSize, 48), textColor: colour(d.textColor, '#ffffff'), textAlpha: num(d.textAlpha, 1), ...(str(d.fontFamily) ? { font: str(d.fontFamily) } : {}),
    } }
  })
  for (const r of docs('regions')) add('regions', r, concealed(r), () => {
    const template = own(r).template === true
    // 一个区域算不出形状只算它自己的：照样列出、写明，别的不受影响
    let polygons: Polygons = [], broken = ''
    try { polygons = areaPolygons(Array.isArray(r.shapes) ? r.shapes : [], size, (x, y) => [X(x), Y(y)]) } catch (e) { broken = '（形状算不出）'; console.warn('[trpg-assistant] 区域形状算不出', r._id, e) }
    return { doc: r, category: 'region', name: (str(r.name) || (template ? '测量模板' : numbered('区域'))) + broken, shape: { type: 'area', polygons }, ...(str(r.name).trim() ? { named: true, label: str(r.name).trim() } : {}), ...(str(r.color) ? { color: str(r.color) } : {}), ...(r.locked === true ? { locked: true } : {}), ...(template ? { template: true } : {}) }
  })
  for (const n of docs('notes')) {
    const secret = concealed(n), face = faces.pin?.(n)
    if (face === null) { hidden.add(`notes:${str(n._id)}`); continue }
    add('notes', n, secret, () => ({ category: 'pin', name: face?.name || str(n.text).trim() || numbered('图钉'), shape: { type: 'point', x: X(n.x), y: Y(n.y) }, ...(own(n).pin === true ? { pinned: true } : pinArt(n)), ...(face?.gone ? { gone: true } : {}) }))
  }
  if (faces.edit) for (const t of list) moveAndRename(t, faces.edit(t.collection, t.id))
  if (faces.icon) for (const t of list) if (t.collection === 'notes' && !t.pinned) { const look = faces.icon('notes', t.id); if (look !== undefined) delete t.art; if (look) t.look = look }
  return { list, byKey: new Map(list.map((t) => [t.key, t])), hidden, removed }
}

/** 名单里没有、原件里确实有的那件（没有尺寸的图块这类画不出来的）：问「还在不在」时不能说没了。 */
export function unlisted(scene: unknown, field: string, id: string, limited: boolean): { hidden: boolean; name: string } | null {
  const x = isRow(scene) ? rows(scene[field]).find((r) => r._id === id) : undefined
  if (!x) return null
  const tex = isRow(x.texture) ? str(x.texture.src) : ''
  return { hidden: limited && (x.hidden === true || own(x).secret === true), name: fileStem(tex) }
}

export function sceneView(scene: unknown, ask: ViewAsk): SceneViewResult {
  const s = isRow(scene) ? scene : {}
  const levels = rows(s.levels), level = levels.find((l) => l._id === ask.level) ?? levels[0]
  const at = str(level?._id), version = level ? currentVersionOf(level as unknown as LevelData)?.id ?? null : null
  const top = (at ? foregroundElevation(s as never, at) : null) ?? Infinity
  const items: ViewItem[] = []
  const place = (t: SceneThing, category: ViewCategory): void => {
    const scope = category === 'head' ? at : undefined, mark = scope ? `${t.key}@${scope}` : t.key
    const { versions: _v, template: _t, tile: _tile, named: _n, doc: _d, ...rest } = t
    items.push({ ...rest, category, mark, ...(scope ? { scope } : {}), checked: t.unplaced ? ask.marks.has(`+${mark}`) : isChecked(ask.marks, category, mark, scope) })
  }
  const named = new Set<string>()
  const templates: ViewItem[] = []
  for (const t of sceneThings(s, { limited: ask.limited }, ask.faces).list) {
    if ((t.levels.length && !t.levels.includes(at) && !t.unplaced) || (t.versions && version && !t.versions.includes(version))) continue
    if (t.template) {
      const { versions: _v, template: _t, tile: _tile, named: _n, doc: _d, ...rest } = t
      templates.push({ ...rest, category: 'region', mark: t.key, checked: !ask.marks.has(OBJECT_KEYS.templates) && !ask.marks.has(t.key) })
      continue
    }
    if (t.named) named.add(t.key)
    // 本层前景图和到了本层顶的图块归「头顶」，不在「图块」里重复
    place(t, t.tile && (t.tile.foreground || t.tile.elevation >= top) ? 'head' : t.category)
  }
  // 这层点名的上层楼：默认不盖，一层一条
  namedLevels(s, at).above.forEach((l, n) => place({ key: `levels:${str(l._id)}`, collection: 'levels', id: str(l._id), category: 'head', name: str(l.name) || `上层 ${n + 1}`, shape: { type: 'picture' }, secret: false, levels: [] }, 'head'))
  // 墙段怎么画（单元 3C §3）：墙看自己的勾。门、暗门、窗的线要「墙」这一类开着，或墙一段不落都勾着（窗自己勾了也画）；门标看自己的勾选；门扇图是地图画面，不看勾选
  const solid = items.filter((i) => i.category === 'wall' && !i.unplaced)
  const walls = isChecked(ask.marks, 'wall', '') || (solid.length > 0 && solid.every((i) => i.checked))
  const grid = num((isRow(s.grid) ? s.grid : {}).size) || 100
  for (const i of items) {
    if (i.shape.type !== 'segment') continue
    const door = i.category === 'door' || i.category === 'secret'
    i.line = i.category !== 'wall' && !i.unplaced && walls ? true : !door && i.checked
    if (door && i.checked) i.badge = grid * 0.4
  }
  // 附近和搜索只收有叙事意义的：图钉、有名区域、棋子，和用户挂了笔记的东西
  const narrative = items.filter((i) => i.category === 'pin' || i.category === 'token' || named.has(i.key) || !!ask.held?.has(i.key))
  return { items, paint: items.filter((i) => (i.shape.type === 'segment' ? i.line || i.badge || (!!i.art?.door && !i.unplaced) : i.checked)), narrative, templates, lighting: lightingOf(s, level, version, ask.limited, ask.faces) }
}

/** 画布上这一点点到了哪几件（只在画出来的里面找），上面的在前。tolerance = 画布像素。 */
/** 门标在屏幕上的直径：地图上 0.4 格，跟着缩放，最小 10、最大 28 像素（照 Foundry）。k = 场景一像素在屏幕上几像素。 */
export const doorBadgeSize = (badge: number, k: number): number => Math.min(28, Math.max(10, badge * k))

export function hitObjects(items: readonly ViewItem[], x: number, y: number, tolerance: number, lightReach = tolerance * 1.5): ViewItem[] {
  const rank: Record<ViewCategory, number> = { token: 0, pin: 1, door: 2, secret: 2, window: 2, light: 3, sound: 4, drawing: 5, tile: 6, head: 7, region: 8, wall: 9 }
  const toSegment = (ax: number, ay: number, bx: number, by: number): number => {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy, t = len ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)) : 0
    return Math.hypot(x - (ax + t * dx), y - (ay + t * dy))
  }
  const inPolygon = (points: number[]): boolean => {
    let inside = false
    for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
      const xi = points[i]!, yi = points[i + 1]!, xj = points[j]!, yj = points[j + 1]!
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
    }
    return inside
  }
  const inArea = (polygons: Polygons): boolean => polygons.some((rings) => rings.reduce((inside, ring) => inside !== inPolygon(ring.flat()), false))
  return items.filter((i) => {
    const s = i.shape
    // 线和门扇图按线段点；门标按画出来的大小点（tolerance = 屏幕 8 像素）
    if (s.type === 'segment') return (i.line !== false || !!i.art?.door) && toSegment(...s.c) <= tolerance || (!!i.badge && tolerance > 0 && Math.hypot(x - (s.c[0] + s.c[2]) / 2, y - (s.c[1] + s.c[3]) / 2) <= (doorBadgeSize(i.badge, 8 / tolerance) / 2 + 4) * (tolerance / 8))
    if (s.type === 'point') return Math.hypot(x - s.x, y - s.y) <= (i.category === 'light' ? lightReach : Math.max(tolerance * 1.5, i.look ? (i.look.px / 2) * (tolerance / 8) : (i.art?.size ?? 0) / 2))
    if (s.type === 'rect') {
      const a = (-s.rotation * Math.PI) / 180, cx = s.x + s.width / 2, cy = s.y + s.height / 2
      const px = cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), py = cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)
      return px >= s.x && px <= s.x + s.width && py >= s.y && py <= s.y + s.height
    }
    if (s.type === 'path') return s.points.some((b, n) => n > 0 && toSegment(s.points[n - 1]![0], s.points[n - 1]![1], b[0], b[1]) <= tolerance)
    // 区域的洞不算点中
    if (s.type === 'area') return inArea(s.polygons)
    return false
  }).sort((a, b) => rank[a.category] - rank[b.category])
}

/** 这件东西离 p 最近的那一点（量距离、定方向用）；区域里面 = p 自己。没有几何 = null。 */
export function nearestPointOf(item: ViewItem, x: number, y: number): { x: number; y: number } | null {
  const s = item.shape
  const onSegment = (ax: number, ay: number, bx: number, by: number): { x: number; y: number } => {
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy, t = len ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)) : 0
    return { x: ax + t * dx, y: ay + t * dy }
  }
  if (s.type === 'point') return { x: s.x, y: s.y }
  if (s.type === 'segment') return onSegment(...s.c)
  if (s.type === 'rect') return { x: Math.max(s.x, Math.min(s.x + s.width, x)), y: Math.max(s.y, Math.min(s.y + s.height, y)) }
  if (s.type === 'path') return s.points.slice(1).map((b, i) => onSegment(s.points[i]![0], s.points[i]![1], b[0], b[1])).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null
  if (s.type !== 'area') return null
  if (hitObjects([item], x, y, 0).length) return { x, y }
  const corners = s.polygons.flat().flatMap((ring) => ring.slice(1).map((b, i) => onSegment(ring[i]![0], ring[i]![1], b[0], b[1])))
  return corners.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null
}

/**
 * 图块那一层这一刻画哪些：照 sceneView 的结果（归层、版本、秘密已经过滤）。普通图块跟左栏「图块」整类开关；
 *   画不画只看各件的 checked；本层前景图和到了层顶的图块、点名勾上的上层楼归「头顶」。
 */
export function tileLayerList(scene: unknown, items: readonly ViewItem[], limited = false): Array<SceneTile & { /** 归「头顶」的：画在光影上面。 */ head?: true }> {
  // 限知（6C-2 §8）：本层整张前景和写了淡出方式的头顶图块是玩家眼前的屋顶，不看勾选一律画、再按队伍淡出。
  //   不会淡的头顶图块和点名的上层楼照旧看勾选——一律画会一直盖住自己人 / 盖住这一层。
  const roofs = new Set(limited ? sceneTilesOf(scene as never).filter((t) => t.occlusion).map((t) => t.id) : [])
  const shown = new Set(items.filter((i) => i.collection === 'tiles' && (i.checked || (i.category === 'head' && roofs.has(i.id)))).map((i) => i.id))
  const above = new Set(items.filter((i) => i.collection === 'tiles' && i.category === 'head').map((i) => i.id))
  const out: Array<SceneTile & { head?: true }> = sceneTilesOf(scene as never).filter((t) => shown.has(t.id)).map((t) => (above.has(t.id) ? { ...t, head: true as const } : t))
  const levels = isRow(scene) ? rows(scene.levels) : [], frame = sceneRectOf(scene as never)
  for (const i of items) {
    if (i.collection !== 'levels' || !i.checked) continue
    const l = levels.find((x) => x._id === i.id), src = l ? shownBackgroundOf(l as unknown as LevelData) : null
    if (!src) continue
    const p = levelPicture(scene as never, i.id, undefined)
    out.push({ id: `level:${i.id}`, x: p.x, y: p.y, width: p.width || frame.width, height: p.height || frame.height, px: p.px, py: p.py, rotation: p.rotation, alpha: 1, hidden: false, src, fit: 'fill', mirrorX: p.mirrorX, mirrorY: p.mirrorY, kind: 'foreground', order: [Number.MAX_SAFE_INTEGER, out.length], levels: [], head: true })
  }
  return out
}

/** 这件东西的正中（定位、队伍挪过去用）；区域取外框中心。没有几何 = null。 */
export function centreOf(item: ViewItem): { x: number; y: number } | null {
  const s = item.shape
  if (s.type === 'segment') return { x: (s.c[0] + s.c[2]) / 2, y: (s.c[1] + s.c[3]) / 2 }
  if (s.type === 'rect') return { x: s.x + s.width / 2, y: s.y + s.height / 2 }
  if (s.type === 'point') return { x: s.x, y: s.y }
  if (s.type !== 'area' && s.type !== 'path') return null
  const pts = s.type === 'path' ? s.points : s.polygons.flatMap((p) => p[0] ?? [])
  if (!pts.length) return null
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
}

/** 这层点名（visibility.levels）看得见的别的楼层：矮的垫在下面，高的归头顶。只跟一跳，去重，点了不存在的或自己跳过；矮的从最低排起。 */
export function namedLevels(scene: unknown, levelId: string): { below: Row[]; above: Row[] } {
  const levels = isRow(scene) ? rows(scene.levels) : [], level = levels.find((l) => l._id === levelId)
  if (!level) return { below: [], above: [] }
  const height = (l: Row): number => num(isRow(l.elevation) ? l.elevation.bottom : undefined, levels.indexOf(l))
  const named = new Set(isRow(level.visibility) && Array.isArray(level.visibility.levels) ? level.visibility.levels : [])
  const seen = levels.filter((l) => l !== level && named.has(l._id)).sort((a, b) => height(a) - height(b))
  return { below: seen.filter((l) => height(l) <= height(level)), above: seen.filter((l) => height(l) > height(level)) }
}

/** 垫在本层底图下面的那几层底图（只有底图：不带它们的墙灯棋子，不接点击），从下到上；位置和本层底图同一套算法。 */
export function underPictures(scene: unknown, levelId: string): Array<{ level: string; src: string; place: ReturnType<typeof levelPicture> }> {
  return namedLevels(scene, levelId).below.flatMap((l) => {
    const src = shownBackgroundOf(l as unknown as LevelData)
    return src ? [{ level: str(l._id), src, place: levelPicture(scene as never, str(l._id), undefined) }] : []
  })
}
