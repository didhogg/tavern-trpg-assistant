// 统一特征行：页头、属性页特质卡、特征抽屉共用一张表（2026-12-05 驾驶员批准）。
// 只读现有官方字段 / 成长 / 取下安排：体型、类型、速度、感官、阵营 + 官方 CONFIG.DND5E.traits 里的九类。
// 每项带名称、值、例外句、来源、自动 / 手加、取下目标；名称与来源都标好来路，显示仍只走唯一出口。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方人物 / 物品文档与 CONFIG 没有类型声明。 */
import { asData, fromAuthor, fromLibrary, named, plugin, type FrameText } from '../shown'
import type { KernelRefFlags } from '../../../core/saves/split'
import { flagsKey, sameGrantTarget, type OffRow } from './off'
import { itemText } from './sheet-texts'
import type { TraitGrowth } from './sheet-levels'
import type { SheetTraitLine, SheetTraitValue, SheetTraits } from './sheet-traits'
import { nameText, tableNames } from './registry-keys'
import { keyText } from './system-text'
import { alignmentText } from './alignment-text'

const g = globalThis as any
const T = (): any => g.dnd5e?.documents?.Trait
const CONFIG = (): any => g.CONFIG?.DND5E ?? {}
const TRAITS = ['armor', 'weapon', 'tool', 'languages', 'dr', 'di', 'dv', 'dm', 'ci'] as const
const DAMAGE = new Set(['dr', 'di', 'dv', 'dm'])
const BODY_TITLES: Record<string, string> = {
  size: 'DND5E.Size', type: 'DND5E.CreatureType', movement: 'DND5E.Speed', senses: 'DND5E.Senses', alignment: 'DND5E.Alignment',
}

const txt = (v: unknown): FrameText => {
  const s = typeof v === 'string' ? v : String(v ?? '')
  return keyText(s) ?? nameText(s, null) ?? fromAuthor(s, null)
}
const frame = (v: FrameText | string): FrameText => typeof v === 'string' ? txt(v) : v
const array = (v: unknown): string[] => Array.isArray(v) ? v.map(String) : v instanceof Set ? [...v].map(String) : v == null || v === '' ? [] : [String(v)]
const currentValue = (a: any, path: string): any => g.foundry.utils.getProperty(a.system, path.replace(/^system\./, ''))
const signed = (n: number): string => Number.isFinite(n) ? (n >= 0 ? `+${n}` : `−${Math.abs(n)}`) : ''
const isOff = (off: OffRow[], target: OffRow | undefined): boolean => !!target && off.some((row) => sameGrantTarget(row, target))
const keyOf = (trait: string, key: string): string => key.includes(':') ? key : `${trait}:${key}`

