// 画布上这个位置指着谁：点选、从左栏拖笔记过来，问的是同一个，次序也一样。分三档：点（棋子、图钉、门窗、灯、声、要素里的点）> 线（墙、画的线、要素里的线）
//   > 面（区域、图块、绘图、要素里的面、图钉的房间），面里小的在前。透明的图块、铺满场景八成以上的图块点不中。
//   场景物件只在画出来的里面找；要素已经单独列出的旧键不重复。
import type { Pt } from '../../../core/map/grid'
import { featureHolder } from '../../../core/map/note-places'
import { tokenFlags } from '../../../core/map/token-data'
import { hitObjects, type ViewItem } from '../../../core/map/scene-view'
import { sceneRectOf, tileCorners } from '../../../core/map/scene-frame'
import { handlesOf } from '../../../core/map/measure-template'
import { lightMarkerHitRadius } from '../../../core/map/vendor/atlas-lights/lightMarker'
import type { HolderRef } from '../../../core/map/refs'
import type { SvgEntity } from '../../../core/map/svg-entities'
import type { useMapStore } from '../../../stores/map'
import { hitStack, type HitStack } from '../tool-select'

/** holder = 它自己的编号，笔记能写在它身上；没有（底图里画着的一个图形）= 只能在原地插图钉（稿 §3.2.1）。 */
/** id = 叠选卡和打开用的那个：要素键、底图图形的编号、场景里的东西（thing）一律「集合:编号」。 */
export interface Hit { kind: 'feature' | 'svg' | 'thing'; id: string; holder?: HolderRef; level: 'point' | 'line' | 'area'; /** 面的大小（画布像素²），小的在前。 */ size?: number }
/** 右键、长按这个位置，能写在谁身上：单击会出叠选卡的，那几个都列；不然就是单击会选中的那一个。没有自己编号的（底图里画着的图形）、空地 = 空，只能在原地插图钉。 */
export const writeOn = (order: readonly Hit[], tier: readonly string[] | null): HolderRef[] =>
  (tier ? order.filter((h) => tier.includes(h.id)) : order.slice(0, 1)).flatMap((h) => (h.holder ? [h.holder] : []))
