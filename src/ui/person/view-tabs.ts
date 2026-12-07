// P6-R 法术位 / 效果 / 背景页从官方显示数据里取要显示的东西（行动 / 背包 / 法术 / 特性的表格见 table/rows.ts）：只取字段、不算数（view.ts 的延续）。
// 分组、组名、每行的说明文字都是 dnd5e 官方角色表准备好的（过唯一中文出口）；写入只写字段，见各页。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方显示数据没有类型声明，界面只读字段 */
import type { PersonSheet } from '../../stores/person'
import type { Glossary } from '../../rules/kernel/people'
import { shownName } from './table/rows'

const parts = (s: PersonSheet): Record<string, any> => s.view?.parts ?? {}
const list = <T>(v: unknown): T[] => Array.isArray(v) ? v as T[] : v && typeof v === 'object' ? Object.values(v) as T[] : []

// ---- 效果 ----
export interface EffectRow { id: string; parentId: string | null; name: string; source: string; duration: string; disabled: boolean; toggleable: boolean }
/** 效果沿用官方分组，持续备注只显示保存时填的值。 */
export function effectGroups(s: PersonSheet): Array<{ key: string; label: string; info: string; rows: EffectRow[] }> {
  const durationNotes = new Map(list<any>(s.shown?.effects).map(e => [`${e.itemId ?? ''}:${e.id}`, e.durationNote]))
  return Object.entries(parts(s).effects?.effects ?? {}).filter(([, c]: [string, any]) => !c.hidden).map(([key, c]: [string, any]) => ({
    key, label: String(c.label ?? ''), info: String(c.info ?? ''),
    rows: list<any>(c.effects).map((e) => ({
      id: String(e.id), parentId: e.parentId ?? null, name: String(e.name ?? ''), source: String(e.source?.name ?? e.source ?? ''),
      duration: String(durationNotes.get(`${e.parentId ?? ''}:${e.id}`) ?? ''), disabled: !!e.disabled, toggleable: e.toggleable !== false,
    })),
  }))
}
export function conditions(s: PersonSheet): Array<{ id: string; name: string; on: boolean; level: number | null; ref: string }> {
  return list<any>(parts(s).effects?.conditions).map((c) => ({ id: String(c.id), name: String(c.name ?? ''), on: c.level !== undefined ? Number(c.level) > 0 : !c.disabled, level: c.level !== undefined ? Number(c.level) : null, ref: String(c.reference ?? '') }))
}

/** 状态区的一格：官方角色表的「状况」在前（名字用角色表给的，和页头同一个叫法），官方其余状态（燃烧、失血、飞行……）在后。 */
export interface StatusRow { id: string; name: string; on: boolean; level: number | null; group: 'condition' | 'other'; /** 这个状态是某件物品（例：从库加的「目盲」）带来的：关它要去效果表里停用 / 删那条。 */ viaItem: { id: string; name: string } | null }
export function statusRows(s: PersonSheet, g: Glossary | null): StatusRow[] {
  const active = new Set<string>((s.statuses ?? []) as string[])
  const via = new Map<string, { id: string; name: string }>()
  const raw = new Map<string, any>(list<any>(s.effects).map((e) => [String(e.id), e]))
  // 某件物品（例：从库加的「目盲」特性）带着的、正在生效的效果里的状态：官方效果表不列这种状态效果，所以直接读人物的效果记录（from = 它挂在哪件物品上）
  for (const e of raw.values()) if (e.from?.itemId && !e.disabled) for (const st of list<string>(e.statuses)) via.set(st, { id: String(e.from.itemId), name: shownName(s, String(e.from.itemId)) || String(e.from.name ?? '') })
  const conds = conditions(s)
  const out: StatusRow[] = conds.map((c) => ({ id: c.id, name: c.name, on: c.on || active.has(c.id), level: c.level, group: 'condition', viaItem: via.get(c.id) ?? null }))
  const have = new Set(out.map((r) => r.id))
  // 其余：术语表里官方状态面板（token HUD）列出的；专注有自己的机制（法术页），不在这里
  for (const st of g?.statuses ?? []) {
    if (have.has(st.id) || st.hud === false || st.special === 'CONCENTRATING') continue
    out.push({ id: st.id, name: String(st.name), on: active.has(st.id), level: null, group: 'other', viaItem: via.get(st.id) ?? null })
  }
  return out
}

// ---- 背景 ----
/** 人物特征（官方传记页给的那几项：阵营、瞳色、身高……）。 */
export const characteristics = (s: PersonSheet): Array<{ path: string; label: string; value: string }> =>
  list<any>(parts(s).biography?.characteristics).map((c) => ({ path: String(c.name), label: String(c.label ?? ''), value: String(c.value ?? '') }))

