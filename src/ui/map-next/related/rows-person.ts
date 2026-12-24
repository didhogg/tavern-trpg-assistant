// 【关联 · 人物】（稿 §5.9.9，纯计算）：三组就是人物列表的三个分类，名字、先后读它的登记；物品排在拿着它的人下面。
import type { LinkItem } from '../../../core/map/links-of'
import { byName, goneGroup, type RelNode, type RelSort } from './rel-tree'

export interface PersonFact { id: string; name: string; group: string; trashed: boolean; pinned: boolean }
export interface PersonLinks { person: readonly LinkItem[]; /** 某人手里的一件。gone = 这件不在了。 */ things: ReadonlyArray<{ item: LinkItem; actor: string; name: string; gone?: boolean }> }

/** people = 人物列表现在的先后。 */
export function personNodes(l: PersonLinks, people: readonly PersonFact[], groups: ReadonlyArray<{ id: string; label: string }>, idOf: (i: LinkItem) => string, sort: RelSort): RelNode[] {
  const link = new Map(l.person.map((i) => [idOf(i), i])), at = new Map(people.map((p) => [p.id, p])), lost: RelNode[] = []
  const things = new Map<string, RelNode[]>()
  for (const t of l.things) {
    const n: RelNode = { key: t.item.key, name: t.name, kids: [], item: t.item, icon: 'flask', leaf: true }
    if (t.gone || !at.has(t.actor)) { lost.push({ ...n, gone: at.has(t.actor) ? '这件东西已经不在了' : '拿着它的人已经不在了' }); continue }
    const a = things.get(t.actor); if (a) a.push(n); else things.set(t.actor, [n])
  }
  for (const [id, item] of link) if (!at.has(id)) lost.unshift({ key: item.key, name: '人物', kids: [], item, icon: 'user', gone: '它被删掉了' })
  const list = people.filter((p) => link.has(p.id) || things.has(p.id)).sort((a, b) => Number(b.pinned) - Number(a.pinned) || (sort === 'name' ? byName(a, b) : 0))
  const node = (p: PersonFact): RelNode => ({ key: link.get(p.id)?.key ?? `p:${p.id}`, name: p.name, actor: p.id, kids: things.get(p.id) ?? [], ...(link.has(p.id) ? { item: link.get(p.id)! } : {}) })
  const box = (key: string, name: string, kids: RelNode[]): RelNode[] => (kids.length ? [{ key, name, kids, counted: true }] : [])
  return [...groups.flatMap((g) => box(`p:${g.id}`, g.label, list.filter((p) => !p.trashed && p.group === g.id).map(node))), ...box('p:trash', '回收站', list.filter((p) => p.trashed).map(node)), ...goneGroup('p', lost)]
}