/** 官方特质键的名字（成长里的键带类别前缀，人物字段里不带；两种都认）。 */
function traitValueName(trait: string, key: string): string {
  const full = keyOf(trait, key)
  return String(T()?.keyLabel?.(full, { trait }) ?? key)
}
function traitTitle(trait: string): FrameText {
  const table = tableNames('traits', CONFIG().traits ?? {})
  return table[trait] ?? txt(T()?.traitLabel?.(trait) ?? trait)
}
function bodyTitle(key: string): FrameText {
  return keyText(BODY_TITLES[key]) ?? txt(key)
}
function typeName(itemType: string): FrameText {
  return keyText(`TYPES.Item.${itemType}`) ?? txt(itemType)
}
function sourceOfItem(a: any, itemId: string, entries: unknown[]): FrameText | null {
  const item = a.items?.get?.(itemId)
  if (!item) return null
  return plugin('{0}-{1}', typeName(String(item.type ?? '')), itemText(item, entries).name)
}
function sourceOfLevel(a: any, level: TraitGrowth, entries: unknown[]): FrameText | null {
  return sourceOfItem(a, level.itemId, entries) ?? (level.itemType ? typeName(level.itemType) : null)
}
/** 这条成长里有没有这一项（成长记录按类别前缀存，人物字段按叶子存）。 */
function findLevels(levels: TraitGrowth[], trait: string, raw: string): Array<{ level: TraitGrowth; key: TraitGrowth['keys'][number] }> {
  const full = keyOf(trait, raw)
  const out: Array<{ level: TraitGrowth; key: TraitGrowth['keys'][number] }> = []
  for (const level of levels) {
    if (!level.gained) continue
    for (const key of level.keys) {
      if (key.key === full || key.key === raw || (key.key.startsWith(`${trait}:`) && key.key.split(':').at(-1) === raw)) out.push({ level, key })
    }
  }
  return out
}
function targetOf(level: TraitGrowth, part: string): OffRow {
  return { ref: level.ref, advancement: level.advancement, level: level.level, part }
}
function levelOfOff(levels: TraitGrowth[], off: OffRow): TraitGrowth | null {
  return levels.find((row) => row.gained && row.ref === off.ref && row.advancement === off.advancement && (off.level === undefined || row.level === off.level)) ?? null
}
function valueLabel(trait: string, raw: string, ids?: Map<string, KernelRefFlags>): FrameText {
  const id = ids?.get(raw)
  return id ? named(traitValueName(trait, raw), id, true) : txt(traitValueName(trait, raw))
}
function customValues(data: any): string[] {
  return String(data?.custom ?? '').split(/[;；]/).map((x) => x.trim()).filter(Boolean)
}
function bypassText(trait: string, raw: string, data: any): FrameText | undefined {
  if (!['dr', 'di', 'dv'].includes(trait)) return undefined
  const bypasses = array(data?.bypasses)
  if (!bypasses.length || !CONFIG().damageTypes?.[raw]?.isPhysical) return undefined
  const types = bypasses.map((key) => String(CONFIG().itemProperties?.[key]?.label ?? key))
  const list = g.game?.i18n?.getListFormatter?.({ type: 'unit' })?.format(types) ?? types.join('、')
  const damage = traitValueName(trait, raw)
  const text = g.game?.i18n?.format?.('DND5E.DAMAGE.PhysicalBypass.Description', { damageTypes: damage, bypassTypes: list })
  return text ? fromLibrary(text) : undefined
}
function formulaText(formula: string): FrameText | undefined {
  if (/^[+-]?\d+(?:\.\d+)?$/.test(formula.trim())) return undefined
  return plugin('公式：{0}', asData(formula))
}
function dmText(a: any, formula: string): { text: FrameText; detail?: FrameText } {
  let total: number
  try { total = Number(g.dnd5e?.utils?.simplifyBonus?.(formula, a.getRollData?.({ deterministic: true }) ?? {})) || 0 }
  catch { total = 0 }
  return { text: asData(signed(total)), detail: formulaText(formula) }
}
/** 一条效果改动改到了这一类的哪几项（官方 actorKeyPath 下的四种写法：整组列表 / 单项 .value / 伤害修正 amount / 交流方式 communication）。 */
function changeRaws(path: string, c: any): string[] {
  const key = String(c?.key ?? '')
  if (key === `${path}.value`) return String(c.value ?? '').split(/[;；,]/).map((x: string) => x.trim()).filter(Boolean)
  const rest = key.startsWith(`${path}.`) ? key.slice(path.length + 1) : ''
  const hit = /^(?:amount\.([^.]+)|communication\.([^.]+)\.value|([^.]+)\.value)$/.exec(rest)
  return hit ? [hit[1] ?? hit[2] ?? hit[3]] : []
}
const effectChanges = (e: any): any[] => e.system?.changes ?? e.changes ?? []
const traitPath = (trait: string): string => String(T()?.actorKeyPath?.(trait) ?? `system.traits.${trait}`)
const effectSource = (e: any, itemParent: any): FrameText => (itemParent ? itemText(itemParent, []).name : fromLibrary(String(e.name ?? '效果')))
const effectHandle = (e: any, itemParent: any, disabled: boolean): NonNullable<SheetTraitValue['effect']> => ({ id: String(e.id), ...(itemParent ? { itemId: String(itemParent.id) } : {}), disabled })

function effectValue(a: any, trait: string, raw: string): { source: FrameText; off?: OffRow; effect: NonNullable<SheetTraitValue['effect']> } | null {
  const path = traitPath(trait)
  for (const e of a.allApplicableEffects?.() ?? []) {
    if (e.disabled || e.isSuppressed) continue
    for (const [index, c] of effectChanges(e).entries()) {
      if (!changeRaws(path, c).includes(raw)) continue
      const itemParent = e.parent?.documentName === 'Item' ? e.parent : null
      const ref = itemParent ? flagsKey(itemParent) : null
      return { source: effectSource(e, itemParent), effect: effectHandle(e, itemParent, false), ...(ref ? { off: { ref, effect: e.id, change: index } } : {}) }
    }
  }
  return null
}

