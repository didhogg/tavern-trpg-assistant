// 统一写入（P8-F F3）：地图里改要素 / 删要素 / 改形状 / 撤销重做 / 改图层 / 删图层，旧导入、手画、新来源走同一组函数。
//   旧导入、手画 = 存档 map.layers[]，照原来的纯函数改（core/map/layers.ts）；
//   新来源 = 只写来源记录里对原对象的修改（edits：jsonDiff 写法的差别；删除 = 删除标记），原件、读取缓存一个字节不动，
//   也绝不拿显示缓存整份覆盖原对象——差别只记改了的键，形状改了才记新形状。
//   撤销 / 重做按「这条修改的原样」整条换回：新来源换回的是 edits 里这一格，不是缓存里的要素。
import type { Geometry } from 'geojson'
import { clone, isObject } from '../../saves/state'
import * as legacy from '../layers'
import type { LayerStyle } from '../layers'
import { DELETED, editKey, patchSource, setLayerSettings, type Doc, type SourceDoc } from '../sources/records'
import type { LayerSetting } from '../sources/types'
import { REL_FIELDS } from '../relations'
import { parseSourceLayerId } from './views'

/** 撤销记录里新来源要素的原样：这条修改本身（null = 没改过）。 */
const EDIT = '$edit'

function editsOf(raw: unknown, source: string): Record<string, Doc> {
  const s = (isObject(raw) && Array.isArray(raw.sources) ? raw.sources : []).find((x) => isObject(x) && x.id === source) as SourceDoc | undefined
  if (!s) throw new Error(`找不到来源：${source}`)
  return s.edits ?? {}
}
/** 改一条来源里几个原对象的修改（fn 拿到当前这格、交回新的；交回 null / 空 = 去掉这格）。 */
function editObjects(raw: unknown, source: string, item: string, ids: readonly string[], fn: (cur: Doc | undefined) => Doc | null): Record<string, unknown> {
  return patchSource(raw, source, (s) => {
    const edits = { ...(s.edits ?? {}) }
    for (const id of ids) {
      const k = editKey(item, id)
      const next = fn(edits[k] ? clone(edits[k]) : undefined)
      if (next && Object.keys(next).length) edits[k] = next; else delete edits[k]
    }
    const { edits: _e, ...rest } = s
    return Object.keys(edits).length ? { ...rest, edits } : rest
  })
}

/** 批量改要素属性（只改给的键；值 = undefined 删掉这个键）。新来源：记成属性差别，原属性不动。 */
export function setFeatureProps(raw: unknown, layerId: string, ids: readonly string[], props: Record<string, unknown>): Record<string, unknown> {
  const src = parseSourceLayerId(layerId)
  if (!src) return legacy.setFeatureProps(raw, layerId, ids, props)
  return editObjects(raw, src.source, src.item, ids, (cur) => {
    const e: Doc = cur ?? {}
    if (e[DELETED]) return e
    const p: Doc = isObject(e.properties) ? { ...e.properties } : {}
    for (const [k, v] of Object.entries(props)) {
      delete p[k]; delete p[`-=${k}`]
      // 整个值换掉（同旧数据 setFeatureProps）：值是对象时先记删除再记新值，叠的时候不会和原值逐键合并
      if (v === undefined) p[`-=${k}`] = null
      else { if (isObject(v)) p[`-=${k}`] = null; p[k] = clone(v) }
    }
    return { ...e, properties: p }
  })
}

/** 批量删要素。新来源：记删除标记（原件里还在，[还原] = 去掉标记）。 */
export function deleteFeatures(raw: unknown, layerId: string, ids: readonly string[]): Record<string, unknown> {
  const src = parseSourceLayerId(layerId)
  if (!src) return legacy.deleteFeatures(raw, layerId, ids)
  return editObjects(raw, src.source, src.item, ids, (cur) => ({ ...(cur ?? {}), [DELETED]: true }))
}

/** 换一条要素的形状。旧数据：第一次改时把原形状记进要素（keepOrigin）；新来源：原形状本来就在原件里，只记新形状。 */
export function setFeatureGeometry(raw: unknown, layerId: string, id: string, geometry: Geometry, keepOrigin: boolean): Record<string, unknown> {
  const src = parseSourceLayerId(layerId)
  if (!src) return legacy.setFeatureGeometry(raw, layerId, id, geometry, keepOrigin)
  return editObjects(raw, src.source, src.item, [id], (cur) => ({ ...(cur ?? {}), geometry: clone(geometry) }))
}

/** 恢复原位。新来源：去掉记下的新形状（属性的修改留着）。 */
export function restoreFeature(raw: unknown, layerId: string, id: string): Record<string, unknown> {
  const src = parseSourceLayerId(layerId)
  if (!src) return legacy.restoreFeature(raw, layerId, id)
  return editObjects(raw, src.source, src.item, [id], (cur) => { if (!cur) return null; const { geometry: _g, ...rest } = cur; return rest })
}

