// 特性的「来源」列（Tidy5e 的 ItemFeatureSourceColumn 直接显示物品的 requirements 原文）：作者把「职业名 等级（子职业简称）」拼成一段英文存进去，
// 界面是中文，不能直接露出来。这里改按官方的「谁授予的」记录取：物品 flags.dnd5e.advancementOrigin = 「授予者物品编号.授予编号」，
// 授予者（职业 / 子职业 / 种族 / 背景）的名字走和人物页其他名字同一个出口（itemText），职业类再带上授予等级。
// 没有这条记录的（库里直接加的专长、手建的）返回 null，界面仍显示它自己存的 requirements。只读官方记录的结构，不认职业 / 种族名。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方文档对象没有类型声明。 */
import { asData, fromEntry, joined, plugin, type FrameText } from '../shown'
import { itemText, locate } from './sheet-texts'

export function featureSource(item: any, actor: any): FrameText | null {
  const raw = String(item.flags?.dnd5e?.advancementOrigin ?? item.flags?.dnd5e?.advancementRoot ?? '')
  const [ownerId, advancementId] = raw.split('.')
  const owner = ownerId ? [...actor.items].find((x: any) => x.id === ownerId) : null
  if (!owner) return null
  const name = (it: any): FrameText => itemText(it, []).name
  const level = Number(owner.advancement?.byId?.[advancementId]?.level)
  if (owner.type === 'class') return level > 0 ? plugin('{0} {1}', name(owner), asData(String(level))) : name(owner)
  if (owner.type === 'subclass') {
    const cls = [...actor.items].find((x: any) => x.type === 'class' && x.system?.identifier === owner.system?.classIdentifier)
    if (cls && level > 0) return plugin('{0} {1}（{2}）', name(cls), asData(String(level)), name(owner))
    return level > 0 ? plugin('{0} {1}', name(owner), asData(String(level))) : name(owner)
  }
  return name(owner)
}

/**
 * 特性的说明正文（没有库条目可以挂的：种族 / 背景特性是主条目里的一小段，库里没有单独的一条）：
 * 作者编号在条目里定位到这一段，取同一段里的每个文字段落，各按「条目里的位置」交出口取本战役语言版。
 * 只取纯文字段落（列表、表格等不取）；定位不到、没有文字段落 = null，界面仍显示物品自己存的说明。
 */
export function featureText(item: any, entries: unknown[]): FrameText | null {
  const hash = item.flags?.plutonium?.hash
  if (typeof hash !== 'string' || item.flags?.['tavern-trpg']?.described === true) return null
  const at = locate(entries, hash, String(item.name ?? ''))
  if (!at || at.path[at.path.length - 1] !== 'name') return null
  const parent = at.path.slice(0, -1)
  const node = parent.reduce<any>((v, k) => (v && typeof v === 'object' ? v[k] : undefined), entries[at.entry])
  const paragraphs = (Array.isArray(node?.entries) ? node.entries : []).flatMap((p: unknown, k: number) => (typeof p === 'string' && p.trim() ? [fromEntry(p, undefined, { entry: at.entry, path: [...parent, 'entries', k] })] : []))
  return paragraphs.length ? joined(paragraphs, '\n\n') : null
}
