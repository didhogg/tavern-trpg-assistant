// 药丸小窗里填的东西 ⇄ 标签原文（稿 §5.4.3 的六种小窗，开发指令 §1.4）。小窗只管填，写成什么样都在这里。
import type { SystemNotesSpec } from '../../rules/system-modules'
import { linkPill, pillTarget } from './note-doc'
import { pillText, tagsOf, type PillNames } from './note-pill'

export type PillModel =
  | { kind: 'dice'; formula: string; /** null = 骰式，'' = 伤害但没写类型。 */ damage: string | null; label: string }
  | { kind: 'check'; dc: number | null; /** 查什么：skill:作者英文名、ability:属性、save:属性、tool:工具编号；null = 只有难度。 */ what: string | null; label: string }
  | { kind: 'hit' | 'initiative'; /** null = 还没填。 */ value: number | null; label: string }
  | { kind: 'recharge'; value: number | null }
  | { kind: 'chance'; value: number | null; yes: string; no: string; label: string }
  | { kind: 'link'; text: string; to: string }
const signed = (n: number): string => (n < 0 ? String(n) : `+${n}`)
const num = (s: string | undefined): number | null => (s !== undefined && /^[+-]?\d+$/.test(s.trim()) ? Number(s) : null)

/** 原文 → 小窗里的几格；不是这几种 = null。 */
export function readPill(raw: string, own: string | null = null): PillModel | null {
  const parts = tagsOf(raw), [a, b] = parts
  if (!a) return null
  const [v = '', label = '', c = '', d = '', e = ''] = a.args
  if (a.tag === 'dice' || a.tag === 'autodice') return { kind: 'dice', formula: v, damage: null, label }
  if (a.tag === 'd20') return { kind: 'dice', formula: `1d20${num(v) === null ? '' : signed(num(v)!)}`, damage: null, label }
  if (a.tag === 'damage') return { kind: 'dice', formula: v, damage: c, label }
  if (a.tag === 'dc' || a.tag === 'skill' || a.tag === 'actSave') {
    const dc = parts.find((p) => p.tag === 'dc'), what = [a, b].find((p) => p?.tag === 'skill' || p?.tag === 'actSave'), third = dc?.args[2] ?? ''
    if (!what && /^(ability|tool):./.test(third)) return { kind: 'check', dc: num(dc?.args[0]), what: third, label: (dc?.args[1] ?? '').replace(/^\d+\s*的?/, '').replace(/检定$/, '') }
    return { kind: 'check', dc: num(dc?.args[0]), what: !what ? null : what.tag === 'skill' ? `skill:${what.args[0] ?? ''}` : `save:${(what.args[0] ?? '').toLowerCase()}`, label: what?.tag === 'skill' ? what.args[2] ?? '' : '' }
  }
  if (a.tag === 'hit' || a.tag === 'initiative') return { kind: a.tag, value: num(v) ?? 0, label }
  if (a.tag === 'recharge') return { kind: 'recharge', value: num(v) ?? 6 }
  if (a.tag === 'chance') return { kind: 'chance', value: num(v) ?? 50, yes: d, no: e, label }
  if (a.tag === 'link' || a.tag === 'area') { const to = pillTarget(raw); return to ? { kind: 'link', text: pillText(raw, own), to } : null }
  return null
}