/** 用户挂在对象上的东西（笔记、图片、关联、网页链接、库内容）：和「改过作者写的内容」是两回事，恢复原样时不动。 */
export const ATTACHED: ReadonlySet<string> = new Set(['note', 'images', ...Object.values(REL_FIELDS)])
/** 一个导入对象所有「本战役改过」的内容一次恢复（位置、名称、类型、外观、其它属性），回到原件的样子；挂着的笔记、关联留着。手画 / 旧导入没有原件可回，不能用。 */
export function restoreAllEdits(raw: unknown, layerId: string, id: string): Record<string, unknown> {
  const src = parseSourceLayerId(layerId)
  if (!src) throw new Error('这是手画或旧版导入的内容，没有原来的样子可以恢复')
  return editObjects(raw, src.source, src.item, [id], (cur) => {
    const kept = Object.entries(cur && isObject(cur.properties) ? cur.properties : {}).filter(([k]) => ATTACHED.has(k))
    return kept.length ? { properties: Object.fromEntries(kept) } : null
  })
}

/** 一条要素的原样（撤销记录用）。新来源：这条修改本身（没改过 = { $edit: null }）。 */
export function rawFeature(raw: unknown, layerId: string, id: string): Record<string, unknown> | null {
  const src = parseSourceLayerId(layerId)
  if (!src) return legacy.rawFeature(raw, layerId, id)
  const e = editsOf(raw, src.source)[editKey(src.item, id)]
  return { [EDIT]: e ? clone(e) : null }
}

/** 撤销 / 重做：整条换回给的原样。新来源：这条修改整格换回（null = 去掉修改，回到原件的样子）。 */
export function putRawFeature(raw: unknown, layerId: string, id: string, feature: Record<string, unknown> | null, at?: number): Record<string, unknown> {
  const src = parseSourceLayerId(layerId)
  if (!src) return legacy.putRawFeature(raw, layerId, id, feature, at)
  const e = feature && isObject(feature[EDIT]) ? feature[EDIT] as Doc : null
  return editObjects(raw, src.source, src.item, [id], () => (e ? clone(e) : null))
}

// ───────── 图层（地图用途设置）：只影响这张图上的这一层 ─────────
// 新来源写这张图的用途设置（来源记录 uses[].view）；旧数据写图层自己身上（旧图层本来就只属于一张图）。
type LayerTarget = { source: string; use: string; item: string }
const split = (layerIds: readonly string[]): { sources: LayerTarget[]; legacy: Set<string> } => {
  const sources: LayerTarget[] = [], legacy = new Set<string>()
  for (const id of layerIds) { const p = parseSourceLayerId(id); if (p) sources.push(p); else legacy.add(id) }
  return { sources, legacy }
}
/** 旧图层身上的字段改一下（找不到 = 报错，不静默）。 */
function patchLegacy(raw: Record<string, unknown>, ids: ReadonlySet<string>, fn: (l: Doc) => Doc): Record<string, unknown> {
  if (!ids.size) return raw
  const list = Array.isArray(raw.layers) ? raw.layers : []
  let found = 0
  const layers = list.map((l) => { if (!isObject(l) || !ids.has(String(l.id))) return l; found++; return fn({ ...l }) })
  if (found !== ids.size) throw new Error('有图层找不到，没有改')
  return { ...raw, layers }
}
const base = (raw: unknown): Record<string, unknown> => ({ ...(isObject(raw) ? raw : {}) })

/** 删一层 = 删除标记：新来源记在这张图的子层设置；旧数据记在图层上。要素、对原对象的修改、笔记挂接都留着，restoreLayer 还原。 */
export function deleteLayer(raw: unknown, layerId: string): Record<string, unknown> {
  const { sources, legacy } = split([layerId])
  return patchLegacy(sources.length ? setLayerSettings(raw, sources, { removed: true }) : base(raw), legacy, (l) => ({ ...l, removed: true }))
}
/** 还原删掉的一层（去掉删除标记）。 */
export function restoreLayer(raw: unknown, layerId: string): Record<string, unknown> {
  const { sources, legacy } = split([layerId])
  return patchLegacy(sources.length ? setLayerSettings(raw, sources, { removed: undefined }) : base(raw), legacy, (l) => { const { removed: _r, ...rest } = l; return rest })
}

/**
 * 回收站里彻底删除一层（驾驶员 12-15 批准）：不能还原。
 *   旧数据 / 手画层：图层连同它的要素从地图块里去掉（挂在要素上的笔记留着，只是挂的对象没了）。
 *   新来源子层：这张图上记「彻底删除」（removed + purged：不显示、不进回收站）。原件字节、同来源的其余子层、别的图、
 *   同来源共用的修改（edits 是各图共用的）、笔记都不动——别的图可能还在用同一份数据。
 */
export function purgeLayer(raw: unknown, layerId: string): Record<string, unknown> {
  const { sources, legacy } = split([layerId])
  if (sources.length) return setLayerSettings(raw, sources, { removed: true, purged: true })
  const r = base(raw)
  const list = Array.isArray(r.layers) ? r.layers : []
  if (!list.some((l) => isObject(l) && legacy.has(String(l.id)))) throw new Error('有图层找不到，没有改')
  return { ...r, layers: list.filter((l) => !(isObject(l) && legacy.has(String(l.id)))) }
}

