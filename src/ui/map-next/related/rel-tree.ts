// 【关联】四块共用的树（稿 §5.9，单元 3 §3，纯计算）：每一块各自排出一层层的 RelNode，这里按展开、搜索摊平成 TreeView 的行。
import { hitRanges } from '../../../core/map/journal'
import type { LinkItem } from '../../../core/map/links-of'
import type { TreeRow } from '../../kit/tree/types'

export interface RelNode {
  key: string; name: string; kids: RelNode[]
  /** 关联到的那一样；没有 = 只当上级（组、类别、地图、人），没有下划线、没有 ⋯，不算进数。 */
  item?: LinkItem
  icon?: string
  /** 图标照左栏那样画：地点（图层/要素）。 */
  mark?: string
  /** 名字右边的灰字和它的全称。 */
  hint?: string; tip?: string
  /** 第二行起，它自己模块的字。 */
  lines?: string[]
  /** 人物：行里画头像、血条。 */
  actor?: string
  /** 图片的地址（前面画小图）。 */
  thumb?: string
  state?: 'pending' | 'failed' | 'book'
  /** 对方不在了：写为什么。 */
  gone?: string
  /** 对方不在这个战役（不是删了）：能换成别的。 */
  away?: true
  /** 右边写下面有几个。 */
  counted?: true
  /** 类别行：按哪几列排（资料才有）。 */
  prop?: string
  /** 最里面的那种行：比上一层多进一格。 */
  leaf?: true
}
export interface RelRow extends TreeRow { node: RelNode; wrap: true }

/** 下面一共关联着几个（只当上级的不算）。 */
export const tallyOf = (l: readonly RelNode[]): number => l.reduce((n, x) => n + (x.item ? 1 : 0) + tallyOf(x.kids), 0)
export const everyRel = (l: readonly RelNode[]): RelNode[] => l.flatMap((x) => [x, ...everyRel(x.kids)])
export const relFolds = (l: readonly RelNode[]): string[] => everyRel(l).filter((x) => x.kids.length).map((x) => x.key)
/** 搜名字、你写的说明、笔记里的原句。 */
export function relHit(x: RelNode, q: string): boolean {
  return !!x.item && [x.name, x.item.added?.say ?? '', ...x.item.mentions.map((m) => m.quote)].some((t) => t && hitRanges(t, q).length > 0)
}
/** 搜索时只留搜到的和它们的上级；没在搜 = 原样。 */
export function relFilter(l: readonly RelNode[], query: string): RelNode[] {
  const q = query.trim()
  if (!q) return [...l]
  return l.flatMap((x) => { const kids = relFilter(x.kids, q); return kids.length || relHit(x, q) ? [{ ...x, kids }] : [] })
}
export function relRows(l: readonly RelNode[], o: { open: (key: string) => boolean; query?: string }): RelRow[] {
  const q = o.query?.trim() ?? '', out: RelRow[] = []
  const walk = (x: RelNode, depth: number, up: string): void => {
    const path = up ? `${up} › ${x.name}` : x.name, open = x.kids.length ? o.open(x.key) : undefined, hits = q ? hitRanges(x.name, q) : []
    out.push({ key: x.key, kind: !x.item ? 'up' : x.gone || x.state === 'book' ? 'dead' : 'link', depth, name: x.name, path, node: x, wrap: true, ...(x.icon ? { icon: x.icon } : {}), ...(x.hint ? { state: x.hint, stateTip: x.tip ?? x.hint } : {}), ...(x.leaf ? { leaf: true } : {}), ...(open === undefined ? {} : { open }),
      ...(x.counted ? { count: tallyOf(x.kids), countTip: `下面关联着 ${tallyOf(x.kids)} 个` } : {}), ...(hits.length ? { hits } : {}), ...(q && !relHit(x, q) ? { dim: true } : {}) })
    if (open) for (const k of x.kids) walk(k, depth + 1, path)
  }
  for (const x of l) walk(x, 0, '')
  return out
}

export type RelSort = 'manual' | 'name'
/** 加的先后：先列你加的，先加的在上；只被笔记提到的在后面，照提到的先后。 */
export const byAdded = (a: LinkItem, b: LinkItem): number => (a.added?.at ?? Infinity) - (b.added?.at ?? Infinity) || 0
export const byName = (a: { name: string }, b: { name: string }): number => a.name.localeCompare(b.name, 'zh')
/** 最后一组：已经不在了的。 */
export const goneGroup = (block: string, kids: RelNode[]): RelNode[] => (kids.length ? [{ key: `${block}:gone`, name: '已经不在了', kids, counted: true }] : [])
/** “不在这个战役”那一组，排在“已经不在了”前面。 */
export function withAway(block: string, nodes: RelNode[], away: RelNode[]): RelNode[] {
  if (!away.length) return nodes
  const at = nodes.findIndex((x) => x.key === `${block}:gone`), i = at < 0 ? nodes.length : at
  return [...nodes.slice(0, i), { key: `${block}:away`, name: '不在这个战役', kids: away, counted: true }, ...nodes.slice(i)]
}
