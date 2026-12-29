// 一样东西能不能放上图、怎么放（P8-6A 设计稿 §5.9）：左栏、右栏【关联】、【笔记】正文都只问这里。
//   能放哪些类别只看规则体系登记的 tokens.specs.entries（这里不认任何具体类别）；另外战役里的人物本人也能放。
import { reactive, type InjectionKey } from 'vue'
import type { KeyInfo } from '../../../core/map/refs'
import { findPersonToken } from '../../../core/map/token-data'
import { tokenLook, type TokenLook } from '../../../core/map/token-look'
import { MAP_FLAG } from '../../../core/map/data'
import type { Pt } from '../../../core/map/grid'
import { useMapStore } from '../../../stores/map'
import { useMapTokensStore } from '../../../stores/map-tokens'
import { useNotesUi } from '../notes/use-notes'
import { infoOfPill } from '../notes/open-target'
import { splitInline } from '../../../library/inline-text'
import { useAppStore } from '../../../stores/app'
import { useLibViewStore } from '../../../stores/libview'
import type { PlaceSource } from './placing'

export type PlaceRef = { kind: 'entry'; set: string; prop: string; hash: string } | { kind: 'actor'; actor: string }
/** 地图右栏（含极窄下栏）给里面的【关联】【笔记】的记号：没有 = 别的页面，不给拖。 */
export const MAP_PANE: InjectionKey<{ sheet: boolean }> = Symbol('map-pane')

/** 资料条目的占格和作者棋子图：看得见的行才去取，取过的记住。 */
const facts = reactive(new Map<string, { size: number; art: string }>()), asked = new Set<string>()
const keyOf = (r: { set: string; prop: string; hash: string }): string => `${r.set}|${r.prop}|${r.hash}`
export function loadFacts(ref: { set: string; prop: string; hash: string }): void {
  const key = keyOf(ref)
  if (asked.has(key)) return
  asked.add(key)
  void useMapTokensStore().entryFacts({ set: ref.set, prop: ref.prop, hash: ref.hash }).then((got) => { if (got) facts.set(key, got) })
    .catch((e: unknown) => { asked.delete(key); console.warn('[trpg-assistant] 棋子图和占格没读出来', e) })
}
/**
 * 正文里一颗名字指着什么：本插件的链接直接读；作者标签（书里的 {@creature …} 之类）问作者函数认。
 * 认标签要读资料库：没认出来之前交回 null，认好了下一次就有（ready 在认好时调一次）。
 */
const tagged = new Map<string, KeyInfo | null>()
export function refOfPill(raw: string, ready: () => void = () => {}): KeyInfo | null {
  const direct = infoOfPill(raw)
  if (direct) return direct
  const seg = splitInline(raw)[0], lib = useLibViewStore().campaignLib
  if (!seg || seg.kind !== 'tag' || !lib) return null
  const key = `${lib.codeSet}|${raw}`
  if (tagged.has(key)) return tagged.get(key)!
  tagged.set(key, null)
  void useAppStore().svc().backend.library.links.resolveTag(lib.codeSet, seg.tag, seg.content).then((got) => {
    const at = got?.located
    if (at && at.kind === 'entry') { tagged.set(key, { kind: 'entry', set: at.set, prop: at.prop, hash: at.hash }); ready() }
  }).catch((e: unknown) => { tagged.delete(key); console.warn('[trpg-assistant] 正文里的名字没认出来', e) })
  return null
}
/** 还没放上图的资料条目长什么样：和放上去以后一个样。 */
export function entryLook(ref: { set: string; prop: string; hash: string }, name: string): TokenLook {
  const disposition = useMapTokensStore().specs?.entries.find((e) => e.prop === ref.prop)?.disposition ?? 0
  return tokenLook({ name, disposition, texture: { src: facts.get(keyOf(ref))?.art }, flags: { [MAP_FLAG]: { appearance: {} } } })
}

/**
 * 能放交回怎么放，不能放交回 null。keep = 放完不改选中（从右栏放的）；
 * name / size = 左栏列表已经读出来的就直接给，不给的从资料库读（没装、没读出来 = 不能放）。
 */
export function placeSource(ref: KeyInfo | PlaceRef | null | undefined, o: { keep?: boolean; name?: string; size?: number } = {}): PlaceSource | null {
  const map = useMapStore(), tokens = useMapTokensStore()
  if (!ref || map.readOnly || !map.current) return null
  if (ref.kind === 'actor') {
    const name = o.name ?? tokens.personName(ref.actor)
    if (!name || !tokens.personAlive(ref.actor)) return null
    return { label: name, get size() { return Number(findPersonToken(map.wholeMap, ref.actor)?.token.width ?? tokens.wornBy(ref.actor).width ?? 1) }, run: (at: Pt, snap: boolean) => tokens.placePerson(ref.actor, at, snap, !o.keep) }
  }
  if (ref.kind !== 'entry' || !tokens.specs?.entries.some((e) => e.prop === ref.prop)) return null
  const entry = { set: ref.set, prop: ref.prop, hash: ref.hash }
  let name = o.name
  if (!name) {
    const view = useNotesUi().entryView(entry.set, entry.prop, entry.hash)
    if (typeof view === 'string') return null
    name = view.name
  }
  const label = name
  if (o.size === undefined) loadFacts(entry)
  return { label, get size() { return o.size ?? facts.get(keyOf(entry))?.size ?? 1 }, run: (at: Pt, snap: boolean) => tokens.placeEntry(entry, label, at, snap, !o.keep) }
}