// ---- 构建（职业 · 子职业 · 种族 · 背景；照 dnd5e 官方 actor-classes 与 Tidy5e CharacterTraits）----
/** 一个职业：等级、官方给的“可改到几级”（差几级）、子职业或“该选子职业了”（官方 needsSubclass）。 */
export interface ClassBuild {
  id: string; name: string; source: string; levels: number; ref?: unknown; img?: string
  levelsMenu: Array<{ delta: number; disabled: boolean }>
  subclass: { id: string; name: string; source: string; img?: string; ref?: unknown; spellcasting?: { ability: string; dc: number } | null } | null
  needsSubclass: boolean
  subclassLevel: number | null
  subclassTitle: string
  spellcasting: { ability: string; dc: number } | null
  hitDice: { value: number; spent: number; max: number; denomination: string } | null
  original: boolean
  multiclass: Array<{ key: string; min: number }> | null
}
/** 官方等级菜单的差值换成目标级，职业和等级抽屉共用。 */
export function classLevelOptions(c: ClassBuild) {
  const options = c.levelsMenu.length ? c.levelsMenu : [{ delta: 0, disabled: false }]
  return options.map(({ delta, disabled }) => {
    const value = c.levels + delta
    const suffix = delta ? `（${delta > 0 ? '+' : ''}${delta}）` : '（现在）'
    return { value: String(value), label: `${value} 级${suffix}${disabled ? ' · 超过总等级上限' : ''}`, disabled }
  }).sort((a, b) => Number(a.value) - Number(b.value))
}
/** 对不上任何职业的子职业（Tidy5e orphanedSubclasses）：单独显示，不硬塞给第一个职业。 */
export interface OrphanSubclass { id: string; name: string; source: string; img?: string; ref?: unknown; classIdentifier: string }
/** 后端 identity 读数（sheet.origins，已经过显示出口）：前端只按 id 组行，不再自己按 classIdentifier 配职业。 */
export interface OriginRow {
  key: string; kind: 'class' | 'subclass' | 'race' | 'background'; itemId: string; parentId: string | null
  name: string; source: string; level: number; img?: string; original?: boolean; ref?: unknown
  levelsMenu?: Array<{ delta: number; disabled: boolean }>
  subclassTitle?: string | null; subclassLevel?: number | null; needsSubclass?: boolean
  spellcasting?: { ability: string; dc: number } | null
  hitDice?: { value: number; spent: number; max: number; denomination: string } | null
  multiclass?: Array<{ key: string; min: number }> | null
}
const originRows = (s: PersonSheet): OriginRow[] => Array.isArray((s as any).origins) ? (s as any).origins as OriginRow[] : []
/** 人物身上一件物品已过显示出口的名字 / 库条目（人物页统一取好的）。 */
export const shownItemName = (s: PersonSheet, id: string): string | undefined => (s as any).shown?.items?.find?.((x: any) => x.id === id)?.name
export const shownItemRef = (s: PersonSheet, id: string): unknown => (s as any).shown?.items?.find?.((x: any) => x.id === id)?.ref
/** 职业排序：主职（原始职业）永远第一，其余按等级从高到低（驾驶员 12-05：设为主职业后要换到第一位）。 */
const byPrimary = (a: { original: boolean; levels: number }, b: { original: boolean; levels: number }): number => Number(b.original) - Number(a.original) || b.levels - a.levels
export function classBuilds(s: PersonSheet): ClassBuild[] {
  const rows = originRows(s)
  if (rows.length) {
    const categoryRef = (id: string): unknown => [...list<any>(s.view?.base?.itemCategories?.classes), ...list<any>(s.view?.base?.itemCategories?.subclasses)]
      .find((x: any) => x.id === id)?.ref
    return rows.filter((r) => r.kind === 'class').map((r) => {
      const sub = rows.find((x) => x.kind === 'subclass' && x.parentId === r.itemId)
      return {
        id: r.itemId, name: r.name, source: r.source, levels: r.level, ref: categoryRef(r.itemId) ?? r.ref, img: r.img,
        levelsMenu: r.levelsMenu ?? [],
        subclass: sub ? { id: sub.itemId, name: sub.name, source: sub.source, img: sub.img, ref: categoryRef(sub.itemId) ?? sub.ref, spellcasting: sub.spellcasting ?? null } : null,
        needsSubclass: !!r.needsSubclass,
        subclassLevel: r.subclassLevel ?? null,
        subclassTitle: r.subclassTitle ?? '子职业',
        spellcasting: r.spellcasting ?? null,
        hitDice: r.hitDice ?? null,
        original: !!r.original,
        multiclass: r.multiclass ?? null,
      }
    }).sort(byPrimary)
  }
  const ic: Record<string, any> = s.view?.base?.itemContext ?? {}
  const subsShown = list<any>(s.view?.base?.itemCategories?.subclasses)
  const raw = (id: string): any => (s.items ?? []).find((i: any) => i.id === id)
  const original = String(s.system?.details?.originalClass ?? '')
  return list<any>(s.view?.base?.itemCategories?.classes).map((c) => {
    const it = raw(c.id)
    const sub = (s.items ?? []).find((x: any) => x.type === 'subclass' && x.system?.classIdentifier === it?.system?.identifier)
    const subShown = sub ? subsShown.find((x) => x.id === sub.id) : null
    const sc = it?.system?.spellcasting
    const hd = it?.system?.hd
    const req = it?.system?.multiclassing?.requirements
    return {
      id: String(c.id), name: String(c.name ?? ''), source: String(it?.flags?.plutonium?.source ?? it?.system?.source?.book ?? ''), levels: Number(it?.system?.levels ?? 0), ref: c.ref,
      img: c.img ?? it?.img ?? undefined,
      levelsMenu: list<any>(ic[c.id]?.availableLevels).map((o) => ({ delta: Number(o.value ?? 0), disabled: !!o.disabled })),
      // 子职业名和别的条目同一个出口（人物页统一取好的名字）；官方子职业分组没给就不用它
      subclass: sub ? {
        id: String(sub.id), name: String(subShown?.name ?? shownItemName(s, String(sub.id)) ?? sub.name ?? ''),
        source: String(sub.flags?.plutonium?.source ?? sub.system?.source?.book ?? ''), img: sub.img ?? undefined,
        ref: subShown?.ref ?? shownItemRef(s, String(sub.id)),
        spellcasting: sub.system?.spellcasting?.ability ? { ability: String(sub.system.spellcasting.ability), dc: Number(sub.system.spellcasting.save ?? sub.system.spellcasting.dc ?? 0) } : null,
      } : null,
      needsSubclass: !!ic[c.id]?.needsSubclass || !!parts(s).features?.classes?.find?.((x: any) => x.id === c.id)?.needsSubclass,
      subclassLevel: ic[c.id]?.subclassLevel !== undefined && ic[c.id]?.subclassLevel !== null ? Number(ic[c.id].subclassLevel) : null,
      subclassTitle: String(ic[c.id]?.subclassTitle ?? '子职业'),
      spellcasting: sc?.ability ? { ability: String(sc.ability), dc: Number(sc.save ?? sc.dc ?? 0) } : null,
      hitDice: hd ? { value: Number(hd.value ?? 0), spent: Number(hd.spent ?? 0), max: Number(hd.max ?? it?.system?.levels ?? 0), denomination: String(hd.denomination ?? '') } : null,
      original: !!original && original === String(it?.id ?? ''),
      multiclass: req && typeof req === 'object' ? Object.entries(req).filter(([, v]) => typeof v === 'number').map(([key, min]) => ({ key, min: Number(min) })) : null,
    }
  }).sort(byPrimary)
}