/** 已被玩家停用的效果里改到这一类的项：不在人物上生效，只在抽屉里露出，方便再打开。取下记录管着的（整件取下、单条取下）不算。 */
function stoppedEffectValues(a: any, trait: string, off: OffRow[], baseIds?: Map<string, KernelRefFlags>): SheetTraitValue[] {
  const path = traitPath(trait)
  const out: SheetTraitValue[] = []
  for (const e of a.allApplicableEffects?.() ?? []) {
    if (!e.disabled || e.isSuppressed || e.flags?.trpg?.offController) continue
    const itemParent = e.parent?.documentName === 'Item' ? e.parent : null
    const ref = itemParent ? flagsKey(itemParent) : null
    if (ref && off.some((o) => o.ref === ref && (o.effect === e.id || (o.advancement === undefined && o.part === undefined && o.effect === undefined)))) continue
    for (const c of effectChanges(e)) {
      for (const raw of changeRaws(path, c)) {
        const amount = trait === 'dm' || String(c.key).includes('.communication.')
        out.push({
          id: `${trait}:${raw}:fx:${e.id}`, label: trait === 'languages' && String(c.key).includes('.communication.') ? txt(CONFIG().communicationTypes?.[raw]?.label ?? raw) : valueLabel(trait, raw, baseIds),
          ...(amount ? { text: asData(String(c.value ?? '')) } : {}),
          source: effectSource(e, itemParent), automatic: true, manual: false, effect: effectHandle(e, itemParent, true), takenDown: false,
        })
      }
    }
  }
  return out
}
function bodySource(a: any, base: Omit<SheetTraits, 'rows'>, entries: unknown[], automatic: boolean, fallback = '手动'): FrameText {
  if (automatic && base.species) return sourceOfItem(a, base.species.id, entries) ?? plugin(fallback)
  return plugin(fallback)
}

function sizeLine(base: Omit<SheetTraits, 'rows'>, a: any, entries: unknown[], off: OffRow[]): SheetTraitLine {
  const npc = a.type !== 'character'
  const speciesName = base.size.species ? tableNames('actorSizes', CONFIG().actorSizes ?? {})[base.size.species] : null
  const value = base.size.value ? tableNames('actorSizes', CONFIG().actorSizes ?? {})[base.size.value] ?? txt(base.size.value) : null
  const active = !!value
  const automatic = active && !isOff(off, base.size.off ?? undefined) && (npc || (!!base.size.species && base.size.value === base.size.species))
  const rows: SheetTraitValue[] = []
  if (value) rows.push({ id: 'size', label: frame(value), source: bodySource(a, base, entries, automatic, automatic && !base.size.species ? '模板' : '手动'), automatic, manual: !automatic, ...(base.size.off ? { off: base.size.off } : {}), takenDown: false })
  if (base.size.off && isOff(off, base.size.off)) {
    const label = speciesName ?? fromLibrary(String(off.find((x) => sameGrantTarget(x, base.size.off!))?.label ?? '体型'))
    rows.push({ id: 'size:off', label: frame(label), source: bodySource(a, base, entries, true), automatic: true, manual: false, off: base.size.off, takenDown: true })
  }
  return { key: 'size', title: bodyTitle('size'), group: 'body', edit: 'body', values: rows, empty: !active }
}

function typeLine(base: Omit<SheetTraits, 'rows'>, a: any, entries: unknown[]): SheetTraitLine {
  const npc = a.type !== 'character'
  const type = base.type
  if (!type?.value && !type?.custom) return { key: 'type', title: bodyTitle('type'), group: 'body', edit: 'body', values: [], empty: true }
  const name = type.value && type.value !== 'custom' ? txt(CONFIG().creatureTypes?.[type.value]?.label ?? type.value) : txt(type.custom || type.value)
  const label = type.subtypeLabel ? plugin('{0}（{1}）', name, type.subtypeLabel) : name
  const original = type.original
  const automatic = npc || (!!original && original.value === type.value && original.subtype === type.subtype && original.custom === type.custom && (original.swarm ?? '') === (type.swarm ?? ''))
  return {
    key: 'type', title: bodyTitle('type'), group: 'body', edit: 'body', empty: false,
    values: [{ id: 'type', label, source: bodySource(a, base, entries, automatic, automatic ? '模板' : '手动'), automatic, manual: !automatic, takenDown: false }],
  }
}

