import type { RestActorMeta, RestHealth, RestKind, RestOptions, RestPlan, RestReadout, RestRolls, RestRow } from '../rules/kernel/rest'

export const PERIOD_NAMES: Record<string, string> = { dawn: '黎明', dusk: '黄昏', day: '换日', sr: '短休', lr: '长休' }
const STAT_LABELS: Record<string, string> = {
  'system.attributes.hp.temp': '临时生命',
  'system.attributes.hp.tempmax': '临时生命上限调整',
  'system.attributes.exhaustion': '力竭',
  'system.attributes.hd.spent': '返还本体生命骰',
}

export interface GroupRestMemberState {
  id: string
  name: string
  img: string | null
  rankText: string
  included: boolean
  expanded: boolean
  healthOverride: RestHealth | 'inherit'
  amountOverride: number
  formulaOverride: string
  diceLimit?: number
  goal?: number
  spend: Record<string, number>
  order?: string[]
  skip: string[]
  targets: Record<string, number>
  returns?: Record<string, number>
  prepared: Record<string, boolean>
  actions: Record<string, Record<string, number>>
  options: RestOptions | null
  points: RestRolls
  result: RestReadout | null
  changed: boolean
  busy: boolean
  error: string
}

export function effectiveRestPlan(kind: RestKind, shared: RestPlan, m: GroupRestMemberState): RestPlan {
  const inherit = m.healthOverride === 'inherit'
  return {
    kind,
    health: m.healthOverride === 'inherit' ? shared.health : m.healthOverride,
    duration: shared.duration,
    periods: [...shared.periods],
    amount: inherit ? shared.amount : m.amountOverride,
    formula: inherit ? shared.formula : m.formulaOverride,
    ...(m.diceLimit !== undefined ? { diceLimit: m.diceLimit } : {}),
    ...(m.goal !== undefined ? { goal: m.goal } : {}),
    spend: { ...m.spend },
    ...(m.order ? { order: [...m.order] } : {}),
    skip: [...m.skip],
    targets: { ...m.targets },
    ...(m.returns ? { returns: { ...m.returns } } : {}),
    prepared: { ...m.prepared },
    actions: JSON.parse(JSON.stringify(m.actions)) as Record<string, Record<string, number>>,
  }
}

export function restMetaItemName(meta: RestActorMeta | undefined, id: string): string {
  return meta?.items[id] || '条目'
}

export function restMetaPoolName(meta: RestActorMeta | undefined, id: string): string {
  return id === 'body' ? '本体' : restMetaItemName(meta, id)
}

export function restMetaRowName(meta: RestActorMeta | undefined, row: RestRow): string {
  if (row.effectId) return meta?.effects[`${row.itemId ?? 'actor'}:${row.effectId}`] || '效果'
  if (row.kind === 'dice' && row.itemId) return `返还${restMetaItemName(meta, row.itemId)}生命骰`
  if (row.itemId) {
    const act = row.activityId ? meta?.activities[`${row.itemId}:${row.activityId}`] : ''
    return [restMetaItemName(meta, row.itemId), act].filter(Boolean).join(' · ')
  }
  if (row.kind === 'slots') return meta?.slots.find((s) => `system.spells.${s.key}.value` === row.path)?.label ?? '法术位'
  return STAT_LABELS[row.path] ?? row.label ?? '人物资源'
}

export function formatRestDuration(plan: Pick<RestPlan, 'duration' | 'periods'>): string {
  const dur = plan.duration ?? 0
  const durText = dur ? (dur % 60 ? `${dur} 分钟` : `${dur / 60} 小时`) : ''
  const periodText = plan.periods.map((p) => PERIOD_NAMES[p]).filter(Boolean).join('、')
  return [durText, periodText].filter(Boolean).join(' · ')
}

export function formatGroupRestRecord(kind: RestKind, plan: RestPlan, members: GroupRestMemberState[]) {
  const titleLabel = kind === 'short' ? '短休' : '长休'
  const participants = members.filter((m) => m.included && m.result)
  const changedCount = participants.filter((m) => m.changed).length
  const timeSummary = formatRestDuration(plan)
  const details: string[] = [...(timeSummary ? [`时间：${timeSummary}`] : [])]
  let totalRecovered = 0
  for (const m of participants) {
    const res = m.result!
    const meta = m.options?.meta
    const delta = res.hp.after - res.hp.before
    if (delta > 0) totalRecovered += delta
    const parts = [`生命 ${res.hp.before} → ${res.hp.after}/${res.hp.max}${delta > 0 ? `(+${delta})` : ''}`]
    if (!m.changed) parts.push('无数值变动')
    for (const d of res.dice) parts.push(`${restMetaPoolName(meta, d.id)} ${d.die}=${d.face}(+${d.hp})`)
    for (const row of res.rows) {
      if (m.skip.includes(row.key)) continue
      if (row.effectId || row.key.startsWith('delete:')) {
        if (row.removed) parts.push(`结束:${restMetaRowName(meta, row)}`)
      } else if (row.before !== row.after) {
        parts.push(`${restMetaRowName(meta, row)} ${row.before}→${row.after}`)
      }
    }
    details.push(`${m.name}：${parts.join('，')}`)
  }
  const title = `多人${titleLabel}汇总（${participants.length} 人）`
  const subtitle = [timeSummary, changedCount > 0 ? `${changedCount} 人有变动` : '全员无数值变动'].filter(Boolean).join(' · ')
  const line = details.join('；')
  return { title, subtitle, note: `多人${titleLabel}汇总`, line, details, total: totalRecovered }
}
