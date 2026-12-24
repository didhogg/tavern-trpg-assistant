// 点药丸 / 相关行去哪里（P8-5E 设计 E04.3「点击后看到什么」）：同一个弹窗里换页，‹ 返回；跳走（人物页、地图）的关闭弹窗，提示条给「回到《笔记》」。
//   笔记或页 → 那一页；【库】条目 → 现有条目详情；人物 → 人物摘要页；地点 → 地点摘要页；物品 → 现有物品卡；包外 / 没了 → 说明，不报错。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { usePersonStore } from '../../../stores/person'
import { useToastStore } from '../../../stores/toast'
import { useUiStore } from '../../../stores/ui'
import { openEntry, openMapDetail, openReader } from '../../libview/open'
import { openItemCard } from '../../person/edit-open'
import { parseKey, refKey, type HolderRef, type KeyInfo } from '../../../core/map/refs'
import type { LinkItem } from '../../../core/map/links-of'
import { splitInline } from '../../../library/inline-text'
import { areaKey, parseTarget } from '../../../core/map/note-tags'
import { extOf } from '../../../core/map/note-mentions'
import PersonSummaryPage from './PersonSummaryPage.vue'
import PlaceSummaryPage from './PlaceSummaryPage.vue'
import { openNote, viewImage } from './open'
import type { Place } from './places-of'
import { lightPins } from '../lit-pins'
import { useMapNav } from '../nav'
import type { NavEntry } from '../nav-history'

/** 从哪儿点过去的：一篇笔记，或者一个东西的【关联】。 */
export type From = { note: string; page?: string; name: string } | { holder: HolderRef; name: string }

/** 去之前在地图上哪儿：图、层、位置、选中。只有从地图上的东西出发的才记。 */
function spotNow(from?: From): NavEntry | null { return from && 'holder' in from && ['feature', 'embedded', 'scene'].includes(from.holder.kind) && useUiStore().page === 'map' ? useMapNav().mark() : null }
function backAction(from?: From, at?: NavEntry | null): { label: string; run: () => void }[] | undefined {
  if (!from) return undefined
  if (!('holder' in from)) return [{ label: `回到《${from.name}》`, run: () => openNote({ note: from.note, ...(from.page ? { page: from.page } : {}) }) }]
  return [{ label: `回到 ${from.name}`, run: () => { if (at) useModalStore().closeThen(() => { useUiStore().go('map'); useMapNav().backTo(at) }); else goToHolder(from.holder, from.name) } }]
}
/** 回到一个东西那里：人物、资料、物品开它自己的页，地图上的在地图上选中它。 */
function goToHolder(h: HolderRef, name: string): void {
  if (h.kind === 'actor') goToPerson(h.actor)
  else if (h.kind === 'item') void openItem(h.actor, h.item)
  else if (h.kind === 'entry') openEntry({ set: h.set, prop: h.prop, hash: h.hash }, name)
  else if (h.kind === 'embedded') goToObject(h)
  else goToPlace(h.kind === 'scene' ? `scene:${h.scene}` : `${h.layer}/${h.feature}`)
}
/** 离开这个窗口去别处：窗口里有没保存的先问；不要了就接着去，回去就作罢。 */
/** 右栏里换个东西看（by = 'pane'）不是离开，藏在别的页上的窗口不去碰。 */
const away = (then: () => void, by?: 'pane'): void => { if (by) then(); else useModalStore().closeThen(then) }
export function goToPerson(actor: string, from?: From): void {
  away(() => {
    useUiStore().go('people')
    usePersonStore().open(actor)
    const a = backAction(from)
    if (a) useToastStore().push('info', '已打开人物页', { actions: a, ms: 8000 })
  })
}
/** by = 'pane'：在右栏里点名字走过去的，‹ 能退回来。 */
export function goToPlace(place: string, from?: From, level?: string, by?: 'pane'): void {
  const map = useMapStore(), was = spotNow(from)
  away(() => {
    try {
      if (place.startsWith('scene:')) { useUiStore().go('map'); map.open(place.slice(6)); if (level) map.openLevel(level) } else { useUiStore().go('map'); map.goToFeature(place, by) }
      const a = backAction(from, was)
      if (a) useToastStore().push('info', '已在地图上定位', { actions: a, ms: 8000 })
    } catch (e) { useToastStore().push('error', `没能定位：${e instanceof Error ? e.message : String(e)}`) }
  }, by)
}
/** 图块、图钉：打开它那张图，选中它。 */
export function goToObject(h: { scene: string; field: string; id: string }, from?: From, by?: 'pane'): boolean {
  const map = useMapStore(), toast = useToastStore(), s = map.scenes.find((x) => x._id === h.scene), was = spotNow(from)
  if (!s) { toast.push('info', '这件东西所在的地图已经不在了', { ms: 3000 }); return false }
  away(() => {
    useUiStore().go('map')
    const list = (s as unknown as Record<string, unknown>)[h.field], levels = (Array.isArray(list) ? list as Array<{ _id?: string; levels?: unknown }> : []).find((x) => x._id === h.id)?.levels, on = Array.isArray(levels) ? levels.map(String) : []
    map.goTo(h.scene, h.field === 'tiles' ? 'tile' : h.field === 'notes' ? 'pin' : 'embedded', h.id, on, by)
    const a = backAction(from, was)
    if (a) toast.push('info', '已在地图上定位', { actions: a, ms: 8000 })
  }, by)
  return true
}
/** 物品：先把它的主人打开（物品卡读的是当前打开的人物），再开物品卡。读不出 = 说明。 */
async function openItem(actor: string, item: string): Promise<void> {
  const person = usePersonStore(), toast = useToastStore()
  if (person.id !== actor) person.open(actor)
  for (let i = 0; i < 50 && !person.sheet?.items; i++) await new Promise((r) => setTimeout(r, 100))
  if (!person.sheet?.items?.some((x: { id: string }) => x.id === item)) { toast.push('info', '这件物品现在读不到（人物没读出来，或这件已经不在了）', { ms: 3500 }); return }
  openItemCard(item)
}

