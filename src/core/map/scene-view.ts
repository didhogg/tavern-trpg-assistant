// 一张图的一层现在看得见什么（单元 3A §5.1）：归层、版本、秘密、头顶、分类和各处用途只在这里算一次。纯函数。
//   左栏、画布、附近、搜索、右栏都读这一份结果；限知下看不到的东西根本不出现在结果里。
//   坐标 = 插件画布坐标（官方场景坐标减去参照层底图左上角，只减一次）。
import { MAP_FLAG } from './data'
import { areaPolygons, type Polygons } from './region-shapes'
import { levelPicture, sceneRectOf, sceneTilesOf, type SceneTile } from './scene-frame'
import { foregroundElevation } from './tile-edit'
import { currentVersionOf, shownBackgroundOf } from './versions'
import type { LevelData } from './data'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter(isRow) : [])
const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const own = (x: Row): Row => { const f = isRow(x.flags) ? x.flags[MAP_FLAG] : undefined; return isRow(f) ? f : {} }

export type ViewCategory = 'door' | 'window' | 'secret' | 'token' | 'tile' | 'pin' | 'drawing' | 'wall' | 'light' | 'sound' | 'region' | 'head'
/** 左栏的分类次序、名字、默认开不开（设计 §2）。 */
export const VIEW_CATEGORIES: ReadonlyArray<{ id: ViewCategory; label: string; on: boolean }> = [
  { id: 'door', label: '门', on: true }, { id: 'window', label: '窗', on: true }, { id: 'secret', label: '暗门', on: true }, { id: 'token', label: '棋子', on: true },
  { id: 'tile', label: '图块', on: true }, { id: 'pin', label: '图钉', on: true }, { id: 'drawing', label: '绘图', on: true }, { id: 'wall', label: '墙', on: false },
  { id: 'light', label: '光源', on: false }, { id: 'sound', label: '声音', on: false }, { id: 'region', label: '区域', on: false }, { id: 'head', label: '头顶', on: false },
]
const DEFAULT_ON = new Set(VIEW_CATEGORIES.filter((c) => c.on).map((c) => c.id))

export type ViewShape =
  | { type: 'segment'; c: [number, number, number, number] }
  | { type: 'point'; x: number; y: number }
  | { type: 'rect'; x: number; y: number; width: number; height: number; rotation: number }
  | { type: 'area'; polygons: Polygons }
  | { type: 'picture' }

export interface ViewItem {
  /** `集合:编号`。改分类、改名、换楼层都不变。 */
  key: string
  collection: 'walls' | 'lights' | 'sounds' | 'tokens' | 'tiles' | 'drawings' | 'regions' | 'notes' | 'levels'
  id: string
  category: ViewCategory
  name: string
  shape: ViewShape
  /** 全知下提示「这是秘密」（限知下秘密根本不在结果里）。 */
  secret: boolean
  /** 灯关着。 */
  off?: boolean
  /** 墙的小类。 */
  kind?: 'plain' | 'terrain' | 'oneway'
  /** 灯、声的照亮 / 传声半径（画布像素）。 */
  radius?: number
  bright?: number
  color?: string
  /** 灯是黑暗光（官方 config.negative）。 */
  dark?: boolean
  /** 棋子贴图、门扇图的地址和贴图缩放、染色、摆法（门扇：种类、方向、翻面、开没开）。限知下的暗门不给。 */
  art?: { src: string; scaleX?: number; scaleY?: number; tint?: string; fit?: string; door?: { type: string; direction: number; flip: boolean; open: boolean } }
  /** 写着的楼层一层都不存在：列出来（标「未归层」），勾了才画，不当成每层都有。 */
  unplaced?: boolean
  /** 画不画（勾没勾）。 */
  checked: boolean
}

export interface ViewAsk {
  level: string
  limited: boolean
  /** 本机勾选记录：默认开的记「`obj:分类`/`对象键` 藏起来」；默认关的记「+键 打开」。 */
  marks: ReadonlySet<string>
  /** 挂着用户笔记的对象键（进附近和搜索）。 */
  held?: ReadonlySet<string>
}

export interface SceneViewResult {
  /** 左栏：这一层有权看的全部条目，没勾的也列。 */
  items: ViewItem[]
  /** 画布画、可点的。 */
  paint: ViewItem[]
  /** 附近和顶栏搜索。 */
  narrative: ViewItem[]
}

