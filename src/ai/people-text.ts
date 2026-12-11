import type { AiSheetOut } from '../rules/kernel/frame/commands-ai'
import type { AiSheetPlan } from '../rules/kernel/people-sheet'
import { ROSTER_CATEGORY_LABELS, type RosterCategory, type RosterRow } from '../rules/kernel/people-roster'
import type { AiPeopleZone } from '../rules/system-modules'

/**
 * 人物给 AI 的文字（P11-1 T2c，驾驶员 12-11 定的两类信息之「要一直记着的」）：
 * 人物数据 → 作者整机 GG Sheet Export 导出（小窗）→ 按体系登记的分块（rules/system-modules.ts ai.people）→ 开关树 actor/<编号>/<分块>。
 * 一次性结果（休息、掷骰、加经验……）不走这里：结果出来时按「结果一并填入输入框」进酒馆输入框。
 */
export interface PersonBlock { zone: string; label: string; title: string; text: string }

/** 体系登记 → 小窗导出要的参数。 */
export function aiSheetPlan(zones: readonly AiPeopleZone[]): AiSheetPlan {
  const keyOf = (pick: (z: AiPeopleZone) => boolean | undefined): string => zones.find(pick)?.sheet ?? ''
  return {
    keys: zones.flatMap((z) => (z.sheet ? [z.sheet] : [])),
    head: keyOf((z) => z.head) || (zones.find((z) => z.sheet)?.sheet ?? ''),
    bio: keyOf((z) => z.bio),
    status: zones.find((z) => z.status)?.id ?? 'status',
  }
}

export const personTitle = (name: string, label: string): string => `【人物·${name}·${label}】`

interface JournalNote { title?: unknown; text?: unknown }

/** 笔记（个人调整 adjustments.journal，每条标题 + 正文）。 */
export function noteText(adjustments: Record<string, unknown> | undefined): string {
  const journal = Array.isArray(adjustments?.journal) ? (adjustments.journal as JournalNote[]) : []
  return journal.flatMap((n) => {
    const title = typeof n.title === 'string' ? n.title.trim() : ''
    const text = typeof n.text === 'string' ? n.text.trim() : ''
    return title || text ? [[title && `### ${title}`, text].filter(Boolean).join('\n')] : []
  }).join('\n\n')
}

/** 导出结果 → 各分块的文字（空的分块不出）。页头（名字、种族职业等级一行）并进 head 那块的最前面。 */
export function personBlocks(out: AiSheetOut, zones: readonly AiPeopleZone[], adjustments?: Record<string, unknown>): PersonBlock[] {
  const plan = aiSheetPlan(zones)
  const blocks: PersonBlock[] = []
  for (const z of zones) {
    const key = z.status ? plan.status : z.sheet
    let text = z.note ? noteText(adjustments) : out.sections.filter((s) => s.key === key).map((s) => s.text).join('\n\n')
    if (z.sheet && z.sheet === plan.head && out.head) text = text ? `${out.head}\n\n${text}` : out.head
    if (text.trim()) blocks.push({ zone: z.id, label: z.label, title: personTitle(out.name, z.label), text: text.trim() })
  }
  return blocks
}

/** 一个人在名单里的那一行：玩家角色 = 名字（职业 等级 / 职业 等级）；其余 = 名字（体型 类型 · 挑战等级）。 */
function rosterLine(r: RosterRow): string {
  const classes = r.classes.map((c) => `${c.subclass ? `${c.name}（${c.subclass}）` : c.name}${c.levels ? ` ${c.levels}` : ''}`).join(' / ')
  const kind = [r.kind.join(' '), r.cr !== null ? `CR ${r.cr}` : ''].filter(Boolean).join(' · ')
  const about = classes || kind
  return about ? `${r.name}（${about}）` : r.name
}

/** 一个分类的名单块。回收站里的人不算。 */
export function rosterListText(cat: RosterCategory, rows: readonly RosterRow[]): PersonBlock | null {
  const list = rows.filter((r) => r.category === cat && r.adjustments.trashed !== true)
  if (!list.length) return null
  const label = `${ROSTER_CATEGORY_LABELS[cat]}名单`
  return { zone: 'list', label, title: `【${label}】`, text: list.map(rosterLine).join('、') }
}