type EntryInfo = Extract<KeyInfo, { kind: 'entry' }>
/** 资料：整本的（书、冒险、规则速查）进阅读器，写明哪一节的停在那一节；书里的地图进地图详情；别的开资料页。 */
function openLibrary(e: EntryInfo, name: string): void {
  if (e.prop !== 'adventure' && e.prop !== 'book' && e.prop !== 'document') { openEntry({ set: e.set, prop: e.prop, hash: e.hash }, name); return }
  if (e.prop !== 'document' && e.part && !e.part.startsWith('sec:')) openMapDetail({ set: e.set, prop: e.prop, corpus: e.hash, map: e.part.startsWith('map:') ? e.part.slice(4) : e.part, name })
  else openReader({ set: e.set, prop: e.prop, id: e.hash, name, ...(e.part ? { part: { chapter: null, section: null, id: e.part.slice(4) } } : {}) })
}
type PlaceInfo = Extract<HolderRef, { kind: 'scene' | 'feature' | 'embedded' }> & { level?: string }
/** 弹窗里打开一处地方：它叫什么、在哪，和它自己的笔记、关联。 */
function placeCard(h: PlaceInfo, from?: From): void {
  useModalStore().push({ key: `place-sum:${refKey(h)}`, title: h.kind === 'scene' ? '地图' : '地点', component: markRaw(PlaceSummaryPage), props: { place: h, ...(from ? { from } : {}) }, variant: 'dialog', width: 460, height: 420 })
}
/**
 * 点到地图上的东西（稿 §5.1.10），【关联】、正文、相同正文都走这里：在地图右栏里点的，眼前这张图上的右栏直接换成它，‹ 退回来；
 * 别的图上的、认不出是哪张图的、弹窗和人物页里点的，弹它的卡片，画布不动。from = 从哪个东西上点的。
 */
export function openPlace(h: PlaceInfo, from?: From): void {
  const map = useMapStore(), inPane = !useModalStore().visible && useUiStore().page === 'map', scene = h.kind === 'feature' ? map.sceneOfLayer(h.layer) : h.scene
  if (!inPane || h.kind === 'scene' || !scene || scene !== map.current?._id) { placeCard(h, from); return }
  if (h.kind === 'feature') goToPlace(`${h.layer}/${h.feature}`, undefined, undefined, 'pane'); else goToObject(h, undefined, 'pane')
}
/** 点【关联】里的一条去哪（稿 §5.9.16）。地图右栏里点到地图上的东西，右栏换成它；在人物页、弹窗里，弹窗打开它。 */
export function openLink(item: LinkItem, name: string, from: From): void {
  const to = item.added?.to, info = item.key.startsWith('[') || item.key.startsWith('ext:') ? parseKey(item.key) : null
  if (item.key.startsWith('url:')) { window.open(item.key.slice(4), '_blank', 'noopener'); return }
  if (item.key.startsWith('asset:')) { viewImage(item.key.slice(6), to?.kind === 'asset' ? to.name ?? name : name); return }
  if (!info) return
  if (info.kind === 'note' || info.kind === 'page') { const m = item.mentions[0]; openNote({ note: info.note, ...(info.page ? { page: info.page } : {}), ...(item.back && m ? { page: m.page, ...(m.quote ? { find: m.quote } : {}) } : {}) }); return }
  if (info.kind === 'feature' || info.kind === 'embedded') { openPlace(info, from); return }
  openTarget(info, from, name)
}