/** 附近里场景物件那一组的组号。 */
export const SCENE_NEARBY = 'scene-objects'
/** 整类开关记在本机勾选里的键：记上 = 和默认相反。 */
export const categoryMark = (c: ViewCategory): string => (DEFAULT_ON.has(c) ? `obj:${c}` : `+obj:${c}`)
/** 这个分类 / 这个对象现在勾没勾。 */
export function isChecked(marks: ReadonlySet<string>, category: ViewCategory, key: string): boolean {
  const on = DEFAULT_ON.has(category) ? !marks.has(`obj:${category}`) : marks.has(`+obj:${category}`)
  return on ? !marks.has(key) : marks.has(`+${key}`)
}

const flip = (marks: ReadonlySet<string>, mark: string): string[] => { const next = new Set(marks); if (!next.delete(mark)) next.add(mark); return [...next] }
/** 勾 / 取消一整类。 */
export function withCategory(marks: ReadonlySet<string>, c: ViewCategory, on: boolean): string[] {
  return isChecked(marks, c, '') === on ? [...marks] : flip(marks, categoryMark(c))
}
/** 勾 / 取消一件。 */
export function withItem(marks: ReadonlySet<string>, item: Pick<ViewItem, 'category' | 'key' | 'checked' | 'unplaced'>, on: boolean): string[] {
  if (item.unplaced) return item.checked === on ? [...marks] : flip(marks, `+${item.key}`)
  return item.checked === on ? [...marks] : flip(marks, isChecked(marks, item.category, '') ? item.key : `+${item.key}`)
}
/** 全显（不带头顶）/ 全隐（连头顶）。逐件的记号一起清掉。 */
export function withAll(marks: ReadonlySet<string>, items: ReadonlyArray<Pick<ViewItem, 'key'>>, on: boolean): string[] {
  const own = new Set(items.flatMap((i) => [i.key, `+${i.key}`]))
  return VIEW_CATEGORIES.reduce<string[]>((m, c) => withCategory(new Set(m), c.id, on && c.id !== 'head'), [...marks].filter((k) => !own.has(k)))
}

/** 墙按现有字段认种类：暗门、门、窗（UVTT 第一代那套阻挡组合）、其余是墙。 */
export function wallKind(w: Row): 'secret' | 'door' | 'window' | 'wall' {
  if (w.door === 2) return 'secret'
  if (w.door === 1) return 'door'
  return w.light === 30 && w.sight === 30 && isRow(w.threshold) && w.threshold.attenuation === true ? 'window' : 'wall'
}
const wallSub = (w: Row): 'plain' | 'terrain' | 'oneway' => (num(w.dir) ? 'oneway' : [w.move, w.sight, w.light, w.sound].includes(10) ? 'terrain' : 'plain')

