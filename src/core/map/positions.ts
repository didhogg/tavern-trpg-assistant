import { PARTY, groupSchema, mapBlockOf, type MapGroup, type PositionData } from './data'

export interface Member { id: string; name: string; img: string | null }
export interface Point { x: number; y: number }
export interface Subject { who: string; name: string; members: Member[]; position?: PositionData }
export interface Destination { scene: string; level?: string; point?: Point; at?: string; radius?: number }
export const groupKey = (id: string) => 'group:' + id

export function groupsOf(raw: unknown): MapGroup[] {
  return mapBlockOf(raw).block.groups.flatMap(g => {
    const result = groupSchema.safeParse(g)
    return result.success ? [result.data] : []
  })
}

/** 名单现算，每个队员只出现一次：小队按名单分，其余属于主队。小队还没有自己的标记时看主队的。 */
export function subjectsOf(members: Member[], groups: MapGroup[], positions: PositionData[]): Subject[] {
  const byWho = new Map(positions.map(p => [p.who, p]))
  const remaining = new Set(members.map(m => m.id))
  const subjects: Subject[] = []
  for (const group of groups) {
    const team = members.filter(m => remaining.has(m.id) && group.members.includes(m.id))
    if (!team.length) continue
    team.forEach(m => remaining.delete(m.id))
    const who = groupKey(group.id)
    subjects.push({ who, name: group.name, members: team, position: byWho.get(who) ?? byWho.get(PARTY) })
  }
  const team = members.filter(m => remaining.has(m.id))
  if (team.length || !members.length) subjects.unshift({ who: PARTY, name: team.length > 1 ? '队伍' : team[0]?.name ?? '我', members: team, position: byWho.get(PARTY) })
  return subjects
}
