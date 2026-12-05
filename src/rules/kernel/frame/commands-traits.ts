// 特质勾选页的读数与写入（2026-12-05 驾驶员批准：界面只传「哪一类、选了什么」，路径 / 公式校验都在后端）。
// 选项来自官方 Trait.choices；现在值来自人物字段；来源与取下目标复用 sheetLevels / off 的同一认法。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方 Trait / CONFIG / 文档没有类型声明。 */
import type { ActorGetter, Operate } from './commands-items'
import type { TraitChoiceGroup, TraitChoiceRow, TraitChoices, TraitState } from '../person-views'
import type { OffRow } from './off'
import type { LevelRow } from './sheet-levels'
import { fieldText } from './commands-fields'
import { sheetLevels } from './sheet-levels'
import { sameGrantTarget } from './off'
import { fromAuthor, named, plugin, type FrameText } from '../shown'
import { baseItemIds } from './author-classes'
import { itemText } from './sheet-texts'
import { keyText } from './system-text'
import { nameText, tableNames } from './registry-keys'

const g = globalThis as any
const T = (): any => g.dnd5e?.documents?.Trait
const CONFIG = (): any => g.CONFIG?.DND5E ?? {}
const DAMAGE = new Set(['dr', 'di', 'dv', 'dm'])

const txt = (v: unknown): FrameText => {
  const s = typeof v === 'string' ? v : String(v ?? '')
  return keyText(s) ?? nameText(s, null) ?? fromAuthor(s, null)
}
const frame = (v: unknown): FrameText => typeof v === 'object' && v && '$t' in (v as any) ? v as FrameText : txt(v)
const array = (v: unknown): string[] => Array.isArray(v) ? v.map(String) : v instanceof Set ? [...v].map(String) : v == null || v === '' ? [] : [String(v)]
const keyOf = (trait: string, key: string): string => key.includes(':') ? key : `${trait}:${key}`
const leafOf = (key: string): string => key.includes(':') ? key.split(':').at(-1)! : key
const traitTitle = (trait: string): FrameText => tableNames('traits', CONFIG().traits ?? {})[trait] ?? txt(T()?.traitLabel?.(trait) ?? trait)
const valueTitle = (trait: string, key: string): FrameText => txt(String(T()?.keyLabel?.(keyOf(trait, key), { trait }) ?? key))
function rawData(a: any, path: string): { raw: any; now: any } {
  return {
    raw: g.foundry.utils.getProperty(a._source, path) ?? {},
    now: g.foundry.utils.getProperty(a.system, path.replace(/^system\./, '')) ?? {},
  }
}
async function choiceTree(trait: string): Promise<{ tree: any; all: string[]; parents: Map<string, string[]> }> {
  const tree = await T().choices(trait, { prefixed: true })
  const all: string[] = []
  const parents = new Map<string, string[]>()
  const walk = (obj: any, parent: string | null): void => {
    for (const [key, node] of Object.entries<any>(obj ?? {})) {
      all.push(key)
      if (parent) parents.set(key, [...(parents.get(key) ?? []), parent])
      if (node?.children) walk(node.children, key)
    }
  }
  walk(tree, null)
  return { tree, all, parents }
}
function selectedKeys(a: any, trait: string, keys: string[]): Set<string> {
  const { raw } = rawData(a, String(T().actorKeyPath(trait)))
  const rawKeys = trait === 'tool' ? Object.keys(raw ?? {}) : trait === 'dm' ? Object.keys(raw?.amount ?? {}) : array(raw?.value)
  const out = new Set<string>()
  for (const rawKey of rawKeys) {
    const exact = keyOf(trait, rawKey)
    if (keys.includes(exact)) out.add(exact)
    else {
      const hit = keys.find((key) => key.split(':').at(-1) === rawKey)
      if (hit) out.add(hit)
    }
  }
  return out
}
function ancestors(parents: Map<string, string[]>, key: string): string[] {
  const out: string[] = []
  const walk = (node: string): void => { for (const parent of parents.get(node) ?? []) { out.push(parent); walk(parent) } }
  walk(key)
  return out
}
function findLevels(levels: LevelRow[], trait: string, raw: string): Array<{ level: LevelRow; key: any }> {
  const full = keyOf(trait, raw)
  const out: Array<{ level: LevelRow; key: any }> = []
  for (const level of levels) {
    if (!level.gained) continue
    for (const key of level.keys) {
      if (key.key === full || key.key === raw || (key.key.startsWith(`${trait}:`) && key.key.split(':').at(-1) === raw)) out.push({ level, key })
    }
  }
  return out
}
const targetOf = (level: LevelRow, part: string): OffRow => ({ ref: level.ref, advancement: level.advancement, level: level.level, part })
const isOff = (off: OffRow[], target: OffRow | undefined): boolean => !!target && off.some((row) => sameGrantTarget(row, target))
function sourceOf(a: any, level: LevelRow): FrameText {
  const item = a.items?.get?.(level.itemId)
  if (!item) return plugin('成长')
  return plugin('{0}-{1}', keyText(`TYPES.Item.${item.type}`) ?? txt(String(item.type ?? '')), itemText(item, []).name)
}
function rowOf(a: any, trait: string, key: string, node: any, depth: number, chosen: Set<string>, parents: Map<string, string[]>, levels: LevelRow[], off: OffRow[], baseIds: Map<string, any>): TraitChoiceRow {
  const hits = findLevels(levels, trait, leafOf(key))
  const hit = hits.find((x) => !isOff(off, targetOf(x.level, x.key))) ?? hits[0]
  const target = hit ? targetOf(hit.level, key) : undefined
  const directOff = off.find((entry) => !entry.effect && !!entry.part && (entry.part === key || (entry.part.startsWith(`${trait}:`) && entry.part.split(':').at(-1) === leafOf(key))))
  const covered = chosen.has(keyOf(trait, 'ALL')) || ancestors(parents, key).some((parent) => chosen.has(parent))
  const takenDown = !covered && !chosen.has(key) && (isOff(off, target) || !!directOff)
  const automatic = !!hit || !!directOff
  const baseRef = baseIds.get(leafOf(key))
  return {
    key, label: baseRef ? named(String(node?.label ?? key), baseRef, true) : frame(node?.label ?? key), depth, ...(parents.get(key)?.[0] ? { parent: parents.get(key)![0] } : {}), selectable: node?.selectable !== false,
    chosen: chosen.has(key), covered, takenDown, automatic,
    ...(CONFIG().damageTypes?.[leafOf(key)]?.isPhysical ? { physical: true } : {}),
    ...(hit ? { source: sourceOf(a, hit.level), ...(hit.key.author ? { author: hit.key.author } : baseRef ? { author: baseRef } : {}), ...(target ? { off: target } : {}) } : directOff ? { source: plugin('已取下'), off: directOff } : baseRef ? { author: baseRef } : {}),
  }
}
function buildState(a: any, trait: string, chosen: Set<string>): { raw: any; state: TraitState; amountsView: TraitChoices['state']['amountsView'] } {
  const { raw } = rawData(a, String(T().actorKeyPath(trait)))
  const communication: TraitState['communication'] = {}
  for (const [key, value] of Object.entries<any>(raw?.communication ?? {})) {
    const n = Number(value?.value ?? 0)
    if (n > 0) communication[key] = { value: n, units: String(value?.units ?? '') }
  }
  const amounts = Object.fromEntries(Object.entries<any>(raw?.amount ?? {}).map(([key, value]) => [key, String(value ?? '')]))
  const rollData = a.getRollData?.({ deterministic: true }) ?? {}
  const amountsView = Object.entries(amounts).map(([key, formula]) => {
    let total: number | null
    try { total = Number(g.dnd5e?.utils?.simplifyBonus?.(formula, rollData)) }
    catch { total = null }
    return { key, label: valueTitle(trait, key), formula, total }
  })
  return {
    raw,
    state: { chosen: [...chosen], custom: String(raw?.custom ?? ''), bypasses: array(raw?.bypasses), communication, amounts },
    amountsView,
  }
}
function normalize(trait: string, state: TraitState, keys: string[], parents: Map<string, string[]>): { chosen: string[]; leaves: string[] } {
  const normalized = new Set<string>()
  for (const raw of state.chosen ?? []) {
    const exact = keyOf(trait, String(raw))
    if (keys.includes(exact)) normalized.add(exact)
    else {
      const hit = keys.find((key) => key.split(':').at(-1) === leafOf(String(raw)))
      if (!hit) throw Error(`没有这个特质选项：${raw}`)
      normalized.add(hit)
    }
  }
  for (const key of [...normalized]) if (ancestors(parents, key).some((parent) => normalized.has(parent))) normalized.delete(key)
  return { chosen: [...normalized], leaves: [...new Set([...normalized].map(leafOf))] }
}
/** Foundry 的 update 是「合并」：映射（工具熟练 / 伤害修正 / 交流方式）里去掉的键只从对象里删掉没用，要写成 `-=键` 才真正删。 */
const removals = (basePath: string, before: Record<string, unknown> | undefined, keep: (key: string) => boolean): Record<string, null> =>
  Object.fromEntries(Object.keys(before ?? {}).filter((key) => !keep(key)).map((key) => [`${basePath}.-=${key}`, null]))