export function sceneView(scene: unknown, ask: ViewAsk): SceneViewResult {
  const s = isRow(scene) ? scene : {}
  const levels = rows(s.levels), level = levels.find((l) => l._id === ask.level) ?? levels[0]
  const at = str(level?._id), version = level ? currentVersionOf(level as unknown as LevelData)?.id ?? null : null
  const frame = sceneRectOf(s as never)
  const X = (v: unknown): number => num(v) - frame.x, Y = (v: unknown): number => num(v) - frame.y
  const grid = isRow(s.grid) ? s.grid : {}, size = num(grid.size, 100), unit = num(grid.distance, 5) || 5
  const reach = (d: unknown): number => (num(d) * size) / unit
  const ids = new Set(levels.map((l) => str(l._id)))
  /** 写着楼层、但一个都对不上。 */
  const lost = (x: Row): boolean => ids.size > 0 && (Array.isArray(x.levels) && x.levels.length ? !x.levels.some((l) => ids.has(str(l))) : typeof x.level === 'string' && !!x.level && !ids.has(x.level))
  const onLevel = (x: Row): boolean => !Array.isArray(x.levels) || !x.levels.length || x.levels.includes(at) || lost(x)
  const inVersion = (x: Row): boolean => { const v = own(x).versions; return !Array.isArray(v) || !version || v.includes(version) }
  const items: ViewItem[] = []
  const add = (collection: ViewItem['collection'], x: Row, category: ViewCategory, name: string, shape: ViewShape, more: Partial<ViewItem> = {}, secret = own(x).secret === true): void => {
    if (ask.limited && secret) return
    const id = str(x._id), key = `${collection}:${id}`
    const unplaced = lost(x)
    items.push({ key, collection, id, category, name, shape, secret, checked: unplaced ? ask.marks.has(`+${key}`) : isChecked(ask.marks, category, key), ...(unplaced ? { unplaced: true } : {}), ...more })
  }
  const hidden = (x: Row): boolean => x.hidden === true || own(x).secret === true
  const count = new Map<string, number>()
  const numbered = (label: string): string => { const n = (count.get(label) ?? 0) + 1; count.set(label, n); return `${label} ${n}` }

  const tokenArt = (t: Row): Partial<ViewItem> => { const x = isRow(t.texture) ? t.texture : {}; return str(x.src) ? { art: { src: str(x.src), scaleX: num(x.scaleX, 1), scaleY: num(x.scaleY, 1), fit: str(x.fit) || 'contain', ...(str(x.tint) && str(x.tint).toLowerCase() !== '#ffffff' ? { tint: str(x.tint) } : {}) } } : {} }

  for (const w of rows(s.walls)) {
    if (!onLevel(w) || !inVersion(w) || !Array.isArray(w.c)) continue
    const [x0, y0, x1, y1] = w.c as number[]
    const shape: ViewShape = { type: 'segment', c: [X(x0), Y(y0), X(x1), Y(y1)] }
    let kind = wallKind(w)
    // 限知下暗门就是一段墙：分类、名字、计数都并进墙里，看不出来
    if (ask.limited && kind === 'secret') kind = 'wall'
    const sub = kind === 'wall' ? wallSub(w) : undefined
    const label = kind === 'door' ? '门' : kind === 'window' ? '窗' : kind === 'secret' ? '暗门' : sub === 'oneway' ? '单向墙' : sub === 'terrain' ? '地形墙' : '普通墙'
    const anim = isRow(w.animation) ? w.animation : {}
    const art = (kind === 'door' || kind === 'secret') && str(anim.texture) ? { src: str(anim.texture), door: { type: str(anim.type) || 'swing', direction: num(anim.direction, 1), flip: anim.flip === true, open: w.ds === 1 } } : undefined
    add('walls', w, kind, numbered(label), shape, { ...(sub ? { kind: sub } : {}), ...(art ? { art } : {}) })
  }
  for (const l of rows(s.lights)) {
    if (!onLevel(l) || !inVersion(l)) continue
    const config = isRow(l.config) ? l.config : {}
    add('lights', l, 'light', numbered('光源'), { type: 'point', x: X(l.x), y: Y(l.y) }, { off: l.hidden === true, radius: reach(config.dim), bright: reach(config.bright), ...(str(config.color) ? { color: str(config.color) } : {}), ...(config.negative === true ? { dark: true } : {}) })
  }
  for (const n of rows(s.sounds)) {
    if (!onLevel(n) || !inVersion(n)) continue
    add('sounds', n, 'sound', numbered('声音'), { type: 'point', x: X(n.x), y: Y(n.y) }, { radius: reach(n.radius), off: n.hidden === true })
  }
  // 棋子按 level（单数）归层；写着一层不存在的楼 = 哪层都不算
  for (const t of rows(s.tokens)) {
    const home = str(t.level)
    if (!inVersion(t) || (home && home !== at && !lost(t))) continue
    const w = num(t.width, 1) * size, h = num(t.height, 1) * size
    add('tokens', t, 'token', str(t.name) || numbered('棋子'), { type: 'rect', x: X(t.x), y: Y(t.y), width: w, height: h, rotation: num(t.rotation) }, tokenArt(t), hidden(t))
  }
  const top = (at ? foregroundElevation(s as never, at) : null) ?? Infinity
  const tiles = new Map(rows(s.tiles).map((t) => [str(t._id), t]))
  for (const t of sceneTilesOf(s as never)) {
    if (t.levels.length && !t.levels.includes(at) && !lost({ levels: t.levels })) continue
    const raw = tiles.get(t.id) ?? {}
    if (!inVersion(raw)) continue
    // 本层前景图和到了本层顶的图块归「头顶」，不在「图块」里重复
    const overhead = t.kind === 'foreground' || t.order[0] >= top
    const shape: ViewShape = { type: 'rect', x: t.x, y: t.y, width: t.width, height: t.height, rotation: t.rotation }
    add('tiles', { ...raw, _id: t.id }, overhead ? 'head' : 'tile', t.kind === 'foreground' ? '本层屋顶、屋檐、树冠' : t.name || numbered('图块'), shape, {}, t.hidden || own(raw).secret === true)
  }
  // 这层点名的上层楼：默认不盖，一层一条
  for (const l of namedLevels(s, at).above) add('levels', l, 'head', str(l.name) || numbered('上层'), { type: 'picture' })
  for (const d of rows(s.drawings)) {
    if (!onLevel(d) || !inVersion(d)) continue
    const shape = isRow(d.shape) ? d.shape : {}
    add('drawings', d, 'drawing', str(d.text) || numbered('绘图'), { type: 'rect', x: X(d.x), y: Y(d.y), width: num(shape.width, num(shape.radius) * 2), height: num(shape.height, num(shape.radius) * 2), rotation: num(d.rotation) }, {}, hidden(d))
  }
  for (const r of rows(s.regions)) {
    if (!onLevel(r) || !inVersion(r) || own(r).template === true) continue
    // 一个区域算不出形状只算它自己的：照样列出、写明，别的不受影响
    let polygons: Polygons = [], broken = ''
    try { polygons = areaPolygons(Array.isArray(r.shapes) ? r.shapes : [], size, (x, y) => [X(x), Y(y)]) } catch (e) { broken = '（形状算不出）'; console.warn('[trpg-assistant] 区域形状算不出', r._id, e) }
    add('regions', r, 'region', (str(r.name) || numbered('区域')) + broken, { type: 'area', polygons }, {}, hidden(r))
  }
  for (const n of rows(s.notes)) {
    if (!onLevel(n) || !inVersion(n)) continue
    add('notes', n, 'pin', str(n.text) || numbered('图钉'), { type: 'point', x: X(n.x), y: Y(n.y) }, {}, hidden(n))
  }

  // 附近和搜索只收有叙事意义的：图钉、有名区域、棋子，和用户挂了笔记的东西
  const named = new Set(rows(s.regions).filter((r) => str(r.name).trim()).map((r) => `regions:${str(r._id)}`))
  const narrative = items.filter((i) => i.category === 'pin' || i.category === 'token' || named.has(i.key) || !!ask.held?.has(i.key))
  return { items, paint: items.filter((i) => i.checked), narrative }
}