function movementLine(base: Omit<SheetTraits, 'rows'>, a: any, entries: unknown[], off: OffRow[]): SheetTraitLine {
  const npc = a.type !== 'character'
  const unit = keyText('DND5E.MOVEMENT.Unit') ?? txt(CONFIG().movementUnits?.[base.movement.units]?.label ?? base.movement.units)
  const rows: SheetTraitValue[] = []
  for (const row of base.movement.rows) {
    if (!row.value && !row.own) continue
    if (CONFIG().movementTypes?.[row.key]?.hidden) continue
    const automatic = npc || (!!row.species && !row.own)
    const name = row.key === 'walk' ? keyText('DND5E.MOVEMENT.Type.Walk') ?? txt(CONFIG().movementTypes?.walk?.label ?? row.key) : txt(CONFIG().movementTypes?.[row.key]?.label ?? row.key)
    rows.push({
      id: `movement:${row.key}`, label: name, text: plugin('{0} {1}', asData(String(row.value)), unit),
      source: npc ? plugin('模板') : automatic ? bodySource(a, base, entries, true) : row.own ? plugin('手动') : plugin('物品或效果'),
      automatic, manual: !npc && !!row.own, ...(row.off ? { off: row.off } : {}), takenDown: false,
    })
  }
  for (const item of off) {
    if (!item.part?.startsWith('system.movement.speeds.')) continue
    const key = item.part.split('.').pop()!
    if (rows.some((row) => row.id === `movement:${key}`)) continue
    rows.push({ id: `movement:${key}:off`, label: item.label ? fromLibrary(item.label) : txt(CONFIG().movementTypes?.[key]?.label ?? key), source: bodySource(a, base, entries, true), automatic: true, manual: false, off: item, takenDown: true })
  }
  return { key: 'movement', title: bodyTitle('movement'), group: 'body', edit: 'body', values: rows, empty: !rows.some((row) => !row.takenDown) }
}

function sensesLine(base: Omit<SheetTraits, 'rows'>, a: any, entries: unknown[], off: OffRow[]): SheetTraitLine {
  const npc = a.type !== 'character'
  const unit = txt(CONFIG().movementUnits?.[base.senses.units]?.label ?? base.senses.units)
  const rows: SheetTraitValue[] = []
  for (const row of base.senses.rows) {
    if (!row.value && !row.own) continue
    const automatic = npc || (!!row.species && !row.own)
    rows.push({
      id: `senses:${row.key}`, label: txt(CONFIG().senses?.[row.key]?.label ?? row.key), text: plugin('{0} {1}', asData(String(row.value)), unit),
      source: npc ? plugin('模板') : automatic ? bodySource(a, base, entries, true) : row.own ? plugin('手动') : plugin('物品或效果'),
      automatic, manual: !npc && !!row.own, ...(row.off ? { off: row.off } : {}), takenDown: false,
    })
  }
  for (const text of String(base.senses.special ?? '').split(/[；;]/).map((x) => x.trim()).filter(Boolean)) {
    rows.push({ id: `senses:special:${text}`, label: fromLibrary(text), source: plugin('手动'), automatic: false, manual: true, takenDown: false })
  }
  for (const item of off) {
    if (!item.part?.startsWith('system.senses.ranges.')) continue
    const key = item.part.split('.').pop()!
    if (rows.some((row) => row.id === `senses:${key}`)) continue
    rows.push({ id: `senses:${key}:off`, label: item.label ? fromLibrary(item.label) : txt(CONFIG().senses?.[key]?.label ?? key), source: bodySource(a, base, entries, true), automatic: true, manual: false, off: item, takenDown: true })
  }
  return { key: 'senses', title: bodyTitle('senses'), group: 'body', edit: 'body', values: rows, empty: !rows.some((row) => !row.takenDown) }
}

function alignmentLine(base: Omit<SheetTraits, 'rows'>): SheetTraitLine {
  return {
    key: 'alignment', title: bodyTitle('alignment'), group: 'body', edit: 'body', empty: !base.alignment,
    values: base.alignment ? [{ id: 'alignment', label: alignmentText(base.alignment), source: plugin('手动'), automatic: false, manual: true, takenDown: false }] : [],
  }
}

