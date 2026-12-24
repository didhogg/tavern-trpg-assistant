// 点药丸 / 相关行去哪里（P8-5E 设计 E04.3「点击后看到什么」）：同一个弹窗里换页，‹ 返回；跳走（人物页、地图）的关闭弹窗，提示条给「回到《笔记》」。
//   笔记或页 → 那一页；【库】条目 → 现有条目详情；人物 → 人物摘要页；地点 → 地点摘要页；物品 → 现有物品卡；包外 / 没了 → 说明，不报错。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { useModalStore } from '../../../stores/modal'
import { usePersonStore } from '../../../stores/person'
import { useToastStore } from '../../../stores/toast'
import { useUiStore } from '../../../stores/ui'
import { openEntry } from '../../libview/open'
import { openItemCard } from '../../person/edit-open'
import { parseKey, type KeyInfo } from '../../../core/map/refs'
import { splitInline } from '../../../library/inline-text'
import { areaKey, parseTarget } from '../../../core/map/note-tags'
import PersonSummaryPage from './PersonSummaryPage.vue'
import PlaceSummaryPage from './PlaceSummaryPage.vue'
import { openNote } from './open'
import type { Place } from './places-of'
import { lightPins } from '../lit-pins'

export interface From { note: string; page?: string; name: string }

function backAction(from?: From): { label: string; run: () => void }[] | undefined {
  return from ? [{ label: `回到《${from.name}》`, run: () => openNote({ note: from.note, ...(from.page ? { page: from.page } : {}) }) }] : undefined
}
export function goToPerson(actor: string, from?: From): void {
  useModalStore().close(true)
  useUiStore().go('people')
  usePersonStore().open(actor)
  const a = backAction(from)
  if (a) useToastStore().push('info', '已打开人物页', { actions: a, ms: 8000 })
}
export function goToPlace(place: string, from?: From): void {
  const map = useMapStore()
  useModalStore().close(true)
  try {
    if (place.startsWith('scene:')) map.open(place.slice(6)); else map.goToFeature(place)
    const a = backAction(from)
    if (a) useToastStore().push('info', '已在地图上定位', { actions: a, ms: 8000 })
  } catch (e) { useToastStore().push('error', `没能定位：${e instanceof Error ? e.message : String(e)}`) }
}
/** 物品：先把它的主人打开（物品卡读的是当前打开的人物），再开物品卡。读不出 = 说明。 */
async function openItem(actor: string, item: string): Promise<void> {
  const person = usePersonStore(), toast = useToastStore()
  if (person.id !== actor) person.open(actor)
  for (let i = 0; i < 50 && !person.sheet?.items; i++) await new Promise((r) => setTimeout(r, 100))
  if (!person.sheet?.items?.some((x: { id: string }) => x.id === item)) { toast.push('info', '这件物品现在读不到（人物没读出来，或这件已经不在了）', { ms: 3500 }); return }
  openItemCard(item)
}

/** 去一个目标。from = 从哪篇笔记来的（跳走时的「回到」）。返回 false = 没能打开（已说明）。 */
export function openTarget(info: KeyInfo, from?: From, entryName = ''): boolean {
  const modal = useModalStore(), toast = useToastStore(), map = useMapStore()
  switch (info.kind) {
    case 'note': case 'page': openNote({ note: info.note, ...('page' in info && info.page ? { page: info.page } : {}) }); return true
    case 'actor': modal.push({ key: `person-sum:${info.actor}`, title: '人物', component: markRaw(PersonSummaryPage), props: { actor: info.actor, ...(from ? { from } : {}) }, variant: 'dialog', width: 460, height: 360 }); return true
    case 'scene': modal.push({ key: `place-sum:scene:${info.scene}`, title: '地点', component: markRaw(PlaceSummaryPage), props: { place: `scene:${info.scene}`, ...(from ? { from } : {}) }, variant: 'dialog', width: 460, height: 420 }); return true
    case 'feature': modal.push({ key: `place-sum:${info.layer}/${info.feature}`, title: '地点', component: markRaw(PlaceSummaryPage), props: { place: `${info.layer}/${info.feature}`, ...(from ? { from } : {}) }, variant: 'dialog', width: 460, height: 420 }); return true
    case 'item': void openItem(info.actor, info.item); return true
    case 'entry': openEntry({ set: info.set, prop: info.prop, hash: info.hash }, entryName); return true
    case 'embedded': {
      const sc = map.scenes.find((s) => s._id === info.scene)
      if (!sc) { toast.push('info', '这件东西所在的地图已经不在了', { ms: 3000 }); return false }
      modal.close(true)
      if (map.current?._id !== info.scene) map.open(info.scene)
      map.select(info.field === 'tiles' ? 'tile' : info.field === 'notes' ? 'pin' : 'embedded', info.id)
      return true
    }
    case 'ext': toast.push('info', '这个对象来自另一个包，还没导入到这个战役', { ms: 3500 }); return false
  }
}
/** 去看「出现在」里的一处（笔记窗口顶上、左栏的菜单同一个）。一张图上有好几个图钉的：打开那张图，这几个一起亮着、画面放得下。 */
export function goPlace(p: Place, from?: From): void {
  if (!p.pins) { if (p.info) openTarget(p.info, from, p.name); return }
  const map = useMapStore(), { scene, ids } = p.pins
  useModalStore().close(true)
  if (map.current?._id !== scene) map.open(scene)
  if (ids.length === 1) map.select('pin', ids[0]!); else { map.clearSelection(); lightPins(scene, ids) }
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