function validateFormula(formula: string): void {
  if (!formula.trim()) return
  if (typeof g.Roll?.validate === 'function' && !g.Roll.validate(formula)) throw Error(`伤害修正公式不正确：${formula}`)
  try { new g.Roll(formula) } catch { throw Error(`伤害修正公式不正确：${formula}`) }
}

export function createTraitCommands(operate: Operate, actor: ActorGetter) {
  return {
    /**
     * 特质勾选页：官方选项树 + 当前选中 / 覆盖 / 已取下 + 来源；off = 人物现在的取下安排。
     * 只读，不写人物；显示文字走唯一出口。
     */
    traitChoices: (actorId: string, trait: string, off: OffRow[] = []) => operate([], async (): Promise<TraitChoices> => {
      const a = actor(actorId)
      if (!CONFIG().traits?.[trait]) throw Error(`官方没有这种特质：${trait}`)
      const levels = await sheetLevels(a)
      const baseIds = await baseItemIds().catch((e: unknown) => { console.warn('[trpg-assistant] 基础物品编号没读出来，特质名先按官方原文显示', e); return new Map<string, never>() })
      const { tree, all, parents } = await choiceTree(trait)
      const chosen = selectedKeys(a, trait, all)
      const rows: TraitChoiceRow[] = []
      const make = (key: string, node: any, depth: number): TraitChoiceRow => {
        const row = rowOf(a, trait, key, node, depth, chosen, parents, levels, off, baseIds)
        rows.push(row)
        return row
      }
      const groups: TraitChoiceGroup[] = []
      let flat: TraitChoiceRow[] = []
      const pushFlat = (): void => {
        if (!flat.length) return
        const label = DAMAGE.has(trait) ? txt('DND5E.DamageTypes') : trait === 'ci' ? txt('DND5E.Conditions') : traitTitle(trait)
        groups.push({ key: '__flat__', label, flat: true, selectable: false, chosen: false, covered: false, rows: flat })
        flat = []
      }
      for (const [key, node] of Object.entries<any>(tree)) {
        if (key === keyOf(trait, 'ALL')) {
          const row = make(key, node, 0)
          groups.push({ key, label: row.label, flat: true, selectable: row.selectable, chosen: row.chosen, covered: row.covered, row, rows: [row] })
          continue
        }
        if (node?.children) {
          pushFlat()
          const row = make(key, node, 0)
          const children: TraitChoiceRow[] = []
          const walkChildren = (obj: any, depth: number): void => {
            for (const [childKey, child] of Object.entries<any>(obj ?? {})) {
              children.push(make(childKey, child, depth))
              if (child?.children) walkChildren(child.children, depth + 1)
            }
          }
          walkChildren(node.children, 1)
          groups.push({ key, label: row.label, flat: false, selectable: row.selectable, chosen: row.chosen, covered: row.covered, row, rows: children })
        } else {
          flat.push(make(key, node, 0))
        }
      }
      pushFlat()
      const { raw, state, amountsView } = buildState(a, trait, chosen)
      const bypasses = DAMAGE.has(trait)
        ? Object.entries<any>(CONFIG().itemProperties ?? {}).filter(([, p]) => p?.isPhysical).map(([key, p]) => ({ key, label: txt(p.label ?? key) }))
        : []
      const communication = Object.entries<any>(CONFIG().communicationTypes ?? {}).map(([key, value]) => {
        const saved = raw?.communication?.[key]
        return { key, label: txt(value?.label ?? key), value: Number(saved?.value ?? 0) || null, units: String(saved?.units ?? ''), unitsOptions: Object.entries<any>(CONFIG().movementUnits ?? {}).map(([valueKey, v]) => ({ value: valueKey, label: txt(v?.label ?? valueKey) })) }
      })
      const hint = trait === 'dm' ? fieldText('DND5E.DamageModification.Hint') ?? undefined : undefined
      const bypassHint = DAMAGE.has(trait)
        ? fieldText(trait === 'dm' ? 'DND5E.DamageModification.BypassHint' : 'DND5E.DAMAGE.PhysicalBypass.Hint') ?? undefined
        : undefined
      return {
        trait, path: String(T().actorKeyPath(trait)), label: traitTitle(trait),
        groups, rows,
        bypasses, communication, ...(hint ? { hint } : {}), ...(bypassHint ? { bypassHint } : {}),
        state: { ...state, amountsView, automatic: rows.filter((row) => row.automatic).map((row) => row.key) },
      }
    }),

    /** 移除一项（总览里手动加的那一项）：官方字段 / 工具映射 / 交流 / 修正按同一类处理；自动项的取下仍走 off。 */
    traitRemove: (actorId: string, trait: string, id: string) => operate([], async () => {
      const a = actor(actorId)
      if (!CONFIG().traits?.[trait]) throw Error(`官方没有这种特质：${trait}`)
      const path = String(T().actorKeyPath(trait))
      const { raw } = rawData(a, path)
      const next = JSON.parse(JSON.stringify(raw ?? {}))
      const rest = id.startsWith(`${trait}:`) ? id.slice(trait.length + 1) : id
      if (rest.startsWith('custom:')) {
        const text = rest.slice('custom:'.length)
        next.custom = String(raw?.custom ?? '').split(/[;；]/).map((x) => x.trim()).filter((x) => x && x !== text).join(';')
      } else if (rest.startsWith('communication:')) {
        const key = rest.slice('communication:'.length)
        if (next.communication) delete next.communication[key]
      } else {
        const key = leafOf(rest)
        if (trait === 'tool') delete next[key]
        else if (trait === 'dm') delete next.amount?.[key]
        else next.value = array(raw?.value).filter((x) => x !== key)
      }
      await a.update({ [path]: next })
      // 映射里的一项（工具熟练 / 伤害修正 / 交流方式）：合并不会删，另写一条 -= 删除
      const gone = rest.startsWith('communication:') ? { [`${path}.communication.-=${rest.slice('communication:'.length)}`]: null }
        : rest.startsWith('custom:') ? {} : trait === 'tool' ? { [`${path}.-=${leafOf(rest)}`]: null } : trait === 'dm' ? { [`${path}.amount.-=${leafOf(rest)}`]: null } : {}
      if (Object.keys(gone).length) await a.update(gone)
      return { trait, id }
    }),

    /** 写入：界面只给最终选中项 / 自定义 / 例外 / 交流 / 修正公式；这里核对官方选项和公式后一次更新。 */
    traitApply: (actorId: string, trait: string, state: TraitState) => operate([], async () => {
      const a = actor(actorId)
      if (!CONFIG().traits?.[trait]) throw Error(`官方没有这种特质：${trait}`)
      const { all, parents } = await choiceTree(trait)
      const { chosen, leaves } = normalize(trait, state, all, parents)
      const { raw } = rawData(a, String(T().actorKeyPath(trait)))
      const next = JSON.parse(JSON.stringify(raw ?? {}))
      if (trait === 'tool') {
        // 工具熟练在人物上是「每件工具一条」的映射：选了整类（艺匠工具、游戏组……）就展开成这一类下面每一件，不存类别键
        const isParent = (key: string): boolean => all.some((x) => (parents.get(x) ?? []).includes(key))
        const tools = [...new Set(chosen.flatMap((key) => {
          const below = all.filter((x) => !isParent(x) && ancestors(parents, x).includes(key))
          return below.length ? below.map(leafOf) : [leafOf(key)]
        }))]
        const current = JSON.parse(JSON.stringify(g.foundry.utils.getProperty(a._source, 'system.tools') ?? {}))
        const patch: Record<string, unknown> = removals('system.tools', current, (key) => tools.includes(key))
        for (const key of tools) patch[`system.tools.${key}`] = { ...(current[key] ?? {}), value: Number(current[key]?.value) || 1 }
        await a.update(patch)
        return { trait, count: tools.length }
      }
      if (trait === 'dm') {
        const amounts: Record<string, string> = {}
        for (const [key, formula] of Object.entries(state.amounts ?? {})) {
          if (!String(formula).trim()) continue
          const full = keyOf(trait, key)
          if (!all.includes(full) && !all.some((x) => x.split(':').at(-1) === leafOf(key))) throw Error(`没有这种伤害类型：${key}`)
          validateFormula(String(formula))
          amounts[leafOf(key)] = String(formula).trim()
        }
        const bypasses = (state.bypasses ?? []).filter((key) => {
          if (!CONFIG().itemProperties?.[key]?.isPhysical) throw Error(`没有这种武器属性：${key}`)
          return true
        })
        next.amount = amounts
        next.bypasses = bypasses
        const dmPath = String(T().actorKeyPath(trait))
        await a.update({ [dmPath]: next, ...removals(`${dmPath}.amount`, raw?.amount, (key) => key in amounts) })
        return { trait, count: Object.keys(amounts).length }
      }
      next.value = leaves
      if ('custom' in (raw ?? {}) || trait !== 'languages') next.custom = String(state.custom ?? '')
      if (DAMAGE.has(trait)) {
        next.bypasses = (state.bypasses ?? []).filter((key) => {
          if (!CONFIG().itemProperties?.[key]?.isPhysical) throw Error(`没有这种武器属性：${key}`)
          return true
        })
      }
      if (trait === 'languages') {
        const communication: Record<string, { value: number; units: string }> = {}
        for (const [key, value] of Object.entries(state.communication ?? {})) {
          if (!CONFIG().communicationTypes?.[key]) throw Error(`没有这种交流方式：${key}`)
          const n = Number(value?.value ?? 0)
          if (!Number.isFinite(n) || n <= 0) continue
          const units = String(value?.units || g.dnd5e?.utils?.defaultUnits?.('length') || Object.keys(CONFIG().movementUnits ?? {})[0] || '')
          if (!CONFIG().movementUnits?.[units]) throw Error(`没有这种距离单位：${units}`)
          communication[key] = { value: Math.round(n), units }
        }
        next.communication = communication
      }
      const path = String(T().actorKeyPath(trait))
      await a.update({ [path]: next, ...(trait === 'languages' ? removals(`${path}.communication`, raw?.communication, (key) => key in (next.communication ?? {})) : {}) })
      return { trait, count: leaves.length }
    }),
  }
}
