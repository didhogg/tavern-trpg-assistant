// 以前加的关联（骨架 §0.5、§7.3.3）存在地点、地图自己的格子里；格子叫什么、正文里指到哪些地点、一个地点在哪几块区域里。新的关联在 rel-edit.ts、links-of.ts。
//   轻字段（与参考图 images[] 同级）：要素 properties / 地图 Scene flags 上的 relatedPlaces[]（手动相关地点，只存发起方）、
//   links[]（网页链接，layer-types.ts LayerLink）、libRefs[]（绑定库内容 = 作者原样的库标签 / 人物链接）。
import { areaKey, linksIn } from './note-tags'
import { areasOfLayers, type MapLayer } from './layers'
import { areaChain, areasAt, placePath, regionPath } from './spatial'

/** 挂关联的一方：地图上的要素（键 = 图层/要素）或整张地图。 */
export type Holder = { kind: 'feature'; key: string } | { kind: 'scene'; id: string }

/** 轻字段名（要素 properties / 地图 flags 同名）。 */
export const REL_FIELDS = { places: 'relatedPlaces', links: 'links', lib: 'libRefs' } as const

export const readKeys = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && !!x))] : [])
/** 正文里指到的要素键（笔记提及）：{@area 显示字|要素键}，和放成卡片的地点、地图。 */
export function areaMentions(entries: unknown): string[] {
  const out = new Set<string>()
  for (const m of JSON.stringify(entries ?? null).matchAll(/\{@area [^|}]*\|([^|}]+)\}/g)) out.add(m[1]!)
  for (const l of linksIn(entries)) { const key = areaKey(l.target); if (key) out.add(key) }
  return [...out]
}

/** 一个点所在的区块（要素键，小 → 大，同 placeChain，含洞、多面）；self = 区块自己时只取它的上级。 */
export function containingRegions(regionLayers: readonly MapLayer[], point: { x: number; y: number }, self?: string): string[] {
  const ix = areasOfLayers(regionLayers)
  const start = (self ? ix.areas.find((a) => a.key === self) : undefined) ?? areasAt(ix, point.x, point.y)[0]
  return areaChain(ix, start, point.x, point.y).map((a) => a.key).filter((k) => k !== self)
}

/** 左栏【笔记】分组用的那条（大的在外）：每块区域只有一个上级，所以在左栏只出现一次。self = 东西自己就是一块区域时，只取它的上级。 */
export function areaPathOf(regionLayers: readonly MapLayer[], point: { x: number; y: number }, self?: string): string[] {
  const ix = areasOfLayers(regionLayers)
  return self && ix.shapes.has(self) ? regionPath(ix, self).slice(0, -1) : placePath(ix, point.x, point.y)
}
