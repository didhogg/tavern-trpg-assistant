// 场景图块的编辑几何（P8-5D 步骤 3，设计 §9）：移动、缩放、旋转、叠放、新图块、复制、换贴图，全是纯函数。
//   画布手势（ui/map-next/tile-tool.ts）只管指针和预览，把「拖到哪了」交给这里算出新的外框，再用 geomPatch 换成官方图块的原字段写回 scene.tiles。
//   图块的外框事实沿用 scene-frame.ts 的 SceneTile：x y width height = 没旋转时的外框（场景像素），px py = 旋转中心（锚点），rotation = 度（顺时针）。
//   官方 v14 图块 x y = 锚点在画布上的位置；旧版 x y = 没缩放时外框左上角、绕中心转。写回时两种都照原样的约定写，不把旧文档升级成新格式。
import type { SceneTile } from './scene-frame'

export type Doc = Record<string, unknown>
export type TileGeom = Pick<SceneTile, 'x' | 'y' | 'width' | 'height' | 'px' | 'py' | 'rotation'>
export type HandleId = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'
export const SCALE_HANDLES: readonly HandleId[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
const DIR: Record<HandleId, [number, number]> = { nw: [-1, -1], n: [0, -1], ne: [1, -1], e: [1, 0], se: [1, 1], s: [0, 1], sw: [-1, 1], w: [-1, 0] }
/** 图块最小边长（场景像素）：再小就抓不住了。 */
export const MIN_TILE = 4

const rad = (deg: number): number => (deg * Math.PI) / 180
const r2 = (n: number): number => Math.round(n * 100) / 100
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
/** 旋转标准化到 [0, 360)，保留两位小数。 */
export const normAngle = (deg: number): number => { const a = r2(((deg % 360) + 360) % 360); return a >= 360 ? 0 : a }

/** 锚点在外框里的位置（0..1）：x y 是锚点位置，旋转绕它转。 */
export const anchorOf = (g: TileGeom): [number, number] => [g.width > 0 ? (g.px - g.x) / g.width : 0.5, g.height > 0 ? (g.py - g.y) / g.height : 0.5]
/** 外框中心（场景像素，已旋转）。 */
export function centerOf(g: TileGeom): [number, number] {
  const [ax, ay] = anchorOf(g), a = rad(g.rotation), c = Math.cos(a), s = Math.sin(a)
  const ox = (0.5 - ax) * g.width, oy = (0.5 - ay) * g.height
  return [g.px + ox * c - oy * s, g.py + ox * s + oy * c]
}
/** 由中心、大小、锚点比例、旋转倒推外框（锚点位置 = 旋转中心）。 */
function fromCenter(c: [number, number], width: number, height: number, ax: number, ay: number, rotation: number): TileGeom {
  const a = rad(rotation), co = Math.cos(a), si = Math.sin(a)
  const ox = (0.5 - ax) * width, oy = (0.5 - ay) * height
  const px = c[0] - (ox * co - oy * si), py = c[1] - (ox * si + oy * co)
  return { x: px - ax * width, y: py - ay * height, width, height, px, py, rotation }
}

/** 手柄位置（场景像素）：八个缩放点；旋转点在上边中点往外 off 处（off 由画布按屏幕距离换算）。 */
export function handlePoints(g: TileGeom, off: number): { scale: Record<HandleId, [number, number]>; rot: [number, number] } {
  const [cx, cy] = centerOf(g), a = rad(g.rotation), co = Math.cos(a), si = Math.sin(a)
  const at = (lx: number, ly: number): [number, number] => [cx + lx * co - ly * si, cy + lx * si + ly * co]
  const scale = {} as Record<HandleId, [number, number]>
  for (const h of SCALE_HANDLES) { const [hx, hy] = DIR[h]; scale[h] = at(hx * g.width / 2, hy * g.height / 2) }
  return { scale, rot: at(0, -g.height / 2 - off) }
}

/** 整块平移（场景像素）。 */
export const moveGeom = (g: TileGeom, dx: number, dy: number): TileGeom => ({ ...g, x: g.x + dx, y: g.y + dy, px: g.px + dx, py: g.py + dy })

/**
 * 拖缩放手柄：对边（角）不动，被拖的边（角）跟着指针走；旋转后的图块按它自己的方向缩放。
 * lock = 锁比例（只对四个角有意义，边上的手柄只拉一个方向）。min = 最小边长。
 */
export function resizeGeom(g: TileGeom, handle: HandleId, pointer: readonly [number, number], opts: { lock: boolean; min?: number }): TileGeom {
  const [hx, hy] = DIR[handle], min = opts.min ?? MIN_TILE
  const a = rad(g.rotation), co = Math.cos(a), si = Math.sin(a)
  const [cx, cy] = centerOf(g), [ax, ay] = anchorOf(g)
  const ox = cx - (hx * g.width / 2) * co + (hy * g.height / 2) * si, oy = cy - (hx * g.width / 2) * si - (hy * g.height / 2) * co // 对边（角）的位置
  const dx = pointer[0] - ox, dy = pointer[1] - oy
  const lx = dx * co + dy * si, ly = -dx * si + dy * co // 指针在图块自己坐标里相对对边的位置
  let w = hx ? Math.max(min, hx * lx) : g.width
  let h = hy ? Math.max(min, hy * ly) : g.height
  if (opts.lock && hx && hy && g.width > 0 && g.height > 0) {
    const k = Math.max(w / g.width, h / g.height)
    w = Math.max(min, g.width * k); h = Math.max(min, g.height * k)
  }
  const nc: [number, number] = [ox + (hx * w / 2) * co - (hy * h / 2) * si, oy + (hx * w / 2) * si + (hy * h / 2) * co]
  return fromCenter(nc, w, h, ax, ay, g.rotation)
}

/** 拖旋转点：图块中心不动，朝向指针；step 给了（按住 Shift）就吸到 step 度的整数倍。 */
export function rotateGeom(g: TileGeom, pointer: readonly [number, number], opts: { step?: number } = {}): TileGeom {
  const [cx, cy] = centerOf(g), [ax, ay] = anchorOf(g)
  let deg = (Math.atan2(pointer[1] - cy, pointer[0] - cx) * 180) / Math.PI + 90 // 旋转点在上边中点往外，0° 时指针在正上方
  if (opts.step && opts.step > 0) deg = Math.round(deg / opts.step) * opts.step
  return fromCenter([cx, cy], g.width, g.height, ax, ay, normAngle(deg))
}

/** 直接指定旋转角（数字框）：绕中心转。 */
export function setRotation(g: TileGeom, deg: number): TileGeom {
  const [cx, cy] = centerOf(g), [ax, ay] = anchorOf(g)
  return fromCenter([cx, cy], g.width, g.height, ax, ay, normAngle(deg))
}
/** 直接指定大小（数字框）：中心不动。 */
export function setSize(g: TileGeom, width: number, height: number): TileGeom {
  const [cx, cy] = centerOf(g), [ax, ay] = anchorOf(g)
  return fromCenter([cx, cy], Math.max(MIN_TILE, width), Math.max(MIN_TILE, height), ax, ay, g.rotation)
}
/** 直接指定中心（位置页）：大小、旋转不变。 */
export function setCenter(g: TileGeom, x: number, y: number): TileGeom {
  const [cx, cy] = centerOf(g)
  return moveGeom(g, x - cx, y - cy)
}

/**
 * 新外框 → 官方图块要改的原字段（x y width height rotation）。rect = 场景外框在画布里的左上角（sceneRectOf 的 x y）。
 * 贴图缩放（texture.scaleX / scaleY）保持不变：模型里的大小 = 原宽高 × |缩放|，所以原宽高 = 新大小 ÷ |缩放|。
 */
export function geomPatch(raw: Doc, rect: { x: number; y: number }, g: TileGeom): Doc {
  const tex = isObject(raw.texture) ? raw.texture : {}
  const v14 = typeof tex.anchorX === 'number' && typeof tex.anchorY === 'number'
  const sx = Math.abs(num(tex.scaleX, 1)) || 1, sy = Math.abs(num(tex.scaleY, 1)) || 1
  // 官方图块的 x y width height 是整数字段：写回按整数（误差不超过半个像素），不写小数让官方校验拒收
  const w0 = Math.max(1, Math.round(g.width / sx)), h0 = Math.max(1, Math.round(g.height / sy))
  const x = v14 ? g.px + rect.x : g.px - w0 / 2 + rect.x
  const y = v14 ? g.py + rect.y : g.py - h0 / 2 + rect.y
  return { x: Math.round(x), y: Math.round(y), width: w0, height: h0, rotation: normAngle(g.rotation) }
}

// ─── 叠放（同一 elevation 里按 sort 排；只改必要的相邻排序值）───

export type StackOp = 'top' | 'up' | 'down' | 'bottom'
export interface StackRow { id: string; sort: number }
/**
 * 把 id 在「从下到上」排好的这一队里按 op 挪动，返回需要改的 { id, sort }（只含值真的变了的）。
 * 排序值相同的（官方允许）按队里的先后算；挪动后只在必要处把值抬高到「比下面一个大」，不整队重编号。到头了 = 空数组。
 */
export function restack(rows: readonly StackRow[], id: string, op: StackOp): StackRow[] {
  const i = rows.findIndex((r) => r.id === id)
  if (i < 0) return []
  const j = op === 'top' ? rows.length - 1 : op === 'bottom' ? 0 : op === 'up' ? i + 1 : i - 1
  if (j < 0 || j >= rows.length || j === i) return []
  const order = rows.map((r) => r.id)
  const [moved] = order.splice(i, 1)
  order.splice(j, 0, moved!)
  const values = rows.map((r) => r.sort).sort((a, b) => a - b) // 原来的排序值本身就是升序的一队，按新顺序发回去
  const byId = new Map(rows.map((r) => [r.id, r.sort]))
  const out: StackRow[] = []
  let last = -Infinity
  for (const [k, oid] of order.entries()) {
    const want = values[k]! > last ? values[k]! : last + 1 // 值已经比下面的大就不动，相同或更小才抬高一格
    last = want
    if (byId.get(oid) !== want) out.push({ id: oid, sort: want })
  }
  return out
}

// ─── 新图块、复制、换贴图 ───

/** 新图块的原文档（官方 v14 写法：x y = 锚点（中心）位置，贴图缩放 1）。cx cy = 中心的场景像素。 */
export function newTileDoc(o: { id: string; src: string; cx: number; cy: number; width: number; height: number; rotation?: number; alpha?: number; levels?: readonly string[]; elevation?: number; sort: number }, rect: { x: number; y: number }): Doc {
  return {
    _id: o.id,
    texture: { src: o.src, anchorX: 0.5, anchorY: 0.5, scaleX: 1, scaleY: 1, tint: '#ffffff', fit: 'fill', alphaThreshold: 0.75 },
    x: Math.round(o.cx + rect.x), y: Math.round(o.cy + rect.y), width: Math.max(1, Math.round(o.width)), height: Math.max(1, Math.round(o.height)), rotation: normAngle(o.rotation ?? 0), alpha: o.alpha ?? 1,
    hidden: false, locked: false, restrictions: { light: false, weather: false }, occlusion: { alpha: 0, modes: [] },
    video: { loop: true, autoplay: true, volume: 0 }, elevation: o.elevation ?? 0, sort: o.sort, levels: [...(o.levels ?? [])],
  }
}

/** 复制：新编号，位置偏移（场景像素），叠放放在原件上面一格；行为（flags）和名称里的编号不跟着复制。 */
export function copyTileDoc(raw: Doc, newId: string, offset: number, sort: number): Doc {
  const { flags: _flags, ...rest } = raw
  void _flags
  const copy = structuredClone(rest) as Doc
  return { ...copy, _id: newId, x: Math.round(num(raw.x) + offset), y: Math.round(num(raw.y) + offset), sort: Math.round(sort) }
}

/** 换贴图：只换 texture.src，大小、旋转、叠放和别的贴图字段都不动。 */
export const retexturePatch = (raw: Doc, src: string): Doc => ({ texture: { ...(isObject(raw.texture) ? raw.texture : {}), src } })

/** 这个贴图地址是不是视频（按扩展名，官方图块也是这样认的）。 */
export const isVideoSrc = (src: string): boolean => /\.(webm|mp4|m4v|ogv|mov)(\?|#|$)/i.test(src)

/** 卡片默认大小（asset 设置里的 defaultSize）换成场景像素：unit=grid 要有网格尺寸；换不了 = null。 */
export function sizeInPx(d: { unit: 'grid' | 'px'; width: number; height: number }, gridSize: number | null): { width: number; height: number } | null {
  if (!(d.width > 0) || !(d.height > 0)) return null
  if (d.unit === 'px') return { width: d.width, height: d.height }
  return gridSize && gridSize > 0 ? { width: d.width * gridSize, height: d.height * gridSize } : null
}

// ─── 上层 / 下层（设计 §9.2）：和现有渲染器、官方数据同一条依据 ───
//   官方 v14（vendor/foundry/scripts/foundry.mjs）：前景图画在「这一层的顶部高度」Level.elevation.top（_configureLevelTextures：foreground 的 elevation = level.elevation.top；
//   旧的 Scene.foregroundElevation 已弃用，迁移时就是写进 elevation.top；null = 无穷高）；图块 elevation 不低于它 = 上层（盖在前景上面），低于它 = 下层。
//   渲染器（scene-frame.ts）画前景用的是同一个函数，所以这里读同一个值；官方写成无穷高（null）或根本没写 = 这张图没有上层下层之分，不猜一个默认值。
//   没经过官方类整理的旧写法（levels[].foreground.elevation、场景自己的 foregroundElevation）只在新写法缺失时才认。
const finite = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
/** 这一层的前景高度（官方：楼层的 elevation.top；新写法缺失时退回旧写法）；没写 / 无穷高 = null。 */
export function foregroundElevation(scene: Doc, levelId: string | null | undefined): number | null {
  const lv = (Array.isArray(scene.levels) ? scene.levels : []).find((l): l is Doc => !!l && typeof l === 'object' && (l as Doc)._id === levelId)
  const el = lv && typeof lv.elevation === 'object' && lv.elevation ? (lv.elevation as Doc) : null
  if (el && 'top' in el && el.top !== undefined) return finite(el.top) // 官方写法：数字 = 前景高度；null = 无穷高，没有上层
  const fg = lv && typeof lv.foreground === 'object' && lv.foreground ? (lv.foreground as Doc) : null
  return finite(fg?.elevation) ?? finite(scene.foregroundElevation)
}
export type TileBand = 'lower' | 'upper'
export const bandOf = (elevation: number, fg: number | null): TileBand | null => (fg === null ? null : elevation >= fg ? 'upper' : 'lower')
/** 换到另一层要写的 elevation：上层 = 刚好到前景高度，下层 = 0（不低于前景高度的才需要挪）。 */
export const bandElevation = (band: TileBand, fg: number): number => (band === 'upper' ? fg : Math.min(0, fg - 1))
