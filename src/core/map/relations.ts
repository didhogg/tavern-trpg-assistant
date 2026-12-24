// [关联]（骨架 §0.5、§7.3.3，驾驶员 12-14）：不建关系表——自身轻字段 + 笔记正文里的链接 + 现算反查。
//   轻字段（与参考图 images[] 同级）：要素 properties / 地图 Scene flags 上的 relatedPlaces[]（手动相关地点，只存发起方）、
//   links[]（网页链接，layer-types.ts LayerLink）、libRefs[]（绑定库内容 = 作者原样的库标签 / 人物链接）。
//   「相关地点」一行 = 一个目标，来源合并去重：手动关联 / 所属区域 / 笔记提及（{@area}）/ 被提及 / 被关联 / 父图入口（④ 反查）。
import type { LayerLink, LayerLinkKind } from './layer-types'
import { areaKey, linksIn } from './note-tags'
import { areasOfLayers, featureTo, type MapLayer } from './layers'
import { areaChain, areasAt, placePath, regionPath } from './spatial'
import { noteRefs, type NoteHolder } from './journal'
import { MAP_FLAG } from './data'

type Row = Record<string, unknown>
const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

/** 挂关联的一方：地图上的要素（键 = 图层/要素）或整张地图。 */
export type Holder = { kind: 'feature'; key: string } | { kind: 'scene'; id: string }
/** 相关地点的目标键：要素键「图层/要素」，或「scene:地图编号」。 */
export const holderKey = (h: Holder): string => (h.kind === 'scene' ? `scene:${h.id}` : h.key)
export const holderOfKey = (k: string): Holder => (k.startsWith('scene:') ? { kind: 'scene', id: k.slice(6) } : { kind: 'feature', key: k })

/** 轻字段名（要素 properties / 地图 flags 同名）。 */
export const REL_FIELDS = { places: 'relatedPlaces', links: 'links', lib: 'libRefs' } as const

export const readKeys = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && !!x))] : [])
const LINK_KINDS = new Set<LayerLinkKind>(['wikipedia', 'official', 'review', 'source', 'custom'])
/** 网页链接：坏的条目跳过。 */
export function readLinks(v: unknown): LayerLink[] {
  if (!Array.isArray(v)) return []
  return v.flatMap((x, i) => {
    if (!isObject(x) || typeof x.url !== 'string' || !x.url) return []
    const kind = LINK_KINDS.has(x.kind as LayerLinkKind) ? x.kind as LayerLinkKind : 'custom'
    return [{ ...(x as Row), id: typeof x.id === 'string' && x.id ? x.id : `link:${i}`, kind, title: typeof x.title === 'string' && x.title ? x.title : x.url, url: x.url } as LayerLink]
  })
}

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

export type RelSource = 'manual' | 'region' | 'mention' | 'mentioned' | 'linked' | 'entrance'
export const REL_SOURCE_LABEL: Record<RelSource, string> = { manual: '手动关联', region: '所属区域', mention: '笔记提及', mentioned: '被提及', linked: '被关联', entrance: '父图入口' }
const ORDER: RelSource[] = ['manual', 'mention', 'region', 'mentioned', 'linked', 'entrance']
export interface RelRow { key: string; sources: RelSource[]; manual: boolean }

export interface RelInput {
  self: Holder
  /** 自己所在的地图（要素 = 图层所在；地图 = 自己）。 */
  selfScene: string | null
  layers: readonly MapLayer[]
  scenes: readonly Row[]
  /** 每条笔记正文提到的要素键。 */
  mentions: ReadonlyMap<string, readonly string[]>
  /** 每条笔记挂在哪（journal.ts noteHolders）。 */
  holders: ReadonlyMap<string, readonly NoteHolder[]>
  /** 所属区域（要素键，store 按坐标算好；地图 = 空）。 */
  regions: readonly string[]
}

const sceneFlag = (s: Row, field: string): unknown => { const f = isObject(s.flags) ? s.flags[MAP_FLAG] : null; return isObject(f) ? f[field] : undefined }

/** 相关地点（现算，合并去重）：手动的在前，其余按来源顺序。 */
export function relatedRows(i: RelInput): RelRow[] {
  const me = holderKey(i.self)
  const rows = new Map<string, Set<RelSource>>()
  const add = (key: string, src: RelSource) => { if (key && key !== me) { const s = rows.get(key) ?? new Set(); s.add(src); rows.set(key, s) } }
  const selfScene = i.self.kind === 'scene' ? i.scenes.find((s) => s._id === (i.self as { id: string }).id) : null
  const selfFeature = i.self.kind === 'feature' ? findIn(i.layers, i.self.key) : null
  // 手动关联
  for (const k of readKeys(selfFeature ? selfFeature.properties[REL_FIELDS.places] : selfScene ? sceneFlag(selfScene, REL_FIELDS.places) : null)) add(k, 'manual')
  // 笔记提及：挂在自己身上的笔记正文里 {@area}
  const own = selfFeature ? noteRefs(selfFeature.properties.note) : typeof selfScene?.journal === 'string' ? [selfScene.journal] : []
  for (const n of own) for (const k of i.mentions.get(n) ?? []) add(k, 'mention')
  for (const k of i.regions) add(k, 'region')
  // 被提及：别处的笔记正文 @ 到我 → 挂那条笔记的地方
  for (const [n, keys] of i.mentions) if (keys.includes(me)) for (const h of i.holders.get(n) ?? []) add(h.kind === 'scene' ? `scene:${h.scene}` : h.key, 'mentioned')
  // 被关联：别人的手动关联指到我
  for (const l of i.layers) for (const f of l.features) if (readKeys(f.properties[REL_FIELDS.places]).includes(me)) add(`${l.id}/${f.id}`, 'linked')
  for (const s of i.scenes) if (readKeys(sceneFlag(s, REL_FIELDS.places)).includes(me)) add(`scene:${String(s._id)}`, 'linked')
  // 父图入口：别的图上 ④ 通往我所在这张图的要素
  if (i.selfScene) for (const l of i.layers) if (l.scene !== i.selfScene) for (const f of l.features) if (featureTo(f).includes(i.selfScene)) add(`${l.id}/${f.id}`, 'entrance')
  const out = [...rows].map(([key, s]) => ({ key, sources: ORDER.filter((o) => s.has(o)), manual: s.has('manual') }))
  return out.sort((a, b) => ORDER.indexOf(a.sources[0]!) - ORDER.indexOf(b.sources[0]!))
}

function findIn(layers: readonly MapLayer[], key: string) {
  const i = key.indexOf('/')
  return i < 0 ? null : layers.find((l) => l.id === key.slice(0, i))?.features.find((f) => f.id === key.slice(i + 1)) ?? null
}
