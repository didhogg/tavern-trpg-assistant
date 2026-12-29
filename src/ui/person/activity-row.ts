// 展开区 / 物品卡动作行（§7.5）的纯函数：图标、哪些栏要出现、名字下小字、命中 / 豁免文字。
import { filterZeroDiceDamages } from './actions-groups'

export interface ActivityRowSave { ability: string[]; dc: number }
export interface ActivityRowRoll { itemId: string; attackId: string | null; damageId: string | null; isHealing: boolean }
export interface ActivityRowData {
  id?: string
  name: string
  labels?: Record<string, unknown>
  hidden?: boolean
  canUse?: boolean
  costs?: unknown[]
  type?: string
  uses?: { value: number; max: number } | null
  save?: ActivityRowSave | null
  roll?: ActivityRowRoll | null
}

const ICONS: Record<string, string> = {
  attack: 'sword', cast: 'magic-wand', save: 'shield', heal: 'first-aid', damage: 'fire', check: 'dice-five', summon: 'users',
}
/** 动作行的小图标（§7.5）：cast 和法术的动作都是 magic-wand，其他按动作类型，兜底 sparkle。 */
export function activityIcon(type?: string, itemType?: string): string {
  const t = String(type ?? '')
  if (t === 'cast' || String(itemType ?? '') === 'spell') return 'magic-wand'
  return ICONS[t] ?? 'sparkle'
}

export const damageLabelsOf = (labels: Record<string, unknown> | undefined, foldZeroDice = false): { shown: string[]; folded: boolean } => {
  const raw = (Array.isArray(labels?.damages) ? labels!.damages as Array<Record<string, unknown>> : []).map((d) => String(d?.label ?? d?.formula ?? '')).filter(Boolean)
  return filterZeroDiceDamages(raw, foldZeroDice)
}

/** 整张表有没有命中 / 豁免、伤害栏（都没有就不出那个栏头和那一栏）。 */
export function activityColumns(actions: ActivityRowData[]): { hitSave: boolean; damage: boolean } {
  const hitSave = actions.some((a) => !!a.labels?.toHit || !!a.save)
  const damage = actions.some((a) => damageLabelsOf(a.labels, false).shown.length > 0)
  return { hitSave, damage }
}

/** 名字下小字：时间 · 距离 · 范围（空的不写）。 */
export function activitySubline(labels: Record<string, unknown> | undefined): string {
  return [labels?.activation, labels?.range, labels?.target].map((x) => String(x ?? '').trim()).filter(Boolean).join(' · ')
}

export function hitText(raw: unknown): string {
  const s = String(raw ?? '').trim()
  if (!s) return ''
  if (/^[+-]/.test(s)) return s
  const n = Number(s)
  if (!Number.isFinite(n)) return s
  return n >= 0 ? `+${n}` : `−${Math.abs(n)}`
}

export function saveAbilityText(save: ActivityRowSave | null | undefined, nameOf: (key: string) => string): string {
  if (!save) return ''
  const names = (save.ability ?? []).map((k) => nameOf(String(k ?? '')) || String(k ?? '')).filter(Boolean)
  return names.length ? names.join('/') : `DC`
}

/** 动作按钮写 [施] 还是 [用]：cast 动作和法术写 [施]，其他写 [用]。 */
export const activityVerb = (activity: { type?: string }, itemType?: string): '施' | '用' =>
  String(activity?.type ?? '') === 'cast' || String(itemType ?? '') === 'spell' ? '施' : '用'
