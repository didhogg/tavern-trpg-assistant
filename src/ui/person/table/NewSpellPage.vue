<script lang="ts">
// 自定义法术小窗的纯数据整理（单元测试直接调）：表单状态 → 人物里一件新法术的数据，含官方 spell 字段与内置活动。
// 数据形状照 dnd5e 6.1 SpellData / Activities；选项由调用方从内核读到的清单给，不在这里写死。
import { descriptionHtml } from './feature-create'
import { mergeSystem, nestPaths } from './NewItemPage.vue'
import { parseFreeFormula } from '../../../rules/dice'

export type NewSpellEffect = 'utility' | 'attack' | 'save' | 'heal'
export interface NewSpellFormState {
  name: string
  level: number | string
  school: string
  /** 从库里加同一职业法术时的施法方式；没有职业用官方字段默认值（空串）。 */
  method?: string
  /** 0 未准备 / 1 已准备 / 2 始终准备；不给走官方字段默认值 0。 */
  prepared?: number
  sourceItem?: string | null
  effect: NewSpellEffect
  attackMode?: 'ranged' | 'melee'
  damageFormula?: string
  damageType?: string
  saveAbility?: string
  saveOn?: 'half' | 'none'
  healingFormula?: string
  description?: string
  /** 折叠区 FieldEditor 交回的 `{ 相对路径: 值 }`（flat，nestPaths 后并进 system）。 */
  extra?: Record<string, unknown>
}
export interface NewSpellData { name: string; type: 'spell'; flags: { 'tavern-trpg': { named: true; manual: true } }; system: Record<string, unknown> }

export function newSpellLevel(level: number | string | undefined): number {
  if (level === '' || level === undefined || level === null) return 1
  const n = Number(level)
  if (!Number.isFinite(n)) return 1
  return Math.min(9, Math.max(0, Math.trunc(n)))
}
export function newSpellName(f: Pick<NewSpellFormState, 'name' | 'level'>): string {
  const typed = String(f.name ?? '').trim().slice(0, 120)
  if (typed) return typed
  const level = newSpellLevel(f.level)
  return level === 0 ? '新戏法' : `新 ${level} 环法术`
}
/** 骰式只认官方骰式解析得了的；@mod / @abilities.* 这类官方取值先换成 0 再交同一解析器。空串 = 合法（没有伤害）。 */
export function spellFormulaError(raw: string): string | null {
  const t = String(raw ?? '').trim()
  if (!t) return null
  const masked = t.replace(/@[A-Za-z_][A-Za-z0-9_.]*/g, '0')
  const parsed = parseFreeFormula(masked)
  return parsed.ok ? null : '骰式解析不了'
}
function damagePart(raw: string | undefined, type: string, label: string): Record<string, unknown> | null {
  const formula = String(raw ?? '').trim()
  if (!formula) return null
  const err = spellFormulaError(formula)
  if (err) throw new Error(`${label}${err}：${formula}`)
  const types = type ? [type] : []
  const simple = /^(\d*)d(\d+)\s*([+-]\s*.+)?$/i.exec(formula)
  if (simple) {
    const count = Number(simple[1] || 1)
    const denomination = Number(simple[2])
    const rest = String(simple[3] ?? '').trim()
    if (!rest) return { number: count, denomination, bonus: '', types }
    if (rest.startsWith('+')) return { number: count, denomination, bonus: rest.slice(1).trim(), types }
  }
  return { custom: { enabled: true, formula }, types }
}
function newActivityId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let out = ''
  for (let i = 0; i < 16; i++) out += chars[Math.trunc(Math.random() * chars.length)]
  return out || 'activity00000001'
}
function buildActivity(f: NewSpellFormState, level: number, id: string): Record<string, unknown> {
  const base = { _id: id, consumption: { spellSlot: level > 0 } }
  const effect = f.effect ?? 'utility'
  if (effect === 'attack') {
    const part = damagePart(f.damageFormula, String(f.damageType ?? ''), '伤害骰')
    return {
      ...base, type: 'attack',
      attack: { ability: '', bonus: '', flat: false, type: { value: f.attackMode === 'melee' ? 'melee' : 'ranged', classification: 'spell' } },
      damage: { parts: part ? [part] : [] },
    }
  }
  if (effect === 'save') {
    const part = damagePart(f.damageFormula, String(f.damageType ?? ''), '伤害骰')
    return {
      ...base, type: 'save',
      save: { ability: f.saveAbility ? [f.saveAbility] : [], dc: { calculation: 'spellcasting' } },
      damage: { onSave: f.saveOn === 'none' ? 'none' : (f.saveOn === 'half' ? 'half' : (level === 0 ? 'none' : 'half')), parts: part ? [part] : [] },
    }
  }
  if (effect === 'heal') {
    const part = damagePart(f.healingFormula, 'healing', '治疗骰')
    return { ...base, type: 'heal', healing: part ?? {} }
  }
  if (effect !== 'utility') throw new Error(`不认识的施放效果：${String(effect)}`)
  return { ...base, type: 'utility' }
}

/** 表单 → 人物里的新法术数据（一次 person.create 写入：标记、归属、活动都在这份数据里）。 */
export function buildNewSpellData(f: NewSpellFormState, activityId?: string): NewSpellData {
  const level = newSpellLevel(f.level)
  const method = String(f.method ?? '')
  const prepared = Number.isFinite(Number(f.prepared)) ? Math.max(0, Math.min(2, Math.trunc(Number(f.prepared)))) : 0
  const extra = f.extra ? nestPaths(mergeSystem({}, f.extra)) : {}
  if (extra.level !== undefined || extra.school !== undefined || extra.method !== undefined || extra.prepared !== undefined) {
    // 上面几格由卡片固定表单负责，折叠区交回的不覆盖它们
    delete extra.level; delete extra.school; delete extra.method; delete extra.prepared
  }
  const id = activityId || newActivityId()
  const activity = buildActivity(f, level, id)
  const system: Record<string, unknown> = {
    ...mergeSystem({}, extra),
    level,
    school: String(f.school ?? ''),
    method,
    prepared,
    properties: Array.isArray((extra as Record<string, unknown>).properties) ? (extra as Record<string, unknown>).properties : [],
    activation: mergeSystem({ type: 'action', value: 1 }, (extra.activation as Record<string, unknown> | undefined) ?? {}),
    activities: { ...(((extra.activities as Record<string, unknown> | undefined) ?? {})), [id]: activity },
  }
  const source = String(f.sourceItem ?? '').trim()
  if (source) system.sourceItem = source
  const desc = String(f.description ?? '').trim()
  if (desc) system.description = { ...(system.description && typeof system.description === 'object' && !Array.isArray(system.description) ? system.description as Record<string, unknown> : {}), value: descriptionHtml(desc) }
  return {
    name: newSpellName(f),
    type: 'spell',
    flags: { 'tavern-trpg': { named: true, manual: true } },
    system,
  }
}
</script>

<template>
  <div data-testid="new-spell-stub" />
</template>
