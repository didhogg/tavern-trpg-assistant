// 早先导入的 Foundry / UVTT 场景还带着绘图、图钉、墙灯这些内嵌数据层；现在它们就是场景物件（core/map/scene-view.ts）。
//   数据层只留着认旧键：左栏、画布、附近、搜索不再出它；旧笔记、旧关联、旧链接读到时换成对象键。只在读的时候换，不改存档。
//   别的来源的图层（5etools 区块、地点数据…）不算。
import { editKey, useKeyOf } from '../sources/records'
import type { SourceUse } from '../sources/types'
import { parseSourceLayerId, sourceLayerId } from './views'

type Row = Record<string, unknown>
const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const COLLECTION = /\/(walls|lights|sounds|tiles|tokens|drawings|regions|notes)$/

const vtt = new WeakMap<object, Map<string, SourceUse[]>>()
function vttSources(sources: unknown): Map<string, SourceUse[]> {
  if (!Array.isArray(sources)) return new Map()
  let m = vtt.get(sources)
  if (!m) { m = new Map(sources.flatMap((s): Array<[string, SourceUse[]]> => (isRow(s) && typeof s.id === 'string' && (s.reader === 'fvtt' || s.reader === 'uvtt') && Array.isArray(s.uses) ? [[s.id, s.uses.filter(isRow) as unknown as SourceUse[]]] : []))); vtt.set(sources, m) }
  return m
}
function legacy(sources: unknown, layerId: string): { scene: string; field: string } | null {
  const p = parseSourceLayerId(layerId), uses = p ? vttSources(sources).get(p.source) : undefined, field = p ? COLLECTION.exec(p.item)?.[1] : undefined
  if (!p || !uses || !field) return null
  const scene = (uses.find((u) => sourceLayerId(p.source, useKeyOf(u), p.item) === layerId) ?? uses[0])?.scene
  return scene ? { scene, field } : null
}
export const isLegacyObjectLayer = (sources: unknown, layerId: string): boolean => !!legacy(sources, layerId)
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
  return scene && Array.isArray(scene[h.field]) && (scene[h.field] as unknown[]).some((x) => isRow(x) && x._id === h.id) ? hit : ref
}
/** 旧数据层那一件上是不是直接写着笔记（改动记在来源里）。 */
export function legacyHasNote(sources: unknown, old: { layer: string; feature: string }): boolean {
  const p = parseSourceLayerId(old.layer), s = p && Array.isArray(sources) ? (sources as unknown[]).find((x) => isRow(x) && x.id === p.source) as Row | undefined : undefined
  const e = isRow(s?.edits) ? (s!.edits as Row)[editKey(p!.item, old.feature)] : undefined
  return isRow(e) && isRow(e.properties) && e.properties.note !== undefined
}
