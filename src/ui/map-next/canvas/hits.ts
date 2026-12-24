// 画布上这个位置指着谁：点选、从左栏拖笔记过来，问的是同一个，次序也一样。要素（点、线、面，最该选的在前）> SVG 底图里的图形 > 图块。
import type { Pt } from '../../../core/map/grid'
import { featureHolder } from '../../../core/map/note-places'
import type { HolderRef } from '../../../core/map/refs'
import type { SvgEntity } from '../../../core/map/svg-entities'
import type { useMapStore } from '../../../stores/map'
import { hitStack, type HitStack } from '../tool-select'

/** holder = 它自己的编号，笔记能写在它身上；没有（底图里画着的一个图形）= 只能在原地插图钉（稿 §3.2.1）。 */
export interface Hit { kind: 'feature' | 'svg' | 'tile'; id: string; holder?: HolderRef }
export function hitsAt(map: ReturnType<typeof useMapStore>, p: Pt, scale: number, touch = false): { stack: HitStack; order: Hit[] } {
  // 图里哪些点得到：只有标出的地点，并且在左栏勾着、不是只看（左栏里没有这一层的老图不管勾）。散字（标题、比例尺、一个个字母）、只分层用的组不算东西，点到等于点空地
  const listed = map.sceneLayers.some((l) => l.meta?.paintedByBase), ok = (x: SvgEntity): boolean => { if (!x.place) return false; const mine = map.svgObjectOf(x.id); return mine === null ? !listed : !map.isBehind(mine) }
  const stack = hitStack(map.pickItems, p, scale, touch), svgHit = map.svgIndex?.hit(p.x, p.y, ok), mine = svgHit ? map.svgObjectOf(svgHit.id) : null
  // 这个图形是左栏里的一个地点（或它的港口、名字标签）：当那个对象选；不是才当普通图形
  if (mine && !stack.markers.includes(mine) && !stack.lines.includes(mine) && !stack.regions.includes(mine)) { stack.markers.push(mine); stack.order.unshift(mine) }
  const svg = mine ? null : svgHit
  const scene = map.current?._id ?? ''
  return { stack, order: [
    ...stack.order.map((id): Hit => ({ kind: 'feature', id, holder: featureHolder(id) })), ...(svg ? [{ kind: 'svg' as const, id: svg.id }] : []),
    ...map.sceneTilesAtPoint(p).map((id): Hit => ({ kind: 'tile', id, holder: { kind: 'embedded', scene, field: 'tiles', id } })),
  ] }
}
