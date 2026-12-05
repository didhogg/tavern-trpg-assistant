// 兼职门槛（驾驶员 12-05）：新职业和人物已有的每个职业，各自作者数据里写的兼职要求（multiclassing.requirements，可能带 or：几项里满足一项）
// 对照人物现在的属性值。判断全在这里（按作者数据，不写死职业或属性名单）；界面只显示「满足 / 差在哪」，并按驾驶员选的档位（严格 / 提示 / 不检查）决定拦不拦。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者数据和官方文档对象没有类型声明。 */
import type { MulticlassGate, MulticlassNeed } from '../person-views'
import { rawClass } from './class-import'

const g = globalThis as any
type Group = Array<{ key: string; min: number }>

/** 作者的兼职要求 → 「几组里满足一组」：{ str: 13 } = 一组一项；{ str: 13, dex: 13 } = 一组两项都要；{ or: [{ str: 13 }, { dex: 13 }] } = 两组任选一组。 */
export function groupsOf(req: any, abilities: string[]): Group[] {
  const andOf = (o: any): Group => Object.entries(o ?? {}).filter(([k, v]) => abilities.includes(k) && typeof v === 'number').map(([key, min]) => ({ key, min: Number(min) }))
  if (!req || typeof req !== 'object') return []
  if (Array.isArray(req.or) && req.or.length) return req.or.map(andOf).filter((x: Group) => x.length)
  const one = andOf(req)
  return one.length ? [one] : []
}

/** 一个职业的要求对照人物现在的属性：满足 = 任一组全部达标（没有要求 = 满足）。 */
function check(groups: Group[], scores: Record<string, number>): { ok: boolean; groups: MulticlassNeed[][] } {
  const shown = groups.map((grp) => grp.map(({ key, min }) => ({ key, min, have: scores[key] ?? 0 })))
  return { ok: !shown.length || shown.some((grp) => grp.every((n) => n.have >= n.min)), groups: shown }
}

/** 人物已有的职业的要求：先按作者原始数据读（含 or），读不到就用物品自带的平铺要求。 */
async function existingGroups(item: any, abilities: string[]): Promise<Group[]> {
  try {
    const raw = await rawClass({ name: item.name, source: item.flags?.plutonium?.source ?? item.system?.source?.book })
    return groupsOf(raw?.multiclassing?.requirements, abilities)
  } catch { return groupsOf(item.system?.multiclassing?.requirements, abilities) }
}

/** 每个候选职业一行：新职业自己的要求 + 人物已有每个职业的要求（5e：现职业和新职业都要满足），都对照人物现在的属性值。 */
export async function multiclassGates(a: any, rows: Array<{ entry: any }>): Promise<Array<MulticlassGate | null>> {
  const abilities = Object.keys(g.CONFIG?.DND5E?.abilities ?? {})
  const scores = Object.fromEntries(abilities.map((k) => [k, Number(a.system?.abilities?.[k]?.value ?? 0)]))
  const have = a.items.filter((i: any) => i.type === 'class')
  const current = await Promise.all(have.map(async (item: any) => ({ item, groups: await existingGroups(item, abilities) })))
  const out: Array<MulticlassGate | null> = []
  for (const row of rows) {
    try {
      const raw = await rawClass(row.entry)
      const lacks: MulticlassGate['lacks'] = []
      const mine = check(groupsOf(raw?.multiclassing?.requirements, abilities), scores)
      if (!mine.ok) lacks.push({ who: 'new', groups: mine.groups })
      for (const c of current) { const r = check(c.groups, scores); if (!r.ok) lacks.push({ who: String(c.item.id), groups: r.groups }) }
      out.push({ ok: lacks.length === 0, lacks })
    } catch { out.push(null) }
  }
  return out
}
