// 早先导入的 Foundry / UVTT 场景还带着绘图、图钉、墙灯这些内嵌数据层；现在它们就是场景物件（core/map/scene-view.ts）。
//   数据层只留着认旧键：左栏、画布、附近、搜索不再出它；旧笔记、旧关联、旧链接读到时换成对象键。只在读的时候换，不改存档。
//   别的来源的图层（5etools 区块、地点数据…）不算。
import { mergeDiff, clone } from '../../saves/state'
import { DELETED, editKey, parseEditKey, settingOf, useKeyOf, type SourceDoc } from '../sources/records'
import type { SourceUse } from '../sources/types'
import { parseSourceLayerId, sourceLayerId } from './views'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const COLLECTION = /\/(walls|lights|sounds|tiles|tokens|drawings|regions|notes)$/

const vtt = new WeakMap<object, Map<string, SourceUse[]>>()
function vttSources(sources: unknown): Map<string, SourceUse[]> {
  if (!Array.isArray(sources)) return new Map()
  let m = vtt.get(sources)
  if (!m) { m = new Map(sources.flatMap((s): Array<[string, SourceUse[]]> => (isRow(s) && typeof s.id === 'string' && (s.reader === 'fvtt' || s.reader === 'uvtt') && Array.isArray(s.uses) ? [[s.id, s.uses.filter((u) => isRow(u) && u.origin !== 'attachment') as unknown as SourceUse[]]] : []))); vtt.set(sources, m) }
  return m
}
function legacy(sources: unknown, layerId: string): { scene: string; field: string } | null {
  const p = parseSourceLayerId(layerId), uses = p ? vttSources(sources).get(p.source) : undefined, field = p ? COLLECTION.exec(p.item)?.[1] : undefined
  if (!p || !uses || !field) return null
  // 对不上用途就是认不出，不猜第一处
  const scene = uses.find((u) => sourceLayerId(p.source, useKeyOf(u), p.item) === layerId)?.scene
  return scene ? { scene, field } : null
}
/** 这个子层是不是只剩认旧键用：它那张图的场景原件里就有这些东西。挪 / 另放到别的图上的场景原件里没有，照普通数据图层。 */
export function isLegacyObjectLayer(sources: unknown, layer: { id: string; features: ReadonlyArray<{ id: unknown }> }, scenes: unknown): boolean {
  const hit = legacy(sources, layer.id)
  if (!hit) return false
  const scene = (Array.isArray(scenes) ? scenes as unknown[] : []).find((s) => isRow(s) && s._id === hit.scene) as Row | undefined
  const docs = scene && Array.isArray(scene[hit.field]) ? new Set((scene[hit.field] as unknown[]).map((x) => (isRow(x) ? x._id : null))) : null
  // 全删光了的那一层：看删掉的是不是这张图上的
  const edits = layer.features.length ? null : legacyEdits(sources, hit.scene)
  return !!docs && (layer.features.some((f) => docs.has(String(f.id))) || (!!edits && [...docs].some((id) => !!edits(hit.field, String(id))?.removed)))
}
/** 读出来的来源子层里，指着场景里每一件的要素键（正常一件一个）。整份一次建好，一件件查时不再扫图层。 */
export function legacyKeyIndex<L extends { id: string; features: ReadonlyArray<{ id: unknown }> }>(sources: unknown, layers: readonly L[]): Map<string, Array<{ key: string; layer: L; feature: L['features'][number] }>> {
  const out = new Map<string, Array<{ key: string; layer: L; feature: L['features'][number] }>>()
  for (const layer of layers) {
    const hit = legacy(sources, layer.id)
    if (!hit) continue
    for (const feature of layer.features) {
      const at = objectKey(hit.scene, hit.field, String(feature.id)), row = { key: `${layer.id}/${String(feature.id)}`, layer, feature }, l = out.get(at)
      if (l) l.push(row); else out.set(at, [row])
    }
  }
  return out
}
export const objectKey = (scene: string, collection: string, id: string): string => `${scene}|${collection}|${id}`
/** 这张图挂着带场景物件的来源。 */
export const coveredByVtt = (sources: unknown, scene: string): boolean => [...vttSources(sources).values()].some((uses) => uses.some((u) => u.as === 'data' && u.scene === scene))
/** 指着旧数据层里一件的键 → 指着那个场景物件；别的原样交回。 */
export function objectRefOf<T extends { kind: string }>(sources: unknown, ref: T): T | { kind: 'embedded'; scene: string; field: string; id: string } {
  const r = ref as unknown as { kind: string; layer?: string; feature?: string }
  if (r.kind !== 'feature' || !r.layer || !r.feature) return ref
  const hit = legacy(sources, r.layer)
  return hit ? { kind: 'embedded', ...hit, id: r.feature } : ref
}
/** 旧数据层里还指着这个场景物件的键（问它挂了什么、关联了谁时一起算上）。 */
export function legacyRefsOf(sources: unknown, ref: { kind: string }): Array<{ kind: 'feature'; layer: string; feature: string }> {
  const r = ref as unknown as { kind: string; scene?: string; field?: string; id?: string }
  if (r.kind !== 'embedded' || !r.scene || !r.field || !r.id) return []
  return [...vttSources(sources)].flatMap(([source, uses]) => uses.filter((u) => u.as === 'data' && u.scene === r.scene).map((u) => ({ kind: 'feature' as const, layer: sourceLayerId(source, useKeyOf(u), `${u.part ?? u.scene}/${r.field}`), feature: r.id! })))
}
/** 同 objectRefOf，但场景里确实有那件才换：判断「还在不在」时用，原件里已经没有的仍照要素算。 */
export function presentRef<T extends { kind: string }>(map: Row, ref: T): ReturnType<typeof objectRefOf<T>> {
  const hit = objectRefOf(map.sources, ref)
  if ((hit as unknown) === ref) return ref
  const h = hit as { scene: string; field: string; id: string }, scene = (Array.isArray(map.scenes) ? map.scenes as unknown[] : []).find((s) => isRow(s) && s._id === h.scene) as Row | undefined
  if (legacyEdits(map.sources, h.scene)?.(h.field, h.id)?.removed) return ref // 以前删掉的：照要素算（已删）
  return scene && Array.isArray(scene[h.field]) && (scene[h.field] as unknown[]).some((x) => isRow(x) && x._id === h.id) ? hit : ref
}
/** 旧数据层那一件上是不是直接写着笔记（改动记在来源里）。 */
export function legacyHasNote(sources: unknown, old: { layer: string; feature: string }): boolean {
  const p = parseSourceLayerId(old.layer), s = p && Array.isArray(sources) ? (sources as unknown[]).find((x) => isRow(x) && x.id === p.source) as Row | undefined : undefined
  const e = isRow(s?.edits) ? (s!.edits as Row)[editKey(p!.item, old.feature)] : undefined
  return isRow(e) && isRow(e.properties) && e.properties.note !== undefined
}

