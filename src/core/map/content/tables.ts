// 资料表的图层（P8-rendering 支线 2）：当表用的来源（as = table）里的每个列表是一张表，编号写法和别的图层一样，只是用途键不带地图。
//   画布、要素树、附近都不列它（sourceViews 不出）；改格子、挂笔记、连关联认得它。features 里只有按编号单独取出来的几行，全表按页读。
//   同一个列表已经当数据列在图上的就认那一份，不另出一张表：一行只有一个编号。
import { homeOf } from './home'
import { layerNameOf, nameFieldOf, sourceLayerId, type LoadedSource } from './views'
import { clone, isObject, mergeDiff } from '../../saves/state'
import { DELETED, editKey, parseEditKey, settingOf, TABLE_USE, useKeyOf, type SourceDoc } from '../sources/records'
import { RECORD_FORMS } from '../sources/formats'
import type { CatalogItem, RecordExtra, SourceObject } from '../sources/types'
import type { MapFeature, MapLayer } from '../layers'

/** 这一项在哪几处当数据列着（一处都没有 = 只当表看）。 */
export const shownUses = (s: SourceDoc, it: Pick<CatalogItem, 'key'>): string[] => s.uses.filter((u) => u.as === 'data' && u.scene && !settingOf(s, it.key, useKeyOf(u)).purged).map(useKeyOf)
/** 这一项画在哪几处：列着，而且有位置。 */
export const drawnUses = (s: SourceDoc, it: CatalogItem): string[] => (homeOf(it) === 'feature' ? shownUses(s, it) : [])
export const tableUse = (s: SourceDoc) => s.uses.find((u) => u.as === 'table')
export const tableItems = (s: SourceDoc, l: Pick<LoadedSource, 'items'>): CatalogItem[] => (tableUse(s) ? l.items.filter((it) => it.what === 'thing' && !shownUses(s, it).length) : [])
/** 一项里的行认哪个图层编号；哪里都没有 = null。 */
export function layerOfItem(s: SourceDoc, it: CatalogItem): string | null {
  const shown = shownUses(s, it)[0]
  return shown ? sourceLayerId(s.id, shown, it.key) : tableUse(s) ? sourceLayerId(s.id, TABLE_USE, it.key) : null
}

const propsOf = (v: unknown): Record<string, unknown> => (isObject(v) ? (v.type === 'Feature' ? (isObject(v.properties) ? v.properties : {}) : v) : {})
/** 一行现在的样子（叠上修改；删了 = null）。 */
export function rowNow(s: SourceDoc, item: string, o: Pick<SourceObject, 'id' | 'value'>): Record<string, unknown> | null {
  const e = s.edits?.[editKey(item, o.id)], own = propsOf(o.value)
  if (!e) return own
  if (e[DELETED]) return null
  const next = { properties: clone(own) as Record<string, unknown> }
  mergeDiff(next, { properties: isObject(e.properties) ? e.properties : {} })
  return next.properties
}

export function tableViews(s: SourceDoc, loaded: LoadedSource, fixed: readonly string[] = []): MapLayer[] {
  const use = tableUse(s)
  return tableItems(s, loaded).map((it): MapLayer => {
    const name = nameFieldOf(s, it), pins = loaded.objects.get(it.key) ?? loaded.pins?.get(it.key) ?? []
    const features = pins.flatMap((o): MapFeature[] => { const p = rowNow(s, it.key, o), e = s.edits?.[editKey(it.key, o.id)]; return p ? [{ id: o.id, geometry: null, properties: p, ...(e ? { edited: { geometry: false } } : {}), ...(e && isObject(e.properties) ? { was: propsOf(o.value) } : {}) }] : [] })
    const { name: label, fixedName } = layerNameOf(s, it, fixed)
    return {
      id: sourceLayerId(s.id, TABLE_USE, it.key), scene: use?.scene ?? '', name: label, space: 'px', fields: name ? { name } : {}, style: {} as MapLayer['style'],
      source: { kind: s.reader, key: `${s.id}/${it.key}`, label: s.name }, features, pending: true, count: typeof it.count === 'number' ? it.count : null, loaded: features.length ? 'some' : 'none', visible: false,
      origin: { type: 'source', source: s.id, item: it.key }, caps: { coords: false, geojson: false, original: s.files.length ? 'has' : 'none' }, spatial: { nearby: false, chain: false },
      meta: { reader: s.reader, readerKind: it.kind, originalName: it.name, fixedName, fields: it.detail.propertyKeys, deps: [s.entry, ...s.deps], geometry: 'no', problems: it.problems ?? [] },
    }
  })
}

// ───── 图形上挂着的那一行资料 → 那张表 ─────
const hashOf = (s: Pick<SourceDoc, 'files'>, path: string | undefined): string | undefined => s.files.find((f) => f.path === path)?.hash
/**
 * 挂着的一行资料说的是哪张表的哪一行。按原件认（同一份文件的内容）；同一份放了几次的，先认跟着同一张图的、一起导入的。
 * 以前读好的没写在哪，按文件名和列表名在登记里找。找不到 = null（以前导入的，没有那张表）。
 */
export function rowOfExtra(sources: readonly SourceDoc[], host: SourceDoc, x: RecordExtra, has: (source: string, item: string) => boolean = () => true): { s: SourceDoc; item: string; id: string } | null {
  const path = x.at?.path ?? host.deps.find((d) => d.split('/').pop() === x.file), hash = hashOf(host, path)
  if (!hash) return null
  const here = new Set(host.uses.map((u) => u.scene)), near = (s: SourceDoc): number => Number(here.has(tableUse(s)?.scene)) * 2 + Number(s.batch === host.batch)
  const s = sources.filter((c) => tableUse(c) && hashOf(c, c.entry) === hash).sort((a, b) => near(b) - near(a))[0]
  if (!s) return null
  if (x.at) return { s, item: x.at.item, id: x.at.id }
  const l = RECORD_FORMS.flatMap((f) => f.lists).find((l) => l.label === x.list && x.value[l.id] !== undefined && has(s.id, l.path))
  return l ? { s, item: l.path, id: String(x.value[l.id]) } : null
}
/** 那一行现在的值：叠上在表里改过的；那一行删了 = null；没有那张表 = 原样。 */
export function liveExtra(sources: readonly SourceDoc[], host: SourceDoc, x: RecordExtra): RecordExtra | null {
  const hit = rowOfExtra(sources, host, x, (id, item) => Object.keys(sources.find((s) => s.id === id)?.edits ?? {}).some((k) => parseEditKey(k)?.item === item))
  if (!hit) return x
  const now = rowNow(hit.s, hit.item, { id: hit.id, value: x.value })
  return now === null ? null : now === x.value ? x : { ...x, value: now }
}
