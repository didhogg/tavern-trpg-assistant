import { PARTY, groupSchema, mapBlockOf, type MapGroup, type PositionData } from './data'
import { clearPosition, setPosition, updateGroups } from './ops'

export interface Member { id: string; name: string; img: string | null }
export interface Point { x: number; y: number }
export interface Subject { who: string; name: string; members: Member[]; position?: PositionData }
export interface Destination { scene: string; level?: string; point?: Point; at?: string; radius?: number }
export interface PositionChange {
  positions: PositionData[]
  clear: string[]
  groups: MapGroup[]
  remove: string[]
  // 仅用于本机撤销：旧存档可没有这两个数组。
  absent?: ('groups' | 'positions')[]
}
export const MAX_PIN_HISTORY = 10
export const personKey = (id: string) => 'person:' + id
export const groupKey = (id: string) => 'group:' + id

export function groupsOf(raw: unknown): MapGroup[] {
  return mapBlockOf(raw).block.groups.flatMap(g => {
    const result = groupSchema.safeParse(g)
    return result.success ? [result.data] : []
  })
}

/** 名单现算，每个队员只出现一次。个人位置优先，其次小队，剩下的属于主队。 */
export function subjectsOf(members: Member[], groups: MapGroup[], positions: PositionData[]): Subject[] {
  const byWho = new Map(positions.map(p => [p.who, p]))
  const remaining = new Set(members.map(m => m.id))
  const subjects: Subject[] = []
  for (const member of members) {
    const who = personKey(member.id)
    const position = byWho.get(who)
    if (!position) continue
    subjects.push({ who, name: member.name, members: [member], position })
    remaining.delete(member.id)
  }
  for (const group of groups) {
    const team = members.filter(m => remaining.has(m.id) && group.members.includes(m.id))
    if (!team.length) continue
    team.forEach(m => remaining.delete(m.id))
    const who = groupKey(group.id)
    subjects.push({ who, name: group.name, members: team, position: byWho.get(who) ?? byWho.get(PARTY) })
  }
  if (remaining.size || !members.length) {
    const team = members.filter(m => remaining.has(m.id))
    const name = team.length > 1 ? '队伍' : team[0]?.name ?? '我'
    subjects.unshift({ who: PARTY, name, members: team, position: byWho.get(PARTY) })
  }
  return subjects
}

export function movement(who: string, at?: Destination): PositionChange {
  return { positions: at ? [{ ...at, who }] : [], clear: at ? [] : [who], groups: [], remove: [] }
}

export function applyChange(raw: unknown, change: PositionChange) {
  let result = updateGroups(raw, change.remove, change.groups)
  for (const who of change.clear) result = clearPosition(result, who)
  for (const p of change.positions) result = setPosition(result, p.who, p)
  for (const key of change.absent ?? []) {
    if (Array.isArray(result[key]) && !result[key].length) delete result[key]
  }
  return result
}

/** 一次拆合也是一步。只保存受影响的原记录，撤销不覆盖地图的其它编辑。 */
export function inverse(change: PositionChange, positions: PositionData[], groups: MapGroup[], raw?: unknown): PositionChange {
  const clear = [...new Set([...change.clear, ...change.positions.map(p => p.who)])]
  const remove = [...new Set([...change.remove, ...change.groups.map(g => g.id)])]
  const absent = (['groups', 'positions'] as const).filter(key => raw && typeof raw === 'object' && !(key in raw))
  return { clear, remove, absent, positions: positions.filter(p => clear.includes(p.who)), groups: groups.filter(g => remove.includes(g.id)) }
}

export function beside(origin: PositionData, index: number, step: number, width: number, height: number): Destination {
  if (!origin.point) throw new Error('请先放置队伍')
  const ring = Math.floor(index / 6)
  const angle = index * Math.PI / 3 - Math.PI / 2
  const distance = step * (ring + 1)
  const x = Math.max(0, Math.min(width, origin.point.x + Math.cos(angle) * distance))
  const y = Math.max(0, Math.min(height, origin.point.y + Math.sin(angle) * distance))
  return { scene: origin.scene, level: origin.level, point: { x, y }, radius: origin.radius }
}
export function expand(team: Subject, step: number, width: number, height: number): PositionChange {
  const origin = team.position
  if (team.who !== PARTY || !origin?.point || team.members.length < 2) throw new Error('请先放置合队图章')
  const next = movement(PARTY)
  next.positions = team.members.map((m, i) => ({ who: personKey(m.id), ...beside(origin, i, step, width, height) }))
  return next
}
export function split(team: Subject, group: MapGroup, at: Destination): PositionChange {
  const picked = new Set(group.members)
  if (!picked.size || picked.size >= team.members.length || team.who !== PARTY ||
      group.members.some(id => !team.members.some(m => m.id === id))) throw new Error('请选择部分队员，至少留一人在原队')
  const change = movement(groupKey(group.id), at)
  change.groups.push(group)
  return change
}
export function merge(subjects: Subject[], selected: string[], at: Destination): PositionChange {
  const joining = subjects.filter(s => selected.includes(s.who))
  if (joining.length < 2 || (subjects.some(s => s.who === PARTY) && !selected.includes(PARTY))) throw new Error('请选中主队和要汇合的成员')
  const change = movement(PARTY, at)
  for (const { who } of joining) {
    if (who === PARTY) continue
    change.clear.push(who)
    if (who.startsWith('group:')) change.remove.push(who.slice(6))
  }
  return change
}
