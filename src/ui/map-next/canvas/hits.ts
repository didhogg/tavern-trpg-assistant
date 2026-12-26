// 画布上这个位置指着谁：点选、从左栏拖笔记过来，问的是同一个，次序也一样。要素（点、线、面，最该选的在前）> SVG 底图里的图形 > 场景物件（棋子、图钉、门窗、灯、声、绘图、图块、区域、墙）。
//   场景物件只在画出来的里面找；要素已经单独列出的旧键不重复。
import type { Pt } from '../../../core/map/grid'
import { featureHolder } from '../../../core/map/note-places'
import { hitObjects } from '../../../core/map/scene-view'
import { lightMarkerHitRadius } from '../../../core/map/vendor/atlas-lights/lightMarker'
import type { HolderRef } from '../../../core/map/refs'
import type { SvgEntity } from '../../../core/map/svg-entities'
import type { useMapStore } from '../../../stores/map'
import { hitStack, type HitStack } from '../tool-select'

/** holder = 它自己的编号，笔记能写在它身上；没有（底图里画着的一个图形）= 只能在原地插图钉（稿 §3.2.1）。 */
/** id = 叠选卡和选中用的那个：要素键、图块 / 图钉的编号、场景物件的「集合:编号」。 */
export interface Hit { kind: 'feature' | 'svg' | 'tile' | 'pin' | 'object'; id: string; holder?: HolderRef }
/** 右键、长按这个位置，能写在谁身上：单击会出叠选卡的，那几个都列；不然就是单击会选中的那一个。没有自己编号的（底图里画着的图形）、空地 = 空，只能在原地插图钉。 */
export const writeOn = (order: readonly Hit[], tier: readonly string[] | null): HolderRef[] =>
  (tier ? order.filter((h) => tier.includes(h.id)) : order.slice(0, 1)).flatMap((h) => (h.holder ? [h.holder] : []))
/** 单击出不出「这里有几个」：要素照原来的分档；点到场景物件时，只要合起来不止一件（种类不同也算）就全列。 */
export function cardKeys(order: readonly Hit[], tier: readonly string[] | null): string[] | null {
  const pickable = order.filter((h) => h.kind !== 'svg')
  return pickable.some((h) => h.kind !== 'feature') && pickable.length > 1 ? pickable.map((h) => h.id) : tier ? [...tier] : null
}
export function hitsAt(map: ReturnType<typeof useMapStore>, p: Pt, scale: number, touch = false): { stack: HitStack; order: Hit[] } {
  // 图里哪些点得到：只有标出的地点，并且在左栏勾着、不是只看（左栏里没有这一层的老图不管勾）。散字（标题、比例尺、一个个字母）、只分层用的组不算东西，点到等于点空地
  const listed = map.sceneLayers.some((l) => l.meta?.paintedByBase), ok = (x: SvgEntity): boolean => { if (!x.place) return false; const mine = map.svgObjectOf(x.id); return mine === null ? !listed : !map.isBehind(mine) }
  const stack = hitStack(map.pickItems, p, scale, touch), svgHit = map.svgIndex?.hit(p.x, p.y, ok), mine = svgHit ? map.svgObjectOf(svgHit.id) : null
  // 这个图形是左栏里的一个地点（或它的港口、名字标签）：当那个对象选；不是才当普通图形
  if (mine && !stack.markers.includes(mine) && !stack.lines.includes(mine) && !stack.regions.includes(mine)) { stack.markers.push(mine); stack.order.unshift(mine) }
  const svg = mine ? null : svgHit
  const scene = map.current?._id ?? ''
  const embedded = (field: string, id: string): HolderRef => ({ kind: 'embedded', scene, field, id })
  // 图块、图钉和别的场景物件一起按先后排；图块照实际旋转后的矩形、只认画着的
  const tileIds = new Set(map.sceneTilesAtPoint(p))
  const things = hitObjects(map.sceneObjects.paint.filter((i) => i.collection !== 'tiles' || tileIds.has(i.id)), p.x, p.y, 8 / scale, lightMarkerHitRadius(scale))
  return { stack, order: [
    ...stack.order.map((id): Hit => ({ kind: 'feature', id, holder: featureHolder(id) })), ...(svg ? [{ kind: 'svg' as const, id: svg.id }] : []),
    ...things.filter((i) => i.collection !== 'levels').map((i): Hit => (i.collection === 'tiles' ? { kind: 'tile', id: i.id, holder: embedded('tiles', i.id) } : i.pinned ? { kind: 'pin', id: i.id, holder: embedded('notes', i.id) } : { kind: 'object', id: i.key, holder: embedded(i.collection, i.id) })),
  ] }
}
