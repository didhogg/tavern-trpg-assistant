import type { CheckKind, CheckRequest, CheckRollResult, ShownCheckOptions } from '../rules/kernel/checks'
import type { Glossary, RosterCategory } from '../rules/kernel/people'
import type { KernelChange } from '../schemas/kernel'
import { CHECK_SPECS } from '../ui/dice/check-spec'
import type { RollRecord } from './dice'

export type TrayTab = 'free' | 'check' | 'recent'
export type ActorFilter = 'all' | RosterCategory

export interface CheckEntryRequest {
  actorId?: string | null
  kind: CheckKind
  key?: string
  /** 要查的那一项叫什么（这个人物没有它时拿来说明）。 */
  label?: string
  /** 难度，填进检定页那一格。 */
  dc?: number
}

export interface PreviewLine {
  label: string
  from: string
  to: string
}

export interface CheckResultView {
  actorId: string
  actorName: string
  title: string
  subtitle: string
  roll: CheckRollResult
  line: string
  details: string[]
  recordId: number | null
  applied: boolean
}

export interface PendingCheckWrite {
  owner: string
  contextVersion: number
  actorId: string
  actorName: string
  title: string
  request: CheckRequest
  points: number[]
  revision: number
  result: CheckRollResult
  view: CheckResultView
  previewLines: PreviewLine[]
  changes: KernelChange[]
}

const MODE_LABEL = { normal: '', adv: ' 优势', dis: ' 劣势' } as const

export function formatCheckLine(roll: CheckRollResult): string {
  if (roll.fixed) return `${roll.total}（固定先攻）`
  const diceText = roll.dice.map((d) => {
    if (d.faces === 20 && d.results.length > 1) {
      const kept = d.results.find((r) => r.active)?.result
      return `${roll.mode === 'adv' ? '取高' : '取低'} ${d.results.map((r) => r.result).join('/')}（${kept}）`
    }
    return d.results.filter((r) => r.active).map((r) => r.result).join(' + ')
  }).filter(Boolean).join(' · ')
  const tag = roll.target !== null ? (roll.success ? ` · 难度 ${roll.target} 成功` : ` · 难度 ${roll.target} 失败`) : ''
  return `${roll.formula}${MODE_LABEL[roll.mode]} = ${roll.total}${diceText ? `（${diceText}）` : ''}${tag}`
}

export function buildDeathPreview(r: CheckRollResult, glossary: Glossary | null): PreviewLine[] {
  if (!r.death) return []
  const { before, after } = r.death
  const statusMap = new Map((glossary?.statuses ?? []).map((s) => [s.id, String(s.name)]))
  const statusText = (list: string[]) => list.map((id) => statusMap.get(id) ?? id).join('、') || '无'
  const lines: PreviewLine[] = [
    { label: '死亡豁免成功', from: String(before.success), to: String(after.success) },
    { label: '死亡豁免失败', from: String(before.failure), to: String(after.failure) },
  ]
  if (before.hp !== after.hp) lines.push({ label: '当前生命', from: String(before.hp), to: String(after.hp) })
  const gained = after.statuses.filter((s) => !before.statuses.includes(s))
  const lost = before.statuses.filter((s) => !after.statuses.includes(s))
  if (gained.length || lost.length) {
    lines.push({ label: '状态变化', from: statusText(lost), to: statusText(gained) })
  }
  return lines
}

export function buildConcPreview(r: CheckRollResult, opts: ShownCheckOptions | null): PreviewLine[] {
  if (!r.concentration) return []
  const names = new Map((opts?.concentration?.effects ?? []).map((e) => [e.id, e.name]))
  return r.concentration.beforeIds
    .filter((id) => !r.concentration!.afterIds.includes(id))
    .map((id) => ({ label: names.get(id) ?? '专注', from: '专注中', to: '结束' }))
}

export function checkLabel(opts: ShownCheckOptions | null, kind: CheckKind, key: string, abilityOverride?: string | null): { title: string; subtitle: string } {
  const spec = CHECK_SPECS[kind]
  if (!opts) return { title: spec.label, subtitle: '' }
  const abMap = new Map(opts.abilities.map((a) => [a.key, a.label]))
  if (kind === 'ability') return { title: `${opts.name} · ${abMap.get(key) ?? key}检定`, subtitle: spec.label }
  if (kind === 'save') return { title: `${opts.name} · ${abMap.get(key) ?? key}豁免`, subtitle: spec.label }
  if (kind === 'skill') {
    const sk = opts.skills.find((s) => s.key === key)
    const ab = abilityOverride || sk?.ability || ''
    return { title: `${opts.name} · ${sk?.label ?? key}`, subtitle: `${abMap.get(ab) ?? ab} · ${spec.label}` }
  }
  if (kind === 'tool') {
    const tool = opts.tools.find((t) => t.key === key)
    const ab = abilityOverride || tool?.ability || ''
    return { title: `${opts.name} · ${tool?.label ?? key}`, subtitle: `${abMap.get(ab) ?? ab} · ${spec.label}` }
  }
  if (kind === 'initiative') return { title: `${opts.name} · 先攻`, subtitle: spec.label }
  if (kind === 'concentration') return { title: `${opts.name} · 专注检定`, subtitle: opts.concentration?.effects.length ? `维持：${opts.concentration.effects.map((e) => e.name).join('、')}` : '当前无专注效果' }
  return { title: `${opts.name} · 死亡豁免`, subtitle: opts.death ? `成功 ${opts.death.success} · 失败 ${opts.death.failure}` : spec.label }
}