/** 单击出不出「这里有几个」：2 个以上的点才弹，只列点；一个点直接选它；没有点才看要素里的线（照原来的分档）。面从来不弹。 */
export function cardKeys(order: readonly Hit[], tier: readonly string[] | null): string[] | null {
  const points = order.filter((h) => h.level === 'point')
  return points.length > 1 ? points.map((h) => h.id) : points.length || !tier || !tier.every((id) => order.some((h) => h.id === id && h.level === 'line')) ? null : [...tier]
}
type Ring = ReadonlyArray<readonly [number, number]>
const ringArea = (r: Ring): number => Math.abs(r.reduce((s, [x, y], i) => { const [nx, ny] = r[(i + 1) % r.length]!; return s + x * ny - nx * y }, 0)) / 2
const inRing = (p: Pt, r: Ring): boolean => r.reduce((inside, [x, y], i) => { const [px, py] = r[(i + r.length - 1) % r.length]!; return (y > p.y) !== (py > p.y) && p.x < ((px - x) * (p.y - y)) / (py - y) + x ? !inside : inside }, false)
/** 点中的那几块里最小的一块有多大。 */
const smallestAt = (p: Pt, rings: readonly Ring[]): number => Math.min(...rings.filter((r) => inRing(p, r)).map(ringArea), Infinity)
/** 旋转过的矩形和场景相交的面积（一条边一条边地裁）。 */
export function coveredArea(corners: Ring, width: number, height: number): number {
  let poly: Array<[number, number]> = corners.map(([x, y]) => [x, y])
  for (const [axis, limit, keepBelow] of [[0, 0, false], [0, width, true], [1, 0, false], [1, height, true]] as const) {
    const next: Array<[number, number]> = [], inside = (q: [number, number]): boolean => (keepBelow ? q[axis] <= limit : q[axis] >= limit)
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]!; if (inside(a)) next.push(a); if (inside(a) !== inside(b)) { const t = (limit - a[axis]) / (b[axis] - a[axis]); next.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } })
    poly = next
  }
  return ringArea(poly)
}
/** 来源图钉带着的房间（要素数据里标 own 的区块），按图钉的「集合:编号」认。没画着的图钉（左栏勾掉、限知看不见）不在里面。 */
export function roomsOf(map: Pick<ReturnType<typeof useMapStore>, 'objectItems' | 'objectRef'>): Array<{ thing: string; rings: Ring[] }> {
  return map.objectItems.regions.flatMap((r) => {
    if (!r.own) return []
    const h = map.objectRef({ kind: 'feature', layer: r.layerId, feature: String(r.id) }) as { kind: string; field?: string; id?: string }
    return h.kind === 'embedded' ? [{ thing: `${h.field}:${h.id}`, rings: r.polygons }] : []
  })
}
const levelOf = (i: ViewItem): Hit['level'] => (i.category === 'wall' || (i.category === 'drawing' && i.shape.type === 'path') ? 'line' : i.category === 'drawing' || i.category === 'region' || i.category === 'tile' || i.category === 'head' ? 'area' : 'point')
const sizeOf = (i: ViewItem, p: Pt): number => (i.shape.type === 'rect' ? i.shape.width * i.shape.height : i.shape.type === 'area' ? smallestAt(p, i.shape.polygons.map((rings) => rings[0] ?? [])) : Infinity)
export function hitsAt(map: ReturnType<typeof useMapStore>, p: Pt, scale: number, touch = false): { stack: HitStack; order: Hit[] } {
  // 图里哪些点得到：只有标出的地点，并且在左栏勾着、不是只看（左栏里没有这一层的老图不管勾）。散字（标题、比例尺、一个个字母）、只分层用的组不算东西，点到等于点空地
  const listed = map.sceneLayers.some((l) => l.meta?.paintedByBase), ok = (x: SvgEntity): boolean => { if (!x.place) return false; const mine = map.svgObjectOf(x.id); return mine === null ? !listed : !map.isBehind(mine) }
  const stack = hitStack(map.pickItems, p, scale, touch), svgHit = map.svgIndex?.hit(p.x, p.y, ok), mine = svgHit ? map.svgObjectOf(svgHit.id) : null
  // 这个图形是左栏里的一个地点（或它的港口、名字标签）：当那个对象选；不是才当普通图形
  if (mine && !stack.markers.includes(mine) && !stack.lines.includes(mine) && !stack.regions.includes(mine)) { stack.markers.push(mine); stack.order.unshift(mine) }
  const svg = mine ? null : svgHit
  const scene = map.current?._id ?? ''
  // 有人物卡的棋子，笔记和关联记在人物身上
  const embedded = (field: string, id: string): HolderRef => {
    const person = field === 'tokens' ? tokenFlags((map.current as { tokens?: Array<{ _id?: string }> } | null)?.tokens?.find((t) => t._id === id)).personId : undefined
    return person ? { kind: 'actor', actor: person } : { kind: 'embedded', scene, field, id }
  }
  // 图块照实际旋转后的矩形、只认画着的；透明的、铺满场景八成以上的不算点中
  const size = map.current as { width?: number; height?: number } | null, whole = (size?.width ?? 0) * (size?.height ?? 0)
  const tileIds = new Set(map.sceneTilesAtPoint(p))
  for (const t of map.sceneTiles) if (tileIds.has(t.id) && (t.alpha === 0 || (whole > 0 && coveredArea(tileCorners(t), size!.width!, size!.height!) >= whole * 0.8))) tileIds.delete(t.id)
  const things = hitObjects(map.sceneObjects.paint.filter((i) => i.collection !== 'tiles' || tileIds.has(i.id)), p.x, p.y, 8 / scale, lightMarkerHitRadius(scale))
  // 范围模板：不混进普通区域，单独从 sceneObjects.templates 算（手柄和身子分两档优先级；锁定的模板没有手柄、但点身子仍能选中解锁）
  const visibleTemplates = map.sceneObjects.templates.filter((t) => t.checked)
  const tplKeys = new Set(visibleTemplates.map((t) => t.key))
  const frame = map.current ? sceneRectOf(map.asWritten(map.current as never) as never) : { x: 0, y: 0 }
  const handleR = (touch ? 18 : 11) / scale, handleKeys = new Set<string>()
  for (const t of map.templates) {
    const key = `regions:${t.id}`
    if (!tplKeys.has(key) || t.locked) continue
    const h = handlesOf({ ...t.shape, x: t.shape.x - frame.x, y: t.shape.y - frame.y })
    if (Math.hypot(p.x - h.aim.x, p.y - h.aim.y) <= handleR || Math.hypot(p.x - h.move.x, p.y - h.move.y) <= handleR) handleKeys.add(key)
  }
  const tplHits = hitObjects(visibleTemplates, p.x, p.y, 8 / scale)
  const points = new Set(stack.markers), lines = new Set(stack.lines)
  const regionSize = (key: string): number => Math.min(...map.pickItems.regions.filter((r) => r.key === key).map((r) => smallestAt(p, r.polygons)), Infinity)
  const all: Hit[] = [
    ...stack.order.map((id): Hit => (points.has(id) ? { kind: 'feature', id, holder: featureHolder(id), level: 'point' } : lines.has(id) ? { kind: 'feature', id, holder: featureHolder(id), level: 'line' } : { kind: 'feature', id, holder: featureHolder(id), level: 'area', size: regionSize(id) })),
    ...(svg ? [{ kind: 'svg' as const, id: svg.id, level: 'area' as const, size: svg.box ? svg.box.w * svg.box.h : Infinity }] : []),
    ...things.filter((i) => i.collection !== 'levels').map((i): Hit => ({ kind: 'thing', id: i.key, holder: embedded(i.collection, i.id), level: levelOf(i), ...(levelOf(i) === 'area' ? { size: sizeOf(i, p) } : {}) })),
    ...tplHits.map((i): Hit => ({ kind: 'thing', id: i.key, holder: embedded(i.collection, i.id), level: 'area', size: sizeOf(i, p) })),
  ]
  // 命中未锁定模板的手柄但指针刚擦在轮廓边外一点：补进候选
  for (const key of handleKeys) {
    if (!all.some((h) => h.id === key)) {
      const id = key.slice(8)
      all.push({ kind: 'thing', id: key, holder: embedded('regions', id), level: 'area', size: 0 })
    }
  }
  // 点在房间空地上 = 指着那个图钉；图钉本身已经点中的不重复算
  for (const room of roomsOf(map)) if (!all.some((h) => h.id === room.thing)) { const at = smallestAt(p, room.rings); if (at < Infinity) { const [field, id] = room.thing.split(':'); all.push({ kind: 'thing', id: room.thing, holder: embedded(field!, id!), level: 'area', size: at }) } }
  // 唯一先后顺序：棋子 → 门、灯、点 → 模板的手柄 → 线、墙、图块 → 模板的身子 → 面、地点
  const priorityOf = (h: Hit): number => {
    if (h.kind === 'thing' && h.id.startsWith('tokens:')) return 0
    if (h.level === 'point') return 1
    if (h.kind === 'thing' && handleKeys.has(h.id)) return 2
    if (h.level === 'line' || (h.kind === 'thing' && h.id.startsWith('tiles:'))) return 3
    if (h.kind === 'thing' && tplKeys.has(h.id)) return 4
    return 5
  }
  return { stack, order: all.sort((a, b) => priorityOf(a) - priorityOf(b) || (a.level === 'area' ? (a.size ?? Infinity) - (b.size ?? Infinity) : 0)) }
}
