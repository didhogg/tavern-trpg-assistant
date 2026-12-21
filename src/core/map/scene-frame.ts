// VTT 场景的坐标（P8-5B1 §8B）：官方场景里的墙、图块、绘图、图钉都用「整张画布」的坐标（含四周的留边 padding），
//   背景图画在画布里的 (sceneX, sceneY) 处。插件画布把背景图的左上角当 (0, 0)，所以场景物件要减去这个偏移才对得上背景。
//   留边：padding × 场景宽（高）向上取整到整格（官方 Scene.getDimensions 的做法：留边是格子大小的整数倍）。
//   背景偏移 shiftX / shiftY（官方「Offset Background」：把背景图相对网格向右 / 向下挪几个像素，墙、图块、图钉等仍按画布坐标）：
//   背景图在画布里的位置 = 留边 + shift，所以场景物件减去的偏移 = 留边 + shift（插件网格原点 gridOrigin = −shift 同一个约定；
//   v14 在场景根上写 shiftX / shiftY，v13 及以前写在 background.offsetX / offsetY，两种都认）。
import type { SceneData } from './data'
import { foregroundElevation } from './tile-edit'

type Doc = Record<string, unknown>
const isObject = (v: unknown): v is Doc => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)

export interface SceneRect { x: number; y: number; width: number; height: number }
/** 背景图在整张画布里的位置（官方场景才有 padding / grid.size；没有的 = 0，物件坐标就是背景像素）。 */
export function sceneRectOf(scene: Pick<SceneData, 'width' | 'height'> & { padding?: unknown; grid?: unknown; shiftX?: unknown; shiftY?: unknown; background?: unknown }): SceneRect {
  const width = num(scene.width), height = num(scene.height)
  const size = isObject(scene.grid) ? num(scene.grid.size) : 0
  const padding = num(scene.padding)
  const bg = isObject(scene.background) ? scene.background : {}
  const sx = num(scene.shiftX, num(bg.offsetX)), sy = num(scene.shiftY, num(bg.offsetY))
  if (!(size > 0) || !(padding > 0)) return { x: sx, y: sy, width, height }
  return { x: Math.ceil((width * padding) / size) * size + sx, y: Math.ceil((height * padding) / size) * size + sy, width, height }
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
  /** 贴图在外框里怎么摆：fill 拉伸、contain / cover 等比、width / height 按一边等比。 */
  fit: 'fill' | 'contain' | 'cover' | 'width' | 'height'
  mirrorX: boolean; mirrorY: boolean
  /** tile = 官方图块（可选中）；foreground = 场景前景图（盖在上面，不能选）。 */
  kind: 'tile' | 'foreground'
  order: [number, number]; levels: string[]
}
const FITS = new Set(['fill', 'contain', 'cover', 'width', 'height'])
export function sceneTilesOf(scene: SceneData & { levels?: unknown; padding?: unknown; grid?: unknown; tiles?: unknown; shiftX?: unknown; shiftY?: unknown; background?: unknown }): SceneTile[] {
  const r = sceneRectOf(scene)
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
      src: typeof tex.src === 'string' ? tex.src : '',
      fit: FITS.has(String(tex.fit)) ? tex.fit as SceneTile['fit'] : 'fill',
      mirrorX: sx < 0, mirrorY: sy < 0, kind: 'tile',
      order: [num(t.elevation), num(t.sort, i)],
      levels: Array.isArray(t.levels) ? t.levels.filter((x): x is string => typeof x === 'string') : [],
    })
  }
  // 前景图（官方 Foreground Image）：盖满整个场景（官方会缩放到和背景一样大），画在这一层的顶部高度（Level.elevation.top，tile-edit.ts foregroundElevation）；高度不低于它的图块盖在前景上面；v14 写在各层级 levels[].foreground，v13 及以前写在场景 foreground
  const fg = (src: unknown, levels: string[], elevation: unknown): void => {
    if (typeof src !== 'string' || !src || r.width <= 0 || r.height <= 0) return
    out.push({ id: `foreground:${levels[0] ?? ''}`, x: 0, y: 0, width: r.width, height: r.height, px: 0, py: 0, rotation: 0, alpha: 1, hidden: false, src, fit: 'fill', mirrorX: false, mirrorY: false, kind: 'foreground', order: [num(elevation, 1e9), -1], levels })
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

/**
 * 这一层的底图在官方场景里有没有被作者挪过 / 缩放 / 旋转（v14 levels[].textures：offsetX / offsetY / scaleX / scaleY / rotation；fit 不是 fill）：
 * 有 = 返回一句说明（画布仍按原图原位置画，没有套用这些变换，图块和图钉的位置可能对不上底图）；没有 = null。
 */
export function levelTextureNote(scene: { levels?: unknown }, levelId: string): string | null {
  const l = (Array.isArray(scene.levels) ? scene.levels : []).find((x): x is Doc => isObject(x) && x._id === levelId)
  const t = l && isObject(l.textures) ? l.textures : null
  if (!t) return null
  const moved = num(t.offsetX) !== 0 || num(t.offsetY) !== 0, scaled = num(t.scaleX, 1) !== 1 || num(t.scaleY, 1) !== 1, turned = num(t.rotation) !== 0, fitted = typeof t.fit === 'string' && t.fit !== 'fill'
  if (!moved && !scaled && !turned && !fitted) return null
  return `原场景里这一层的底图${[moved && '挪过位置', scaled && '缩放过', turned && '旋转过', fitted && `按「${String(t.fit)}」方式适配`].filter(Boolean).join('、')}，这里按原图原位置画，没有套用；图块、图钉的位置可能和底图对不上。`
}