export function defaultKeyFor(kind: CheckKind, opts: ShownCheckOptions | null, preferred?: string): string {
  if (!opts) return preferred ?? ''
  if (kind === 'ability' || kind === 'save') {
    if (preferred && opts.abilities.some((a) => a.key === preferred)) return preferred
    return opts.abilities[0]?.key ?? ''
  }
  if (kind === 'skill') {
    if (preferred && opts.skills.some((s) => s.key === preferred)) return preferred
    return opts.skills[0]?.key ?? ''
  }
  if (kind === 'tool') {
    if (preferred && opts.tools.some((t) => t.key === preferred)) return preferred
    return opts.tools[0]?.key ?? ''
  }
  return ''
}

export function makeCheckView(actorId: string, opts: ShownCheckOptions | null, r: CheckRollResult, req: CheckRequest, applied: boolean): CheckResultView {
  const { title, subtitle } = checkLabel(opts, r.kind, r.key ?? '', req.ability)
  const line = formatCheckLine(r)
  const details: string[] = [
    `公式：${r.formula}`,
    ...r.dice.map((d) => `d${d.faces}：${d.results.map((x) => (x.active ? String(x.result) : `${x.result}(舍弃)`)).join('、')}`),
  ]
  if (r.concentration && r.concentration.beforeIds.length) {
    details.push(`专注难度 ${r.concentration.dc}（${r.concentration.dcFrom === 'damage' ? `按伤害 ${r.concentration.damage}` : r.concentration.dcFrom === 'manual' ? '手填' : '默认 10'}）`)
  }
  return { actorId, actorName: opts?.name ?? '', title, subtitle, roll: r, line, details, recordId: null, applied }
}

export interface DraftState {
  mode: 'rule' | 'adv' | 'dis'
  bonus: string
  dc: string
  damage: string
  dcFrom: 'default' | 'damage' | 'manual'
  ability: string | null
}

export function buildCheckRequest(kind: CheckKind, key: string, draft: DraftState): CheckRequest {
  const spec = CHECK_SPECS[kind]
  const dcStr = String(draft.dc ?? '').trim()
  const dmgStr = String(draft.damage ?? '').trim()
  const dcNum = dcStr === '' ? null : Number(dcStr)
  const dmgNum = dmgStr === '' ? null : Number(dmgStr)
  return {
    kind, ...(spec.needsKey ? { key } : {}), mode: draft.mode,
    ...(spec.supportsBonus && String(draft.bonus ?? '').trim() ? { bonus: String(draft.bonus).trim() } : {}),
    ...(spec.supportsDc && Number.isFinite(dcNum) && dcNum !== null ? { target: dcNum } : {}),
    ...(kind === 'concentration' ? { dcFrom: draft.dcFrom, ...(Number.isFinite(dmgNum) && dmgNum !== null ? { damage: dmgNum } : {}) } : {}),
    ...(spec.supportsAbilityOverride && draft.ability ? { ability: draft.ability } : {}),
  }
}

export function toCheckHistoryEntry(view: CheckResultView, req: CheckRequest, extraDetails: string[] = []): Omit<RollRecord, 'id' | 'at'> {
  return {
    source: 'check',
    title: view.title,
    subtitle: view.subtitle,
    note: view.title,
    expression: view.roll.formula,
    formula: view.roll.formula,
    mode: view.roll.mode,
    total: view.roll.total,
    line: view.applied ? view.line : `${view.line}（未应用）`,
    ...(view.roll.natural ? { natural: view.roll.natural } : {}),
    details: [...view.details, ...extraDetails],
    applied: view.applied,
    check: {
      actorId: view.actorId, kind: req.kind, ...(req.key ? { key: req.key } : {}),
      ...(req.ability ? { ability: req.ability } : {}), mode: req.mode ?? 'rule',
      ...(req.bonus ? { bonus: req.bonus } : {}), target: req.target ?? null,
      damage: req.damage ?? null, ...(req.dcFrom ? { dcFrom: req.dcFrom } : {}),
    },
  }
}