export type CheckGroup = 'skill' | 'ability' | 'save' | 'tool'
const splitWhat = (what: string | null): [CheckGroup | null, string] => { const i = what?.indexOf(':') ?? -1; return i > 0 ? [what!.slice(0, i) as CheckGroup, what!.slice(i + 1)] : [null, ''] }
/** 「查什么」能选的几组，照体系登记；没登记的 = 一组也没有。check = 开检定页时交给骰盘的编号。 */
export function checkGroups(spec: SystemNotesSpec | null): Array<{ id: CheckGroup; label: string; options: Array<{ what: string; label: string; check: string }> }> {
  if (!spec) return []
  const of = (id: CheckGroup, l: readonly { tag: string; label: string; check?: string }[], tail = '') => l.map((x) => ({ what: `${id}:${x.tag}`, label: `${x.label}${tail}`, check: x.check ?? x.tag }))
  return [{ id: 'skill' as const, label: '技能', options: of('skill', spec.skills) }, { id: 'ability' as const, label: '属性', options: of('ability', spec.abilities, '检定') }, { id: 'save' as const, label: '豁免', options: of('save', spec.abilities, '豁免') }, { id: 'tool' as const, label: '工具', options: of('tool', spec.tools) }].filter((g) => g.options.length)
}
const optionOf = (what: string | null, spec: SystemNotesSpec | null) => { const [group, key] = splitWhat(what); return group ? checkGroups(spec).find((g) => g.id === group)?.options.find((o) => o.what.toLowerCase() === `${group}:${key}`.toLowerCase()) ?? null : null }
/** 登记里的名字（属性检定不带「检定」两个字）。 */
export const checkLabel = (what: string | null, spec: SystemNotesSpec | null): string | null => { const o = optionOf(what, spec), [group] = splitWhat(what); return o ? (group === 'ability' ? o.label.slice(0, -2) : o.label) : null }
/** 开骰盘检定页要的几样；只有难度、体系没登记 = null。 */
export function checkOf(m: PillModel, spec: SystemNotesSpec | null): { kind: CheckGroup; key: string; label: string; dc?: number } | null {
  if (m.kind !== 'check') return null
  const o = optionOf(m.what, spec), [group] = splitWhat(m.what)
  return o && group ? { kind: group, key: o.check, label: o.label, ...(m.dc === null ? {} : { dc: m.dc }) } : null
}
/** 药丸上的技能、属性名字照体系登记。 */
export const pillNames = (spec: SystemNotesSpec | null): PillNames => ({ skill: (t) => spec?.skills.find((s) => s.tag.toLowerCase() === t.toLowerCase())?.label ?? null, ability: (t) => spec?.abilities.find((a) => a.tag === t.toLowerCase())?.label ?? null })

const DAMAGE_WORD = '伤害'
const plain = (s: string): string => s.replace(/[|{}]/g, ' ').replace(/\s+/g, ' ').trim()
export interface PillOut { raw: string; text: string | null }
/** 小窗里的几格 → 原文；填得不对 = 说哪里不对（药丸先保持原样）。 */
export function writePill(m: PillModel, spec: SystemNotesSpec | null, valid: (formula: string) => string | null): PillOut | { why: string } {
  const ok = (raw: string): PillOut => ({ raw, text: null })
  switch (m.kind) {
    case 'dice': {
      const f = plain(m.formula), why = f ? valid(f) : '先写骰式，比如 2d6+3'
      if (why) return { why }
      if (m.damage === null) return ok(`{@dice ${f}}`)
      const type = spec?.damageTypes.find((d) => d.tag === m.damage)
      return ok(`{@damage ${f}|${f} ${type?.label ?? ''}${DAMAGE_WORD}${type ? `|${type.tag}` : ''}}`)
    }
    case 'check': {
      if (m.dc !== null && (m.dc < 1 || m.dc > 99)) return { why: '难度写 1 到 99' }
      const head = m.dc === null ? '' : `{@dc ${m.dc}}`, [group, key] = splitWhat(m.what), label = checkLabel(m.what, spec) ?? (m.label || key)
      if (group === 'ability' || group === 'tool') return m.dc === null ? { why: `${group === 'tool' ? '工具' : '属性'}检定要写难度` } : ok(`{@dc ${m.dc}|${m.dc} ${plain(label)}检定|${group}:${key}}`)
      const tail = group === 'save' ? `{@actSave ${key}}` : group === 'skill' ? `{@skill ${key}||${plain(label)}}` : ''
      return head || tail ? ok([head, tail].filter(Boolean).join(' ')) : { why: '难度和查什么，至少写一样' }
    }
    case 'hit': return m.value !== null && Math.abs(m.value) <= 99 ? ok(`{@hit ${m.value}|命中 ${signed(m.value)}}`) : { why: '写 -99 到 +99' }
    case 'initiative': return m.value !== null && Math.abs(m.value) <= 99 ? ok(`{@initiative ${m.value}|先攻 ${signed(m.value)}}`) : { why: '写 -99 到 +99' }
    case 'recharge': return m.value !== null && m.value >= 2 && m.value <= 6 ? ok(`{@recharge ${m.value}}`) : { why: '写 2 到 6' }
    case 'chance': {
      if (m.value === null || !(m.value >= 1 && m.value <= 100)) return { why: '写 1 到 100' }
      const [yes, no] = [plain(m.yes), plain(m.no)]
      return ok(`{@chance ${m.value}|${m.value}% 几率${yes || no ? `||${yes}|${no}` : ''}}`)
    }
    case 'link': {
      const t = m.text.trim()
      if (!t) return { why: '显示的字不能空着' }
      const a = linkPill(t, m.to).attrs as { raw: string; text: string | null }
      return { raw: a.raw, text: a.text }
    }
  }
}

