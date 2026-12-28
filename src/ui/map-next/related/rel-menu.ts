// 【关联】一条的 ⋯（稿 §5.9.7，纯计算）：你加的是改说明、设秘密、去掉；只有笔记提到的是看哪几句、留在这里；以前绑在地点上的也能去掉；笔记没有。
import type { LinkItem } from '../../../core/map/links-of'
import { parseKey } from '../../../core/map/refs'
import type { RelTo } from '../../../core/map/rel-edit'
import type { MenuItem } from '../../kit/MoreMenu.vue'

/** 是一篇笔记（【其他】里那两组）：要改就去改那篇笔记。 */
export const isNoteLink = (i: LinkItem): boolean => i.key.startsWith('["note"') || i.key.startsWith('["page"')
/** 留在这里：写成你加的那一条时记的是谁；笔记、认不出的 = null。 */
export function toOf(i: LinkItem): RelTo | null {
  if (i.added) return i.added.to
  if (i.originUrl) return { kind: 'url', url: i.originUrl.url, ...(i.originUrl.title ? { title: i.originUrl.title } : {}) }
  if (i.key.startsWith('url:')) return { kind: 'url', url: i.key.slice(4) }
  if (!i.key.startsWith('[')) return null
  const k = parseKey(i.key)
  return !k || k.kind === 'note' || k.kind === 'page' || k.kind === 'ext' ? null : k
}
/** why = 不能改的原因（只读窗口）；空串 = 能改。place = 这一行能放到图上（菜单第一项）。 */
export function relMenu(i: LinkItem, why: string, place = false): MenuItem[] {
  const first: MenuItem[] = place ? [{ key: 'place', label: '放到图上' }] : []
  return [...first, ...editMenu(i, why)]
}
function editMenu(i: LinkItem, why: string): MenuItem[] {
  if (isNoteLink(i)) return []
  const no = why ? { disabled: true, reason: why } : {}
  if (i.added) return [{ key: 'say', label: '改说明', keys: 'F2', typing: true, ...no }, { key: 'secret', label: '设为秘密', checked: !!i.added.secret, ...no }, { key: 'delete', label: '去掉', keys: 'Delete', danger: true, sep: true, ...no }]
  return [...(i.mentions.length ? [{ key: 'quotes', label: '看是哪几句' }] : []), ...(toOf(i) ? [{ key: 'keep', label: '留在这里', typing: true, ...no }] : []), ...(i.bound ? [{ key: 'delete', label: '去掉', keys: 'Delete', danger: true, sep: true, ...no }] : [])]
}
