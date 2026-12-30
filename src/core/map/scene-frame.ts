// VTT 场景的坐标（P8-5-R 规划 §4.6，2026-12-22 重写）。官方场景里的墙、图块、绘图、图钉都用「整张画布」的坐标；插件画布以参照层（第一层）底图的左上角为 (0, 0)。
//   照官方 v14：底图框左上角 = 留边 − shift（Scene#getDimensions，vendor/foundry/scripts/foundry.mjs:56884）；
//   每层底图按自己的 textures 摆在底图框中心 + offset 处（PrimaryCanvasGroup 画每层底图那一段），所以参照层底图左上角 = 留边 − shift + O（O = 参照层的 textures.offsetX / Y）。
//   官方坐标 − 这个角 = 插件画布坐标；格线原点 = shift − O（grid.ts gridOrigin）。5etools 冒险图的偏移写在 textures 里，不在 shift 里。
//   shift：v14 写在场景根上 shiftX / shiftY，v13 及以前写在 background.offsetX / offsetY（官方迁移时原样搬过去），两种都认。
import type { SceneData } from './data'
import { foregroundElevation, geomPatch, type TileGeom } from './tile-edit'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)

type Framed = { width?: unknown; height?: unknown; padding?: unknown; grid?: unknown; shiftX?: unknown; shiftY?: unknown; background?: unknown; levels?: unknown }
export interface SceneRect { x: number; y: number; width: number; height: number }
const levelsIn = (scene: { levels?: unknown }): Doc[] => (Array.isArray(scene.levels) ? scene.levels.filter(isObject) : [])
const texturesOf = (l: Doc | undefined): Doc => (l && isObject(l.textures) ? l.textures : {})
/** 场景的 shift（官方「背景偏移」）。 */
export function shiftOfScene(scene: Framed): { x: number; y: number } {
  const bg = isObject(scene.background) ? scene.background : {}
  return { x: num(scene.shiftX, num(bg.offsetX)), y: num(scene.shiftY, num(bg.offsetY)) }
}
/** 参照层底图自己的偏移 O。 */
export const baseOffset = (scene: { levels?: unknown }): { x: number; y: number } => { const t = texturesOf(levelsIn(scene)[0]); return { x: num(t.offsetX), y: num(t.offsetY) } }
/** 官方留边（SquareGrid / HexagonalGrid / GridlessGrid 的 calculateDimensions）：方格和无网格 = 向上取整到整格；六边形交错排，跨轴那边按 0.75 个长径算，奇数列时主轴再加半格。 */
export function scenePadding(scene: Framed): { x: number; y: number } {
  const g = isObject(scene.grid) ? scene.grid : {}
  const size = num(g.size), type = num(g.type, 1), padding = num(scene.padding), w = num(scene.width), h = num(scene.height)
  if (!(size > 0) || !(padding > 0)) return { x: 0, y: 0 }
  const up = (length: number, stride: number): number => Math.ceil(padding * length * (1 / stride)) * stride
  if (type < 2) return { x: up(w, size), y: up(h, size) }
  const columns = type >= 4, long = (2 * size) / Math.sqrt(3)
  const sx = columns ? 0.75 * long : size, sy = columns ? size : 0.75 * long
  const x = up(w, sx), y = up(h, sy)
  if (Math.round(columns ? x / sx : y / sy) % 2 === 0) return { x, y }
  return columns ? { x, y: y + size / 2 } : { x: x + size / 2, y }
}
/** 参照层底图的左上角在官方画布里的位置（官方坐标减去它 = 插件画布坐标），和场景宽高。 */
export function sceneRectOf(scene: Framed): SceneRect {
  const pad = scenePadding(scene), shift = shiftOfScene(scene), o = baseOffset(scene)
  return { x: pad.x - shift.x + o.x, y: pad.y - shift.y + o.y, width: num(scene.width), height: num(scene.height) }
}