/** 点它要掷什么：骰式 + 成败门槛（几率、充能照作者的算法：大于 上限 − 门槛 算成）。检定另走骰盘的检定页。 */
export function rollOf(m: PillModel): { formula: string; success?: { atLeast: number; successText?: string; failureText?: string } } | null {
  if ('value' in m && m.value === null) return null
  switch (m.kind) {
    case 'dice': return { formula: m.formula }
    case 'hit': case 'initiative': return { formula: `1d20${m.value ? signed(m.value) : ''}` }
    case 'chance': return { formula: '1d100', success: { atLeast: 101 - m.value!, successText: m.yes || '成了', failureText: m.no || '没成' } }
    case 'recharge': return { formula: '1d6', success: { atLeast: m.value!, successText: '充好了', failureText: '没充好' } }
    default: return null
  }
}

/** 体系登记里的哪一种（点了没登记的，拿它说「这个战役的规则里没有…」）；通用的（骰式、几率、名字）= null。 */
export function systemKindOf(m: PillModel): { id: SystemNotesSpec['pills'][number]['id']; label: string } | null {
  switch (m.kind) {
    case 'dice': return m.damage === null ? null : { id: 'damage', label: '伤害' }
    case 'check': return m.what?.startsWith('save:') ? { id: 'save', label: '豁免' } : m.what ? { id: 'check', label: '检定' } : { id: 'dc', label: '难度' }
    case 'hit': return { id: 'hit', label: '命中' }
    case 'initiative': return { id: 'initiative', label: '先攻' }
    case 'recharge': return { id: 'recharge', label: '恢复骰' }
    default: return null
  }
}
/** 从单子里加一颗：正文里先放一颗样子（raw），小窗里的几格空着等填。 */
export function blankPill(id: SystemNotesSpec['pills'][number]['id'] | 'dice' | 'chance'): { raw: string; model: PillModel } {
  switch (id) {
    case 'dice': return { raw: '{@dice 2d6}', model: { kind: 'dice', formula: '', damage: null, label: '' } }
    case 'damage': return { raw: '{@damage 2d6|2d6 伤害}', model: { kind: 'dice', formula: '', damage: '', label: '' } }
    case 'hit': return { raw: '{@hit 0|命中 +0}', model: { kind: 'hit', value: null, label: '' } }
    case 'initiative': return { raw: '{@initiative 0|先攻 +0}', model: { kind: 'initiative', value: null, label: '' } }
    case 'recharge': return { raw: '{@recharge 6}', model: { kind: 'recharge', value: null } }
    case 'chance': return { raw: '{@chance 50|50% 几率}', model: { kind: 'chance', value: null, yes: '', no: '', label: '' } }
    case 'check': case 'save': case 'dc': return { raw: '{@dc 15}', model: { kind: 'check', dc: null, what: null, label: '' } }
  }
}