/** 去一个目标。from = 从哪篇笔记来的（跳走时的「回到」）。返回 false = 没能打开（已说明）。 */
export function openTarget(info: KeyInfo, from?: From, entryName = ''): boolean {
  const modal = useModalStore(), toast = useToastStore()
  switch (info.kind) {
    case 'note': case 'page': openNote({ note: info.note, ...('page' in info && info.page ? { page: info.page } : {}) }); return true
    case 'actor': modal.push({ key: `person-sum:${info.actor}`, title: '人物', component: markRaw(PersonSummaryPage), props: { actor: info.actor, ...(from ? { from } : {}) }, variant: 'dialog', width: 460, height: 360 }); return true
    case 'scene': case 'feature': case 'embedded': placeCard(info, from); return true
    case 'item': void openItem(info.actor, info.item); return true
    case 'entry': openLibrary(info, entryName); return true
    case 'ext': toast.push('info', useMapStore().whyAway(info.ext), { ms: 3500 }); return false
  }
}
/** 去看「出现在」里的一处（笔记窗口顶上、左栏的菜单同一个）。一张图上有好几个图钉的：打开那张图，这几个一起亮着、画面放得下。 */
export function goPlace(p: Place, from?: From): void {
  if (!p.pins) { if (p.info) openTarget(p.info, from, p.name); return }
  const map = useMapStore(), { scene, ids } = p.pins
  away(() => {
    useUiStore().go('map')
    if (map.current?._id !== scene) map.open(scene)
    if (ids.length === 1) map.select('pin', ids[0]!); else { map.clearSelection(); lightPins(scene, ids) }
  })
}
/** 正文里的药丸原文 → 目标（{@link 字|trpg:…}、{@area 字|键}）。认不出 = null。 */
export function targetOfPill(raw: string, parse: (raw: string) => { tag: string; content: string } | null): KeyInfo | null {
  const seg = parse(raw)
  if (!seg) return null
  const arg = seg.content.split('|')[1] ?? ''
  if (seg.tag === 'area') return parseAreaKey(arg)
  return null
}
export function parseAreaKey(key: string): KeyInfo | null {
  if (key.startsWith('scene:')) return { kind: 'scene', scene: key.slice(6) }
  const i = key.indexOf('/')
  return i > 0 ? { kind: 'feature', layer: key.slice(0, i), feature: key.slice(i + 1) } : key.startsWith('ext:') ? parseKey(key) : null
}

/** 药丸原文 → 它指的目标（笔记、页、人物、物品、资料、地点）；附件、网页、骰式、作者标签没有「关联对象」身份 = null。 */
export function infoOfPill(raw: string): KeyInfo | null {
  const seg = splitInline(raw)[0]
  if (!seg || seg.kind !== 'tag') return null
  if (seg.tag === 'area') return parseAreaKey(seg.content.split('|')[1] ?? '')
  if (seg.tag !== 'link') return null
  const t = parseTarget(seg.content.slice(seg.content.lastIndexOf('|') + 1).trim())
  if (!t) return null
  const away = extOf(t)
  if (away) return { kind: 'ext', ext: away }
  switch (t.kind) {
    case 'note': return { kind: 'note', note: t.note, ...(t.page ? { page: t.page } : {}) }
    case 'person': return { kind: 'actor', actor: t.person }
    case 'item': return { kind: 'item', actor: t.actor, item: t.item }
    case 'entry': return { kind: 'entry', set: t.set, prop: t.prop, hash: t.hash }
    case 'heading': return { kind: 'note', note: t.note, page: t.page }
    case 'embedded': return t
    case 'feature': case 'scene': return parseAreaKey(areaKey(t)!)
    case 'file': return null
  }
}
/** 药丸前面的种类小图标（所有链接同一种药丸，只有小图标不同）：返回 SVG 图标名（kit/icons.ts），不用 emoji。 */
export function pillIcon(raw: string): string {
  const seg = splitInline(raw)[0]
  if (!seg || seg.kind !== 'tag') return ''
  if (seg.tag === 'dice') return 'dice-five'
  if (seg.tag === 'area') return 'map-pin'
  if (seg.tag === 'link') {
    const target = seg.content.slice(seg.content.lastIndexOf('|') + 1).trim()
    if (/^https?:/i.test(target)) return 'link'
    const t = parseTarget(target)
    return t ? { note: 'file-text', heading: 'file-text', person: 'user', item: 'flask', entry: 'book-open', file: 'file', embedded: 'cube', feature: 'map-pin', scene: 'map-trifold' }[t.kind] : ''
  }
  return 'book-open' // 作者标签（{@creature …} 等）
}

/** 「去原文」要滚到的那个药丸：目标在原文里写成什么（药丸的 title 就是原文，按这段认）。 */
export function needleOf(info: KeyInfo): string {
  const enc = encodeURIComponent
  switch (info.kind) {
    case 'note': case 'page': return `trpg:note/${enc(info.note)}${'page' in info && info.page ? `/${enc(info.page)}` : ''}`
    case 'actor': return `trpg:person/${enc(info.actor)}`
    case 'item': return `trpg:item/${enc(info.actor)}/${enc(info.item)}`
    case 'entry': return `trpg:entry/${enc(info.set)}/${enc(info.prop)}/${enc(info.hash)}`
    case 'scene': return `|scene:${info.scene}}`
    case 'feature': return `|${info.layer}/${info.feature}}`
    default: return ''
  }
}