function traitLine(trait: string, a: any, entries: unknown[], levels: TraitGrowth[], off: OffRow[], baseIds?: Map<string, KernelRefFlags>): SheetTraitLine {
  const npc = a.type !== 'character'
  const path = String(T()?.actorKeyPath?.(trait) ?? `system.traits.${trait}`)
  const data = currentValue(a, path) ?? {}
  const values: SheetTraitValue[] = []
  const add = (rawKey: string, formula?: string): void => {
    if (values.some((v) => v.id === `${trait}:${rawKey}`)) return
    const hits = findLevels(levels, trait, rawKey)
    const hit = hits.find((x) => !isOff(off, targetOf(x.level, x.key.key))) ?? hits[0]
    const target = hit ? targetOf(hit.level, hit.key.key) : undefined
    const auto = !!hit
    const effect = effectValue(a, trait, rawKey)
    const label = valueLabel(trait, rawKey, baseIds)
    const baseRef = baseIds?.get(rawKey)
    if (trait === 'dm' && formula) {
      const total = dmText(a, formula)
      values.push({ id: `${trait}:${rawKey}`, label, ...total, source: hit ? sourceOfLevel(a, hit.level, entries) ?? plugin('成长') : effect?.source ?? (npc ? plugin('模板') : plugin('手动')), automatic: auto || !!effect || npc, manual: !auto && !effect && !npc, ...(target ? { off: target } : effect?.off ? { off: effect.off } : effect ? { effect: effect.effect } : {}), takenDown: false })
      return
    }
    if (trait === 'languages' && rawKey === 'communication') return
    values.push({
      id: `${trait}:${rawKey}`, label,
      ...(trait === 'dr' || trait === 'di' || trait === 'dv' ? { detail: bypassText(trait, rawKey, data) } : {}),
      ...(hit?.key.author ? { author: hit.key.author } : baseRef ? { author: baseRef } : {}),
      source: hit ? sourceOfLevel(a, hit.level, entries) ?? plugin('成长') : effect?.source ?? (npc ? plugin('模板') : plugin('手动')),
      automatic: auto || !!effect || npc, manual: !auto && !effect && !npc, ...(target ? { off: target } : effect?.off ? { off: effect.off } : effect ? { effect: effect.effect } : {}), takenDown: false,
    })
  }
  if (trait === 'tool') {
    for (const key of Object.keys(data ?? {})) add(key)
  } else if (trait === 'dm') {
    for (const [key, formula] of Object.entries(data?.amount ?? {})) add(key, String(formula ?? ''))
  } else {
    for (const key of array(data?.value)) add(key)
  }
  for (const text of customValues(data)) {
    values.push({ id: `${trait}:custom:${text}`, label: fromLibrary(text), source: plugin('手动'), automatic: false, manual: true, takenDown: false })
  }
  if (trait === 'languages') {
    for (const [key, value] of Object.entries(data?.communication ?? {})) {
      const comm = value as any
      if (!comm?.value) continue
      const fx = effectValue(a, trait, key)
      const label = txt(CONFIG().communicationTypes?.[key]?.label ?? key)
      const units = txt(CONFIG().movementUnits?.[comm.units]?.label ?? comm.units ?? '')
      values.push({
        id: `languages:communication:${key}`, label, text: plugin('{0} {1}', asData(String(comm.value)), units),
        source: fx?.source ?? plugin('手动'), automatic: !!fx, manual: !fx, ...(fx?.off ? { off: fx.off } : fx ? { effect: fx.effect } : {}),
        takenDown: false,
      })
    }
  }
  for (const item of off) {
    if (item.effect || !item.part?.startsWith(`${trait}:`)) continue
    const rawKey = item.part.split(':').at(-1) ?? item.part
    if (values.some((v) => v.id === `${trait}:${rawKey}`)) continue
    const level = levelOfOff(levels, item)
    values.push({
      id: `${trait}:${item.part}:off`, label: item.label ? fromLibrary(item.label) : valueLabel(trait, rawKey, baseIds),
      source: level ? sourceOfLevel(a, level, entries) ?? plugin('已取下') : plugin('已取下'), automatic: !!level, manual: !level, off: item, takenDown: true,
    })
  }
  values.push(...stoppedEffectValues(a, trait, off, baseIds))
  const empty = !values.some((v) => !v.takenDown && !v.effect?.disabled)
  const group = DAMAGE.has(trait) || trait === 'ci' ? 'defense' : 'proficiency'
  return { key: trait as SheetTraitLine['key'], title: traitTitle(trait), group, edit: 'trait', values, empty }
}

export function buildTraitLines(base: Omit<SheetTraits, 'rows'>, a: any, entries: unknown[], levels: TraitGrowth[], off: OffRow[], baseIds?: Map<string, KernelRefFlags>): SheetTraitLine[] {
  const body = [sizeLine(base, a, entries, off), typeLine(base, a, entries), movementLine(base, a, entries, off), sensesLine(base, a, entries, off), alignmentLine(base)]
  return [...body, ...TRAITS.map((trait) => traitLine(trait, a, entries, levels, off, baseIds))]
}