/** 人物身上的子职业里，classIdentifier 对不上任何职业的那些（Tidy5e 同样单独列）。 */
export function orphanedSubclasses(s: PersonSheet): OrphanSubclass[] {
  const rows = originRows(s)
  if (rows.length) {
    const ids = new Set(rows.filter((r) => r.kind === 'class').map((r) => r.itemId))
    return rows.filter((r) => r.kind === 'subclass' && (!r.parentId || !ids.has(r.parentId))).map((r) => ({
      id: r.itemId, name: r.name, source: r.source, img: r.img, ref: r.ref, classIdentifier: r.parentId ?? '',
    }))
  }
  const classes = new Set(list<any>(s.view?.base?.itemCategories?.classes).map((c: any) => {
    const it = (s.items ?? []).find((i: any) => i.id === c.id)
    return String(it?.system?.identifier ?? '')
  }))
  return list<any>(s.items).filter((i: any) => i.type === 'subclass' && !classes.has(String(i.system?.classIdentifier ?? ''))).map((i: any) => ({
    id: String(i.id), name: String(shownItemName(s, String(i.id)) ?? i.name ?? ''), source: String(i.flags?.plutonium?.source ?? i.system?.source?.book ?? ''),
    img: i.img ?? undefined, ref: shownItemRef(s, String(i.id)), classIdentifier: String(i.system?.classIdentifier ?? ''),
  }))
}
/** 种族 / 背景这件条目在人物身上的编号（换、删要用）。 */
export const originId = (s: PersonSheet, type: 'race' | 'background'): string | null => (s.items ?? []).find((i: any) => i.type === type)?.id ?? null