/** 一层底图在插件画布上怎么摆（官方 PrimarySpriteMesh#resize + 锚点 + 偏移 + 旋转）。x y width height = 没旋转时的外框；绕 (px, py) 顺时针转 rotation 度。 */
export interface LevelPicture { x: number; y: number; width: number; height: number; px: number; py: number; rotation: number; mirrorX: boolean; mirrorY: boolean }
export function levelPicture(scene: Framed, levelId: string, image?: { width: number; height: number }): LevelPicture {
  const t = texturesOf(levelsIn(scene).find((l) => l._id === levelId)), o = baseOffset(scene)
  const W = num(scene.width), H = num(scene.height)
  const w = image?.width || W, h = image?.height || H
  const fx = W / w, fy = H / h, fit = String(t.fit ?? 'fill')
  const both = fit === 'cover' ? Math.max(fx, fy) : fit === 'contain' ? Math.min(fx, fy) : fit === 'width' ? fx : fit === 'height' ? fy : null
  const sx = (both ?? fx) * num(t.scaleX, 1), sy = (both ?? fy) * num(t.scaleY, 1)
  const width = Math.abs(sx) * w, height = Math.abs(sy) * h, ax = num(t.anchorX, 0.5), ay = num(t.anchorY, 0.5)
  const px = W / 2 + num(t.offsetX) - o.x, py = H / 2 + num(t.offsetY) - o.y
  return { x: px - (sx < 0 ? 1 - ax : ax) * width, y: py - (sy < 0 ? 1 - ay : ay) * height, width, height, px, py, rotation: num(t.rotation), mirrorX: sx < 0, mirrorY: sy < 0 }
}

/**
 * 场景里一个图块（官方 Tile）画布需要的事实。位置的算法按官方 v14：(x, y) 是贴图锚点（texture.anchorX / anchorY，0..1）在画布上的位置，
 *   旋转绕这个点转；锚点 0 = x y 是左上角，锚点 0.5 = x y 是中心（独立核对：tychmaps 的门框图块锚点 0.5，位置正好落在门那段墙的中点上）。
 *   旧版（v13 及以前，贴图里没写锚点）：x y 是左上角、绕中心转。统一成：frame（x y width height）= 没旋转时的外框左上角和大小（场景像素，已减去留边和背景偏移），
 *   pivot（px py）= 旋转中心，rotation = 度（顺时针）。texture.scaleX / scaleY 乘在外框大小上，负数 = 镜像。
 */