/** 用户以前在旧数据层上对这一件做的改动（记在来源的 edits / 子层设置里）。removed = 删掉了。 */
export interface LegacyEdit { removed?: true; props?: Row; geometry?: { type: string; coordinates: unknown } }
export type LegacyEditOf = (collection: string, id: string) => LegacyEdit | null
/** 挂在对象上的东西（笔记、关联…）不算改了对象本身。 */
const NOT_DOC = new Set(['note', 'images', 'relatedPlaces', 'links', 'library'])

/** 这张图上旧数据层的改动；一件也没有 = null。只读，不改存档。 */
export function legacyEdits(sources: unknown, scene: string): LegacyEditOf | null {
  if (!Array.isArray(sources)) return null
  let byScene = edited.get(sources)
  if (!byScene) edited.set(sources, byScene = new Map())
  let hit = byScene.get(scene)
  if (hit === undefined) byScene.set(scene, hit = readEdits(sources, scene))
  return hit
}
const edited = new WeakMap<object, Map<string, LegacyEditOf | null>>()
function readEdits(sources: unknown[], scene: string): LegacyEditOf | null {
  const found = new Map<string, LegacyEdit>(), layers = new Set<string>()
  for (const [source, uses] of vttSources(sources)) {
    const doc = sources.find((x) => isRow(x) && x.id === source) as unknown as SourceDoc
    for (const use of uses) {
      if (use.as !== 'data' || use.scene !== scene) continue
      const prefix = `${use.part ?? use.scene}/`
      for (const [key, e] of Object.entries(doc.edits ?? {})) {
        const hit = parseEditKey(key), field = hit?.item.startsWith(prefix) ? hit.item.slice(prefix.length) : null
        if (!hit || !field) continue
        const props = isRow(e.properties) ? Object.fromEntries(Object.entries(e.properties).filter(([k]) => !NOT_DOC.has(k.replace(/^-=/, '')))) : undefined
        found.set(`${field}:${hit.id}`, e[DELETED] ? { removed: true } : { ...(props ? { props } : {}), ...(isRow(e.geometry) ? { geometry: e.geometry as LegacyEdit['geometry'] } : {}) })
      }
      if (doc.view) for (const field of ['walls', 'lights', 'sounds', 'tokens', 'drawings', 'regions', 'notes']) if (settingOf(doc, `${prefix}${field}`, useKeyOf(use)).removed) layers.add(field)
    }
  }
  return found.size || layers.size ? (collection, id) => (layers.has(collection) ? { removed: true } : found.get(`${collection}:${id}`) ?? null) : null
}
/** 原件那一件叠上改过的属性。 */
export function applyLegacyDoc(raw: Row, edit: LegacyEdit | null | undefined): Row {
  if (!edit?.props) return raw
  const out = clone(raw)
  mergeDiff(out, edit.props)
  return out
}
