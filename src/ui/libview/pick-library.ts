// 在资料库里挑（稿 §5.5.3、§5.5.4）：一行 → 勾了记成什么、右边看什么；键盘怎么走。
import { shallowRef } from 'vue'
import { QUICKREF, headingKey } from '../../library/reader-content'
import type { MapRow } from '../../library/map-view'
import type { ScopedSearchHit } from '../../library/scoped-search'
import type { EntryRef, EntrySelection } from '../../library/scopes'
import { relToKey, type RelTo } from '../../core/map/rel-edit'
import type { Picked } from '../../stores/pick'
import { hitName } from './search-data'

/** 右边看什么：一条资料、一本书的目录、书里的一张地图。 */
export type LookAt = { kind: 'entry'; ref: EntryRef; name: string; selection?: EntrySelection } | { kind: 'book'; set: string; prop: string; id: string; name: string } | { kind: 'map'; set: string; prop: 'adventure' | 'book'; corpus: string; map: string; name: string }
export const picked = (to: RelTo, name: string): Picked => ({ key: relToKey(to), name, to })
export const lookKey = (l: LookAt): string => (l.kind === 'entry' ? `e:${l.ref.set}:${l.ref.prop}:${l.ref.hash}:${l.selection && 'docIdLocal' in l.selection ? l.selection.docIdLocal : ''}` : l.kind === 'book' ? `b:${l.set}:${l.prop}:${l.id}` : `m:${l.set}:${l.prop}:${l.corpus}:${l.map}`)

export function hitLook(h: ScopedSearchHit): LookAt {
  const name = hitName(h), t = h.target
  if (t.kind === 'corpus') return { kind: 'book', set: t.set ?? h.ref.set, prop: t.prop, id: t.id, name }
  if (t.kind === 'document') return { kind: 'book', set: h.ref.set, prop: 'document', id: t.id, name }
  return { kind: 'entry', ref: h.ref, name, ...(h.variant?.docIdLocal ? { selection: { docIdLocal: h.variant.docIdLocal } } : h.variant?.kind === 'base' ? { selection: { original: true } } : {}) }
}
/** 规则速查里的一节。 */
export const quickPick = (chapter: number, section: string, index: number): Picked => ({ key: JSON.stringify(['quick', chapter, headingKey(section), index]), name: section, to: { kind: 'quick', chapter, section, index } })
/** quick = 搜到规则速查里的一节时，就勾那一节（写进正文用）；不然是整本。 */
export function hitPick(h: ScopedSearchHit, quick = false): Picked {
  const l = hitLook(h), t = h.target
  if (quick && t.kind === 'document' && t.id === QUICKREF && t.chapter !== null && t.header) return quickPick(t.chapter, headingKey(l.name) === headingKey(t.header) ? l.name : t.header, t.index ?? 0)
  return l.kind === 'book' ? picked({ kind: 'entry', set: l.set, prop: l.prop, hash: l.id }, l.name) : picked({ kind: 'entry', set: h.ref.set, prop: h.ref.prop, hash: h.ref.hash }, l.name)
}
/** 书里的地图：有作者编号的按编号，没有的按图片路径。 */
export const mapPick = (r: MapRow): Picked => { const m = r.map.ref; return picked({ kind: 'entry', set: m.set, prop: m.prop, hash: m.corpus, part: m.map.startsWith('href:') ? m.map : `map:${m.map}` }, r.name) }
export const mapLook = (r: MapRow): LookAt => ({ kind: 'map', set: r.map.ref.set, prop: r.map.ref.prop, corpus: r.map.ref.corpus, map: r.map.ref.map, name: r.name })

/** 右边的卡里点了别的条目：不开新弹窗，右边换成它。null = 没有在挑。 */
export const pane = shallowRef<((l: LookAt) => boolean) | null>(null)

/** ↑ ↓ 走，空格勾，→ 看卡，回车收尾（稿 §5.5.9）。行是带 data-pick-row 的按钮。 */
export function rowKeys(e: KeyboardEvent, act: { toggle: () => void; look: () => void; finish: () => void }): void {
  const el = e.currentTarget as HTMLElement, all = (): HTMLElement[] => [...(el.closest('[data-pick-rows]')?.querySelectorAll<HTMLElement>('[data-pick-row]') ?? [])]
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const l = all(), to = l[l.indexOf(el) + (e.key === 'ArrowDown' ? 1 : -1)]; e.preventDefault(); to?.focus() }
  else if (e.key === ' ') { e.preventDefault(); act.toggle() }
  else if (e.key === 'ArrowRight') { e.preventDefault(); act.look() }
  else if (e.key === 'Enter') { e.preventDefault(); act.finish() }
}
