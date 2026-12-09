import type { CheckAdvMode, CheckKind, CheckRequest, CheckRollResult, ShownCheckOptions } from '../rules/kernel/checks'
import type { RosterCategory } from '../rules/kernel/people'
import { CHECK_SPECS } from '../ui/dice/check-spec'
import { formatCheckLine } from './check-tray-helpers'

export type CheckScope = 'single' | 'group' | 'contest'
export type DcSourceMode = 'manual' | 'actorDc' | 'passive'

export interface AutoDcState {
  source: DcSourceMode
  actorId: string | null
  dcKey: string
  skillKey: string
}

export interface GroupMemberResult {
  actorId: string
  name: string
  category: RosterCategory
  initMod: number
  roll: CheckRollResult | null
  line: string
  details: string[]
  error?: string
  tied?: boolean
}

export interface GroupResultView {
  kind: CheckKind
  key: string
  label: string
  target: number | null
  dcNote: string
  items: GroupMemberResult[]
  recordId: number | null
}

export interface GroupDamageRef {
  amount: string
  onSave: 'half' | 'none'
}

export interface GroupHistorySnapshot {
  actorIds: string[]
  kind: CheckKind
  key: string
  mode: CheckAdvMode
  bonus?: string
  ability?: string | null
  target?: number | null
  dcNote?: string
}

export interface ContestSideConfig {
  actorId: string
  kind: CheckKind
  key: string
  mode: CheckAdvMode
  bonus: string
  ability: string | null
}

export interface ContestDefenderEntry {
  actorId: string
  name: string
  category: RosterCategory
  kind: CheckKind
  key: string
  itemLabel: string
  passive: number | null
  roll: CheckRollResult | null
  total: number | null
  line: string
  details: string[]
  diff: number | null
  outcome: 'initiator' | 'defender' | 'tie' | null
  error?: string
}

export interface ContestResultView {
  title: string
  initiator: {
    actorId: string
    name: string
    category: RosterCategory
    kind: CheckKind
    key: string
    itemLabel: string
    roll: CheckRollResult
    line: string
    details: string[]
  }
  usePassive: boolean
  defenders: ContestDefenderEntry[]
  recordId: number | null
}

export interface ContestHistorySnapshot {
  initiator: ContestSideConfig
  defenderIds: string[]
  defenderKind: CheckKind
  defenderKey: string
  defenderMode: CheckAdvMode
  defenderBonus: string
  defenderAbility: string | null
  usePassive: boolean
}

export interface DcChoiceItem {
  key: string
  label: string
  dc: number
  note: string
}

export function actorDcChoices(opts: ShownCheckOptions | null): DcChoiceItem[] {
  if (!opts) return []
  const spells: DcChoiceItem[] = (opts.spellDcs ?? []).map((s) => {
    const ab = opts.abilities.find((a) => a.key === s.ability)?.label ?? ''
    const abNote = ab ? `（${ab}）` : ''
    return {
      key: `spell:${s.id}`,
      label: `${s.label} · 施法 DC ${s.dc}${abNote}`,
      dc: s.dc,
      note: `${opts.name} · ${s.label}施法 DC`,
    }
  })
  const abilities: DcChoiceItem[] = opts.abilities.map((a) => ({
    key: `ab:${a.key}`,
    label: `${a.label}能力 DC ${a.dc}`,
    dc: a.dc,
    note: `${opts.name} · ${a.label}能力 DC`,
  }))
  return [...spells, ...abilities]
}

export function passiveChoices(opts: ShownCheckOptions | null): Array<{ key: string; label: string; skillLabel: string; passive: number }> {
  if (!opts) return []
  return opts.skills.map((s) => ({
    key: s.key,
    label: `${s.label} · 被动 ${s.passive}`,
    skillLabel: s.label,
    passive: s.passive,
  }))
}

export function resolveAutoDc(state: AutoDcState, sourceOpts: ShownCheckOptions | null): { dc: number | null; note: string } {
  if (state.source === 'manual' || !sourceOpts) return { dc: null, note: '' }
  if (state.source === 'actorDc') {
    const list = actorDcChoices(sourceOpts)
    const picked = list.find((c) => c.key === state.dcKey) ?? list[0]
    return picked ? { dc: picked.dc, note: picked.note } : { dc: null, note: '' }
  }
  const skills = passiveChoices(sourceOpts)
  const sk = skills.find((s) => s.key === state.skillKey) ?? skills.find((s) => s.key === 'prc') ?? skills[0]
  return sk ? { dc: sk.passive, note: `${sourceOpts.name} 被动${sk.skillLabel}` } : { dc: null, note: '' }
}