/** 画布上这一点点到了哪几件（只在画出来的里面找），上面的在前。tolerance = 画布像素。 */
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
    if (s.type === 'segment') return toSegment(...s.c) <= tolerance
    if (s.type === 'point') return Math.hypot(x - s.x, y - s.y) <= (i.category === 'light' ? lightReach : tolerance * 1.5)
    if (s.type === 'rect') {
      const a = (-s.rotation * Math.PI) / 180, cx = s.x + s.width / 2, cy = s.y + s.height / 2
      const px = cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), py = cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)
      return px >= s.x && px <= s.x + s.width && py >= s.y && py <= s.y + s.height
    }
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
  if (s.type !== 'area') return null
  if (hitObjects([item], x, y, 0).length) return { x, y }
  const corners = s.polygons.flat().flatMap((ring) => ring.slice(1).map((b, i) => onSegment(ring[i]![0], ring[i]![1], b[0], b[1])))
  return corners.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null
}

/**
 * 图块那一层这一刻画哪些：照 sceneView 的结果（归层、版本、秘密已经过滤）。普通图块跟左栏「图块」整类开关；
 *   本层前景图和到了层顶的图块、点名勾上的上层楼归「头顶」，默认不盖。tilesOff = 左栏「图块」整类没勾。
 */
export function tileLayerList(scene: unknown, items: readonly ViewItem[], tilesOff: boolean): SceneTile[] {
  const known = new Map(items.filter((i) => i.collection === 'tiles').map((i) => [i.id, i]))
  const out = sceneTilesOf(scene as never).filter((t) => { const i = known.get(t.id); return !!i && (i.category === 'head' ? i.checked : !tilesOff) })
  const levels = isRow(scene) ? rows(scene.levels) : [], frame = sceneRectOf(scene as never)
  for (const i of items) {
    if (i.collection !== 'levels' || !i.checked) continue
    const l = levels.find((x) => x._id === i.id), src = l ? shownBackgroundOf(l as unknown as LevelData) : null
    if (!src) continue
    const p = levelPicture(scene as never, i.id, undefined)
    out.push({ id: `level:${i.id}`, x: p.x, y: p.y, width: p.width || frame.width, height: p.height || frame.height, px: p.px, py: p.py, rotation: p.rotation, alpha: 1, hidden: false, src, fit: 'fill', mirrorX: p.mirrorX, mirrorY: p.mirrorY, kind: 'foreground', order: [Number.MAX_SAFE_INTEGER, out.length], levels: [] })
  }
  return out
}

/** 这件东西的正中（定位、队伍挪过去用）；区域取外框中心。没有几何 = null。 */
export function centreOf(item: ViewItem): { x: number; y: number } | null {
  const s = item.shape
  if (s.type === 'segment') return { x: (s.c[0] + s.c[2]) / 2, y: (s.c[1] + s.c[3]) / 2 }
  if (s.type === 'rect') return { x: s.x + s.width / 2, y: s.y + s.height / 2 }
  if (s.type === 'point') return { x: s.x, y: s.y }
  if (s.type !== 'area') return null
  const pts = s.polygons.flatMap((p) => p[0] ?? [])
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