export interface SceneTile {
  id: string
  /** 没旋转时外框的左上角和大小（已含贴图缩放）。 */
  x: number; y: number; width: number; height: number
  /** 旋转中心（锚点）在场景像素里的位置。 */
  px: number; py: number
  rotation: number; alpha: number; hidden: boolean; src: string
  /** 图块自己写的名字；没写 = 没有这一格。 */
  name?: string
  /** 贴图在外框里怎么摆：fill 拉伸、contain / cover 等比、width / height 按一边等比。 */
  fit: 'fill' | 'contain' | 'cover' | 'width' | 'height'
  mirrorX: boolean; mirrorY: boolean
  /** tile = 官方图块（可选中）；foreground = 场景前景图（盖在上面，不能选）。 */
  kind: 'tile' | 'foreground'
  order: [number, number]; levels: string[]
  /** 官方遮挡设置（屋顶淡出用）；没写 = 不淡。 */
  occlusion?: { modes: number[]; alpha: number }
  /** 贴图染色（官方 texture.tint，正片叠底）；白色 = 不染，不写。 */
  tint?: string
}
const FITS = new Set(['fill', 'contain', 'cover', 'width', 'height'])
/** 官方 occlusion：新版 modes 数组，旧版 mode 一个数。0 = 不遮挡。 */
function occlusionOf(o: unknown): Pick<SceneTile, 'occlusion'> {
  if (!isObject(o)) return {}
  const modes = (Array.isArray(o.modes) ? o.modes : [o.mode]).filter((m): m is number => typeof m === 'number' && m > 0)
  return modes.length ? { occlusion: { modes, alpha: Math.min(1, Math.max(0, num(o.alpha))) } } : {}
}
export function sceneTilesOf(scene: SceneData & { levels?: unknown; padding?: unknown; grid?: unknown; tiles?: unknown; shiftX?: unknown; shiftY?: unknown; background?: unknown }): SceneTile[] {
  const r = sceneRectOf(scene as never)
  const list = Array.isArray(scene.tiles) ? scene.tiles : []
  const out: SceneTile[] = []
  for (const [i, t] of list.entries()) {
    if (!isObject(t)) continue
    const w0 = num(t.width), h0 = num(t.height)
    if (!(w0 > 0) || !(h0 > 0)) continue
    const tex = isObject(t.texture) ? t.texture : {}
    const v14 = typeof tex.anchorX === 'number' && typeof tex.anchorY === 'number'
    const ax = v14 ? Math.min(1, Math.max(0, tex.anchorX as number)) : 0.5, ay = v14 ? Math.min(1, Math.max(0, tex.anchorY as number)) : 0.5
    const sx = num(tex.scaleX, 1) || 1, sy = num(tex.scaleY, 1) || 1
    const width = w0 * Math.abs(sx), height = h0 * Math.abs(sy)
    // 画布坐标 → 场景像素
    const ox = num(t.x) - r.x, oy = num(t.y) - r.y
    // 旧版：x y 是没缩放时外框的左上角，绕中心转；缩放后中心不变
    const px = v14 ? ox : ox + w0 / 2, py = v14 ? oy : oy + h0 / 2
    out.push({
      id: typeof t._id === 'string' ? t._id : `#${i}`,
      x: px - ax * width, y: py - ay * height, width, height, px, py,
      rotation: num(t.rotation), alpha: Math.min(1, Math.max(0, num(t.alpha, 1))), hidden: t.hidden === true,
      src: typeof tex.src === 'string' ? tex.src : '', ...(typeof t.name === 'string' && t.name.trim() ? { name: t.name.trim() } : {}),
      fit: FITS.has(String(tex.fit)) ? tex.fit as SceneTile['fit'] : 'fill',
      mirrorX: sx < 0, mirrorY: sy < 0, kind: 'tile', ...(typeof tex.tint === 'string' && tex.tint && tex.tint.toLowerCase() !== '#ffffff' ? { tint: tex.tint } : {}),
      order: [num(t.elevation), num(t.sort, i)],
      ...occlusionOf(t.occlusion),
      levels: Array.isArray(t.levels) ? t.levels.filter((x): x is string => typeof x === 'string') : [],
    })
  }
  // 前景图（官方 Foreground Image）：盖满整个场景（官方会缩放到和背景一样大），画在这一层的顶部高度（Level.elevation.top，tile-edit.ts foregroundElevation）；高度不低于它的图块盖在前景上面；v14 写在各层级 levels[].foreground，v13 及以前写在场景 foreground
  const fg = (src: unknown, levels: string[], elevation: unknown): void => {
    if (typeof src !== 'string' || !src || r.width <= 0 || r.height <= 0) return
    out.push({ id: `foreground:${levels[0] ?? ''}`, x: 0, y: 0, width: r.width, height: r.height, px: 0, py: 0, rotation: 0, alpha: 1, hidden: false, src, fit: 'fill', mirrorX: false, mirrorY: false, kind: 'foreground', occlusion: { modes: [1], alpha: 0 }, order: [num(elevation, 1e9), -1], levels })
  }
  for (const l of Array.isArray(scene.levels) ? scene.levels : []) if (isObject(l) && isObject(l.foreground) && typeof l._id === 'string') fg(l.foreground.src, [l._id], foregroundElevation(scene as Doc, l._id))
  if (typeof (scene as Doc).foreground === 'string') fg((scene as Doc).foreground, [], (scene as Doc).foregroundElevation)
  // 叠放：低的在下（官方按 elevation 再按 sort）
  return out.sort((a, b) => a.order[0] - b.order[0] || a.order[1] - b.order[1])
}
/** 旋转后四个角的场景像素（算范围、定位用）。 */
export function tileCorners(t: Pick<SceneTile, 'x' | 'y' | 'width' | 'height' | 'px' | 'py' | 'rotation'>): Array<[number, number]> {
  const a = (t.rotation * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a)
  return ([[t.x, t.y], [t.x + t.width, t.y], [t.x + t.width, t.y + t.height], [t.x, t.y + t.height]] as const).map(([x, y]) => [t.px + (x - t.px) * c - (y - t.py) * s, t.py + (x - t.px) * s + (y - t.py) * c])
}
/** 这个图块属于不属于这一层（官方 levels 空 = 每一层都有）。 */
export const tileOnLevel = (t: Pick<SceneTile, 'levels'>, level: string): boolean => !t.levels.length || t.levels.includes(level)
/** 拖到这里松手，存下来会是什么样：拖着时右栏的数字按它写，松手不再跳一下。 */
export const settledGeom = (scene: Parameters<typeof sceneTilesOf>[0], raw: Record<string, unknown>, g: TileGeom): TileGeom => sceneTilesOf({ ...scene, tiles: [{ ...raw, ...geomPatch(raw, sceneRectOf(scene as never), g) }] })[0] ?? g
