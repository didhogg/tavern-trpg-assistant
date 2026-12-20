// 场景图块的点选（P8-5B2，设计 §9.5）：命中范围 = 旋转后的实际矩形（外接框里、图块外的点不算）；同一位置几个图块时先选上面的（叠放顺序大的）。纯函数。
import type { SceneTile } from './scene-frame'

/** 点 (px, py)（场景像素）在不在这个图块旋转后的实际矩形里：把点绕图块的旋转中心（锚点）反向转回去，再按没旋转的矩形判断。 */
export function tileContains(t: Pick<SceneTile, 'x' | 'y' | 'width' | 'height' | 'px' | 'py' | 'rotation'>, px: number, py: number): boolean {
  const a = (-t.rotation * Math.PI) / 180
  const dx = px - t.px, dy = py - t.py
  const x = t.px + dx * Math.cos(a) - dy * Math.sin(a), y = t.py + dx * Math.sin(a) + dy * Math.cos(a)
  return x >= t.x && x <= t.x + t.width && y >= t.y && y <= t.y + t.height
}

/**
 * 这个位置命中的图块，上面的在前（tiles 要是按叠放从下到上排好的，sceneTilesOf 的顺序）。
 * limited = 限知：作者隐藏的不参与（和画布一样完全不存在）。level 给了就只看属于这一层的（levels 空 = 每层都有）。
 */
export function tilesAt(tiles: readonly SceneTile[], px: number, py: number, opts: { level?: string; limited?: boolean } = {}): SceneTile[] {
  return tiles.filter((t) => (!opts.limited || !t.hidden) && (!opts.level || !t.levels.length || t.levels.includes(opts.level)) && tileContains(t, px, py)).reverse()
}
