// 名字 ⇄ 卡片、整张（稿 §5.4.8）。资料条目要到库里定位一次，别的直接换写法。
import { useAppStore } from '../../../stores/app'
import { useLibViewStore } from '../../../stores/libview'
import { withLook, type CardLook } from '../../../core/map/note-card'
import { linkPill, pillTarget } from '../../../core/map/note-doc'
import { linkTag, parseTarget } from '../../../core/map/note-tags'

type Row = Record<string, unknown>
/** 这颗名字能不能换成卡片：网址、附件、Foundry 里的不能。 */
export const cardable = (raw: string): boolean => { const to = pillTarget(raw), t = to ? parseTarget(to) : null; return !!t && t.kind !== 'file' && t.kind !== 'heading' }
export async function toCard(raw: string, shown: string, look: CardLook): Promise<Row> {
  const to = pillTarget(raw)!, t = parseTarget(to)!
  if (t.kind !== 'entry') return { type: 'trpgCard', ref: to, name: shown, view: look }
  const c = useLibViewStore().campaignLib, d = c ? await useAppStore().svc().backend.library.scoped.detail(c, { set: t.set, prop: t.prop, hash: t.hash }, { browse: true }) : null
  const item = d && 'item' in d ? d.item as Row | null : null
  if (!item) throw new Error('这一条现在读不到，多半是没装这本书')
  const name = String(item.name ?? shown)
  return withLook({ type: 'statblock', prop: t.prop, hash: t.hash, source: String(item.source ?? ''), name, ...(shown && shown !== name ? { displayName: shown } : {}) }, look)
}
export async function toName(d: Row): Promise<{ raw: string; text: string | null }> {
  const shown = String(d.displayName ?? d.name ?? '')
  if (typeof d.ref === 'string') { const a = linkPill(shown, d.ref).attrs as { raw: string; text: string | null }; return { raw: a.raw, text: a.text } }
  const at = await locateCard(d)
  if (!at) throw new Error('这一条现在读不到，多半是没装这本书，先留着卡片')
  return { raw: linkTag(shown, { kind: 'entry', set: at.set, prop: at.prop, hash: at.hash }), text: null }
}
export async function locateCard(d: Row): Promise<{ set: string; prop: string; hash: string } | null> {
  const c = useLibViewStore().campaignLib, s = useAppStore().svc().backend.library
  if (!c) return null
  if (typeof d.prop === 'string' && typeof d.hash === 'string') return (await s.scoped.locate(c, d.prop, d.hash))?.ref ?? null
  // 作者书里原来的写法只有 tag 和名字：问作者自己的程序指着哪一条
  const m = await (await s.service.frameOf(c.codeSet)).call('statblockMeta', JSON.parse(JSON.stringify(d)) as Row)
  return m.hash ? (await s.scoped.locate(c, m.target, m.hash))?.ref ?? null : null
}