export function sortGroupResults(items: GroupMemberResult[], kind: CheckKind): GroupMemberResult[] {
  if (kind !== 'initiative') return items.map((x) => ({ ...x, tied: false }))
  const valid = items.filter((x) => x.roll !== null).sort((a, b) => {
    const diff = (b.roll?.total ?? 0) - (a.roll?.total ?? 0)
    if (diff !== 0) return diff
    return b.initMod - a.initMod
  })
  const failed = items.filter((x) => x.roll === null).map((x) => ({ ...x, tied: false }))
  const counts = new Map<number, number>()
  for (const x of valid) {
    const t = x.roll!.total
    counts.set(t, (counts.get(t) ?? 0) + 1)
  }
  return [...valid.map((x) => ({ ...x, tied: (counts.get(x.roll!.total) ?? 0) > 1 })), ...failed]
}

export function evaluateGroupSummary(items: GroupMemberResult[], kind: CheckKind, dc: number | null): {
  validCount: number
  passCount: number
  failCount: number
  groupPass: boolean | null
} {
  const valid = items.filter((x) => x.roll !== null)
  if (dc === null || !Number.isFinite(dc) || !valid.length) {
    return { validCount: valid.length, passCount: 0, failCount: 0, groupPass: null }
  }
  const passCount = valid.filter((x) => x.roll!.total >= dc).length
  const failCount = valid.length - passCount
  const isGroupCheck = kind === 'ability' || kind === 'skill' || kind === 'tool'
  const groupPass = isGroupCheck ? passCount >= Math.ceil(valid.length / 2) : null
  return { validCount: valid.length, passCount, failCount, groupPass }
}

export function saveDamageRef(damage: number, passed: boolean, onSave: 'half' | 'none'): number {
  const clean = Math.max(0, Math.trunc(damage))
  if (!passed) return clean
  return onSave === 'none' ? 0 : Math.floor(clean / 2)
}

export function evaluateContestOutcome(initTotal: number, defTotal: number): {
  diff: number
  outcome: 'initiator' | 'defender' | 'tie'
} {
  const diff = initTotal - defTotal
  if (diff > 0) return { diff, outcome: 'initiator' }
  if (diff < 0) return { diff, outcome: 'defender' }
  return { diff: 0, outcome: 'tie' }
}

export function itemTitleOf(opts: ShownCheckOptions | null, kind: CheckKind, key: string): string {
  if (!opts) return CHECK_SPECS[kind].label
  if (kind === 'ability') return `${opts.abilities.find((a) => a.key === key)?.label ?? key}检定`
  if (kind === 'save') return `${opts.abilities.find((a) => a.key === key)?.label ?? key}豁免`
  if (kind === 'skill') return `${opts.skills.find((s) => s.key === key)?.label ?? key}检定`
  if (kind === 'tool') return `${opts.tools.find((t) => t.key === key)?.label ?? key}检定`
  return CHECK_SPECS[kind].label
}

export function formatRollBrief(r: CheckRollResult): string {
  if (r.fixed) return `固定 ${r.total}`
  return formatCheckLine({ ...r, target: null, success: null })
}

export function buildGroupRecordText(view: GroupResultView, dmg?: GroupDamageRef): {
  title: string
  subtitle: string
  line: string
  details: string[]
} {
  const dc = view.target
  const sum = evaluateGroupSummary(view.items, view.kind, dc)
  const dmgNum = dmg && String(dmg.amount ?? '').trim() !== '' ? Number(String(dmg.amount).trim()) : NaN
  const hasDmg = view.kind === 'save' && dc !== null && Number.isFinite(dmgNum) && dmgNum >= 0
  if (view.kind === 'initiative') {
    const order = view.items.map((x, idx) => (x.roll ? `#${idx + 1} ${x.name} ${x.roll.total}${x.tied ? '(同分)' : ''}` : `${x.name}(${x.error ?? '失败'})`))
    return {
      title: `群体先攻（${view.items.length} 人）`,
      subtitle: view.items.slice(0, 4).map((x) => `${x.name} ${x.roll?.total ?? '—'}`).join(' · '),
      line: `先攻顺位：${order.join(' → ')}`,
      details: view.items.map((x, idx) => (x.roll ? `#${idx + 1} ${x.name}：${x.line}${x.tied ? '（同分）' : ''}` : `${x.name}：未掷出（${x.error ?? '出错'}）`)),
    }
  }
  const verdictTag = dc === null ? '' : sum.groupPass !== null ? ` · 成功 ${sum.passCount}/${sum.validCount}（${sum.groupPass ? '群体通过' : '群体未过'}）` : ` · 成功 ${sum.passCount} / 失败 ${sum.failCount}`
  const dcPrefix = dc !== null ? `DC ${dc}${view.dcNote ? `(${view.dcNote})` : ''}` : '未设 DC'
  const parts = view.items.map((x) => {
    if (!x.roll) return `${x.name}(${x.error ?? '失败'})`
    if (dc === null) return `${x.name} ${x.roll.total}`
    const pass = x.roll.total >= dc
    const dmgTxt = hasDmg ? ` · 参考${saveDamageRef(dmgNum, pass, dmg!.onSave)}` : ''
    return `${x.name} ${x.roll.total}(${pass ? '成功' : '失败'}${dmgTxt})`
  })
  return {
    title: `群体${view.label}（${view.items.length} 人）`,
    subtitle: `${dcPrefix}${verdictTag}`,
    line: `${view.label} · ${dcPrefix}${verdictTag}：${parts.join('；')}`,
    details: view.items.map((x) => {
      if (!x.roll) return `${x.name}：未掷出（${x.error ?? '出错'}）`
      const passTxt = dc === null ? '' : x.roll.total >= dc ? ' · 成功' : ' · 失败'
      const dmgTxt = dc !== null && hasDmg ? ` · 参考伤害 ${saveDamageRef(dmgNum, x.roll.total >= dc, dmg!.onSave)}` : ''
      return `${x.name}：${x.line}${passTxt}${dmgTxt}`
    }),
  }
}