/** 改一层自己的字段（名字、样式）。新来源：记进这张图的子层设置（不改原件里的图层名）。 */
export function patchLayer(raw: unknown, layerId: string, patch: { name?: string; style?: LayerStyle; level?: string | null }): Record<string, unknown> {
  const src = parseSourceLayerId(layerId)
  if (!src) return legacy.patchLayer(raw, layerId, patch)
  if (patch.level !== undefined) throw new Error('新来源的子层挂在哪一层由来源的用途定，不在图层上改')
  return setLayerSettings(raw, [src], { ...(patch.name !== undefined ? { label: patch.name } : {}), ...(patch.style !== undefined ? { style: patch.style } : {}) })
}

/** 存档里的显示开关（可一次给多层；新来源 / 旧数据同一种写法）。visible = undefined 回到默认（新来源 = 作者默认；旧数据 = 看本机界面态）。 */
export function setLayerVisible(raw: unknown, layerIds: readonly string[], visible: boolean | undefined): Record<string, unknown> {
  const { sources, legacy } = split(layerIds)
  const next = sources.length ? setLayerSettings(raw, sources, { visible }) : base(raw)
  return patchLegacy(next, legacy, (l) => { if (visible === undefined) { const { visible: _v, ...rest } = l; return rest } return { ...l, visible } })
}

/** 子层的空间计算、名称字段、坐标解释（可一次设多层）。旧数据记在图层自己身上（spatial / fields.name），新来源记在这张图的子层设置里。值 = undefined 回到默认。 */
export type SpatialChange = Partial<Pick<LayerSetting, 'nearby' | 'chain' | 'name' | 'category' | 'icon' | 'coords' | 'xCol' | 'yCol' | 'coordType'>>
export function setLayerSpatial(raw: unknown, layerIds: readonly string[], change: SpatialChange): Record<string, unknown> {
  const { sources, legacy } = split(layerIds)
  if (legacy.size && ('coords' in change || 'xCol' in change || 'yCol' in change || 'coordType' in change)) throw new Error('旧图层的坐标在导入时已经定了，这里只改新来源的')
  const next = sources.length ? setLayerSettings(raw, sources, change) : base(raw)
  return patchLegacy(next, legacy, (l) => {
    const spatial: Doc = isObject(l.spatial) ? { ...l.spatial } : {}
    for (const k of ['nearby', 'chain'] as const) if (k in change) { if (change[k] === undefined) delete spatial[k]; else spatial[k] = change[k] }
    const fields: Doc = isObject(l.fields) ? { ...l.fields } : {}
    for (const k of ['name', 'category', 'icon'] as const) if (k in change) { if (change[k] === undefined) delete fields[k]; else fields[k] = change[k] }
    const out: Doc = { ...l, fields }
    if (Object.keys(spatial).length) out.spatial = spatial; else delete out.spatial
    return out
  })
}

/**
 * 改一条要素的名字（M4 B1，一次写入）：图层有名称字段 = 直接写该字段；没有 = 同一步先把这层的名称字段设成 `name` 再写值
 * （导入的层用这张图的子层设置，旧层写 fields.name，都是现成的写法，不新增存档结构）。
 */
export function renameFeatureWrite(raw: unknown, layerId: string, id: string, nameField: string | undefined, name: string): Record<string, unknown> {
  const field = nameField ?? 'name'
  const base = nameField ? (raw as Record<string, unknown>) : setLayerSpatial(raw, [layerId], { name: field })
  return setFeatureProps(base, layerId, [id], { [field]: name })
}

// ───────── 数据表：看哪些格子改过、把一个格子回到原文件里的值（P8-4 4B，设计 B2-2） ─────────
/** 一个对象里哪些属性被你改过（来源的修改里记着的属性名；旧导入 / 手画没有记原值，交空）。 */
export function editedProps(raw: unknown, layerId: string, id: string): string[] {
  const src = parseSourceLayerId(layerId)
  if (!src) return []
  const e = editsOf(raw, src.source)[editKey(src.item, id)]
  if (!e || e[DELETED] || !isObject(e.properties)) return []
  return [...new Set(Object.keys(e.properties).map((k) => (k.startsWith('-=') ? k.slice(2) : k)))]
}

/** 一个格子回到原文件里的值：只去掉这个属性的修改，别的修改留着；这个对象的修改去光了就整条去掉。 */
export function resetFeatureProp(raw: unknown, layerId: string, id: string, prop: string): Record<string, unknown> {
  const src = parseSourceLayerId(layerId)
  if (!src) throw new Error('这份数据是旧版导入或手画的，没有记原来的值，不能重置')
  return editObjects(raw, src.source, src.item, [id], (cur) => {
    if (!cur) return null
    const p: Doc = isObject(cur.properties) ? { ...cur.properties } : {}
    delete p[prop]; delete p[`-=${prop}`]
    const { properties: _p, ...rest } = cur
    return Object.keys(p).length ? { ...rest, properties: p } : rest
  })
}