export function diceDetailsOf(r: CheckRollResult): string[] {
  return r.dice.map((d) => `d${d.faces}: ${d.results.map((x) => (x.active ? String(x.result) : `${x.result}(舍弃)`)).join('、')}`)
}

export function buildMultiCheckRequest(kind: CheckKind, key: string, mode: CheckAdvMode, bonus: string, ability: string | null, dcNum: number | null): CheckRequest {
  const spec = CHECK_SPECS[kind]
  return {
    kind, ...(spec.needsKey ? { key } : {}), mode,
    ...(spec.supportsBonus && bonus.trim() ? { bonus: bonus.trim() } : {}),
    ...(spec.supportsDc && dcNum !== null && Number.isFinite(dcNum) ? { target: dcNum } : {}),
    ...(spec.supportsAbilityOverride && ability ? { ability } : {}),
  }
}

export function buildContestDefEntry(params: {
  opts: ShownCheckOptions | null
  actorId: string
  fallbackName: string
  category: RosterCategory
  kind: CheckKind
  key: string
  initTotal: number
  roll?: CheckRollResult | null
  line?: string
  details?: string[]
  passiveVal?: number | null
  error?: string
}): ContestDefenderEntry {
  const { opts, actorId, fallbackName, category, kind, key, initTotal, roll, line, details, passiveVal, error } = params
  const name = opts?.name ?? fallbackName
  const itemLabel = itemTitleOf(opts, kind, key)
  if (passiveVal !== undefined && passiveVal !== null) {
    const { diff, outcome } = evaluateContestOutcome(initTotal, passiveVal)
    const skName = opts?.skills.find((s) => s.key === key)?.label ?? ''
    return { actorId, name, category, kind, key, itemLabel: `${skName}被动`, passive: passiveVal, roll: null, total: passiveVal, line: `被动值 ${passiveVal}`, details: [], diff, outcome }
  }
  if (!roll) {
    return { actorId, name, category, kind, key, itemLabel, passive: null, roll: null, total: null, line: '', details: [], diff: null, outcome: null, error: error ?? '未掷出' }
  }
  const { diff, outcome } = evaluateContestOutcome(initTotal, roll.total)
  return { actorId, name, category, kind, key, itemLabel, passive: null, roll, total: roll.total, line: line ?? formatRollBrief(roll), details: details ?? diceDetailsOf(roll), diff, outcome }
}

export function buildContestRecordText(view: ContestResultView): {
  title: string
  subtitle: string
  line: string
  details: string[]
} {
  const init = view.initiator
  const cmp = view.defenders.map((d) => {
    if (d.total === null || !d.outcome) return `vs ${d.name}(${d.error ?? '失败'})`
    const resTxt = d.outcome === 'initiator' ? `发起方胜 +${d.diff}` : d.outcome === 'defender' ? `应对方胜 +${Math.abs(d.diff ?? 0)}` : '平局·维持现状'
    return `vs ${d.name} ${d.itemLabel} ${d.total}（${resTxt}）`
  })
  return {
    title: view.title,
    subtitle: `${init.name} ${init.itemLabel} ${init.roll.total} vs ${view.defenders.length} 名应对方`,
    line: `${init.name} ${init.itemLabel} ${init.roll.total} ${cmp.join('；')}`,
    details: [
      `发起方 · ${init.name} ${init.itemLabel}：${init.line}`,
      ...view.defenders.map((d) => {
        if (d.total === null || !d.outcome) return `应对方 · ${d.name}：未完成（${d.error ?? '出错'}）`
        const resTxt = d.outcome === 'initiator' ? `发起方胜（+${d.diff}）` : d.outcome === 'defender' ? `应对方胜（+${Math.abs(d.diff ?? 0)}）` : '平局（维持现状）'
        return `应对方 · ${d.name} ${d.itemLabel}：${d.line} → ${resTxt}`
      }),
    ],
  }
}
