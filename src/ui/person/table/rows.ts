// 人物表格的行与分组：全取 dnd5e 官方角色表的显示数据（只取字段、不算数）。
// 分组照官方：各页 sections 是分组定义（组名、分组键 groups），物品自己的 itemContext.groups 说它属于哪组；
// 换“分组方式”（官方 listControls.grouping，如背包 按类型 / 不分组，特性 按来源 / 按主动被动）= 换用哪个分组键。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方显示数据没有类型声明，界面只读字段 */
import type { PersonSheet } from '../../../stores/person'
import { spellOriginOf, type SpellOriginInfo, type SpellOriginItem } from '../../../rules/kernel/frame/spell-origin'

export interface DocRow {
  id: string; name: string; ref?: unknown; subtitle: string; type: string
  /** 特性的来源（后端按「谁授予的」取好的中文；没有 = 读物品自己存的 requirements）。 */
  source?: string
  /** 没有库条目可挂的特性（种族 / 背景特性）：后端按条目里的位置取好的中文说明；没有 = 读物品自己存的。 */
  description?: string
  /** 物品原始数据（system 字段）、官方说明标签、官方每件物品的显示上下文（次数、命中、装备态、总重……）。 */
  item: any; labels: any; ctx: any
  children: DocRow[]
  /** 组内紧凑子分类标题（仅行动页「按类别（含来源）」等视图使用）。 */
  subHeader?: string
  /** 法术来源（表格标签和筛选共用）：kind = 物品附带 / 职业成长 / 手动 / 其他；label = 显示文字。 */
  origin?: SpellOriginInfo
}
export interface DocSubGroup { key: string; label: string; rows: DocRow[]; /** 没有细分类归「其他」（排最后）。 */ other?: boolean }
export interface DocGroup { key: string; label: string; type: string | null; slot: string | null; pips: Array<{ n: number; filled: boolean; label: string }>; usesSlots: boolean; rows: DocRow[]; dataset: any; /** 自定义分组（名字是玩家起的；可改名、删除、空着也留着）。 */ custom?: boolean
  /** 背包：这一组算好的栏与「混着几类」（useTable 在搜索 / 筛选前挂上）。 */
  columns?: import('./spec').ColKey[]; mixed?: boolean; columnsFromTree?: boolean
  /** 背包按类型、开着「显示细分类」：大类里嵌的一层细分类（容器不加这一层）。 */
  subgroups?: DocSubGroup[]
  /** 法术页按物品分组（§6）：来源物品与共用的次数池；uses 只在组里有 shared 的法术时给。 */
  source?: { itemId: string; name: string; type: string; uses: { value: number; max: number } | null } }
export interface ListControls { label: string; sorting: Array<{ key: string; label: string }>; grouping: Array<{ key: string; label: string }>; filters: Array<{ key: string; label: string }> }

const list = <T>(v: unknown): T[] => Array.isArray(v) ? v as T[] : v && typeof v === 'object' ? Object.values(v) as T[] : []
const parts = (s: PersonSheet): Record<string, any> => s.view?.parts ?? {}

/** 某页（inventory / features / spells / actions）的官方列表控件：筛选 / 排序 / 分组选项。 */
export function listControls(s: PersonSheet, part: string): ListControls | null {
  const lc = parts(s)[part]?.listControls
  if (!lc) return null
  const opt = (v: any) => list<any>(v).map((o) => ({ key: String(o.key), label: String(o.label ?? o.key) }))
  return { label: String(lc.label ?? ''), sorting: opt(lc.sorting), grouping: opt(lc.grouping), filters: opt(lc.filters) }
}

/** 背包的整棵物品树：容器归属按 contentIds + system.container 拼，遇到套娃 / 孤儿 / 互相指来指去也安全（每件只出现一次，不死循环）。 */
export interface InventoryTree {
  row: (id: string) => DocRow
  parentOf: Map<string, string>
  childrenOf: Map<string, string[]>
  roots: string[]
  inventoryIds: Set<string>
  sections: any[]
  ordered: string[]
}
/** 法术来源（第 5 次返修）：同一份纯函数给行标签和来源筛选；名字走人物页显示出口的名字。 */
function spellOriginOfRow(s: PersonSheet, item: Record<string, unknown>): SpellOriginInfo | undefined {
  if (String(item?.type ?? '') !== 'spell') return undefined
  const grants = (s.flags?.['tavern-trpg']?.grants ?? []) as Array<{ cls?: string; sub?: string; levels?: number[]; items?: string[] }>
  return spellOriginOf(item as SpellOriginItem, {
    items: (s.items ?? []) as SpellOriginItem[], grants,
    nameOf: (id, it) => shownName(s, id) || String(it?.name ?? ''),
  })
}

export function inventoryTree(s: PersonSheet): InventoryTree {
  const p = parts(s)['inventory'] ?? {}
  const ic: Record<string, any> = s.view?.base?.itemContext ?? {}
  const raw = new Map<string, any>((s.items ?? []).map((i: any) => [i.id, i]))
  const sections = list<any>(p.sections)
  const viewItems = new Map<string, any>()
  for (const sec of sections) for (const it of list<any>(sec.items)) viewItems.set(it.id, it)
  for (const it of list<any>(p.containers)) viewItems.set(it.id, it)
  const contentIds = new Set<string>(Object.values(ic).flatMap((c: any) => (Array.isArray(c?.contentIds) ? c.contentIds : []) as string[]))
  const sectionTypes = new Set(sections.map((sec) => String(sec.groups?.type ?? '')).filter(Boolean))
  const inventoryIds = new Set<string>()
  for (const id of viewItems.keys()) inventoryIds.add(id)
  for (const id of contentIds) if (raw.has(id) || viewItems.has(id)) inventoryIds.add(id)
  for (const [id, it] of raw) if (sectionTypes.has(String(it.type ?? ''))) inventoryIds.add(id)
  const ordered = [...new Set([...viewItems.keys(), ...contentIds, ...raw.keys()])].filter((id) => inventoryIds.has(id))
  const parentOf = new Map<string, string>()
  const childrenOf = new Map<string, string[]>()
  const isContainerId = (id: string): boolean => String(raw.get(id)?.type ?? '') === 'container'
  const attach = (childId: string, parentId: string): void => {
    if (childId === parentId || !inventoryIds.has(childId) || !inventoryIds.has(parentId)) return
    if (!isContainerId(parentId) || parentOf.has(childId)) return
    for (let cur: string | undefined = parentId; cur; cur = parentOf.get(cur)) if (cur === childId) return
    parentOf.set(childId, parentId)
    childrenOf.set(parentId, [...(childrenOf.get(parentId) ?? []), childId])
  }
  for (const id of ordered) {
    if (!isContainerId(id)) continue
    const kids = Array.isArray(ic[id]?.contentIds) ? ic[id].contentIds as unknown[] : []
    for (const rawKid of kids) attach(String(rawKid), id)
  }
  for (const id of ordered) {
    if (parentOf.has(id)) continue
    const cid = String(raw.get(id)?.system?.container ?? '')
    if (cid) attach(id, cid)
  }
  const roots = ordered.filter((id) => !parentOf.has(id))
  const row = (id: string): DocRow => {
    const it = viewItems.get(id) ?? {}
    const r = raw.get(id) ?? {}
    return {
      id, name: String(it.name ?? (shownName(s, id) || r.name) ?? ''), ref: it.ref ?? shownRef(s, id), subtitle: String(ic[id]?.subtitle ?? ''), type: String(r.type ?? ''), source: shownSource(s, id), description: shownDescription(s, id), origin: spellOriginOfRow(s, r),
      item: r, labels: it.labels ?? {}, ctx: ic[id] ?? {},
      children: (childrenOf.get(id) ?? []).map(row),
    }
  }
  return { row, parentOf, childrenOf, roots, inventoryIds, sections, ordered }
}

/** 一页的分组表。grouping = 分组键（官方 listControls.grouping 的 key；没有分组定义的页按官方 sections 自带的物品）。 */
export function docGroups(s: PersonSheet, part: string, grouping?: string): DocGroup[] {
  const p = parts(s)[part] ?? {}
  const ic: Record<string, any> = s.view?.base?.itemContext ?? {}
  const sections = list<any>(p.sections)
  const head = (sec: any, rows: DocRow[]): DocGroup => ({
    key: String(sec.slot ?? sec.id ?? sec.label), label: String(sec.label ?? ''), type: sec.groups?.type ? String(sec.groups.type) : null,
    slot: sec.usesSlots || sec.slot ? String(sec.slot ?? '') : null, pips: list<any>(sec.pips), usesSlots: !!sec.usesSlots, rows, dataset: sec.dataset ?? {},
  })
  if (part === 'inventory') {
    const tree = inventoryTree(s)
    const key = grouping ?? list<any>(p.listControls?.grouping)[0]?.key
    const grouped = key ? sections.filter((sec) => sec.groups && sec.groups[key] !== undefined) : []
    if (grouped.length) {
      return grouped.sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0))
        .map((sec) => head(sec, tree.roots.filter((id) => ic[id]?.groups?.[key] === sec.groups[key]).map(tree.row)))
        .filter((g) => g.rows.length)
    }
    return sections.map((sec) => head(sec, list<any>(sec.items).map((it) => tree.row(String(it.id))))).filter((g) => g.rows.length || g.usesSlots)
  }
  const raw = new Map<string, any>((s.items ?? []).map((i: any) => [i.id, i]))
  const viewItems = new Map<string, any>()
  for (const sec of sections) for (const it of list<any>(sec.items)) viewItems.set(it.id, it)
  for (const it of list<any>(p.containers)) viewItems.set(it.id, it)
  const row = (id: string): DocRow => {
    const it = viewItems.get(id) ?? {}
    const r = raw.get(id) ?? {}
    return {
      id, name: String(it.name ?? (shownName(s, id) || r.name) ?? ''), ref: it.ref ?? shownRef(s, id), subtitle: String(ic[id]?.subtitle ?? ''), type: String(r.type ?? ''), source: shownSource(s, id), description: shownDescription(s, id), origin: spellOriginOfRow(s, r),
      item: r, labels: it.labels ?? {}, ctx: ic[id] ?? {}, children: [],
    }
  }
  const top = [...viewItems.keys()]
  const key = grouping ?? list<any>(p.listControls?.grouping)[0]?.key
  const grouped = key ? sections.filter((sec) => sec.groups && sec.groups[key] !== undefined) : []
  if (grouped.length) {
    return grouped.sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0))
      .map((sec) => head(sec, top.filter((id) => ic[id]?.groups?.[key] === sec.groups[key]).map(row)))
      .filter((g) => g.rows.length)
  }
  // 没有分组定义（法术按环、行动按动作类型）：官方 sections 自带物品
  return sections.map((sec) => head(sec, list<any>(sec.items).map((it) => row(String(it.id))))).filter((g) => g.rows.length || g.usesSlots)
}

/** 所有行（含容器里的）摊平，带缩进层级。 */
export const flatRows = (rows: DocRow[], depth = 0): Array<DocRow & { depth: number; inside: string | null }> =>
  rows.flatMap((r) => [{ ...r, depth, inside: depth ? String(r.item?.system?.container ?? '') || null : null }, ...flatRows(r.children, depth + 1)])

/** 自定义分组（Tidy5e「选分组」；Tidy5e 存在它自己的模块名下，小窗里没装 Tidy5e、写不进它的名下，存我们自己的 flags.tavern-trpg.section）：
 *  有这个名字的行移进同名组，排在官方组后面。 */
export const SECTION_FLAG = 'flags.tavern-trpg.section'
export const sectionOf = (item: any): string => String(item?.flags?.['tavern-trpg']?.section ?? '').trim()
export function withSections(groups: DocGroup[]): DocGroup[] {
  const custom = new Map<string, DocRow[]>()
  const pick = (r: DocRow): string => sectionOf(r.item)
  const kept = groups.map((g) => ({ ...g, rows: g.rows.filter((r) => { const s = pick(r); if (!s) return true; custom.set(s, [...(custom.get(s) ?? []), r]); return false }) }))
  const extra = [...custom].map(([name, rows]): DocGroup => ({ key: `custom:${name}`, label: name, type: null, slot: null, pips: [], usesSlots: false, rows, dataset: {}, custom: true }))
  return [...kept.filter((g) => g.rows.length || g.usesSlots), ...extra]
}
/** 分组名单（玩家建的自定义分组，空的也留着）：存在人物 flags.tavern-trpg.sectionNames，名字的列表；物品用了、名单里没有的名字也算一个分组。 */
export const SECTION_NAMES_PATH = 'flags.tavern-trpg.sectionNames'
export const sectionNamesOf = (s: PersonSheet): string[] => list<string>(s.flags?.['tavern-trpg']?.sectionNames).map(String).filter(Boolean)
/** 「自定义分组」这种分组方式：把一页所有东西（不分组的那一组）按分组名拆开——名单里的组先排（空的也留），没起名的东西在最后的「未分组」。 */
export function customGroups(groups: DocGroup[], names: string[]): DocGroup[] {
  const all = groups.flatMap((g) => g.rows)
  const used = all.map((r) => sectionOf(r.item)).filter(Boolean)
  const order = [...new Set([...names, ...used])]
  const mk = (key: string, label: string, rows: DocRow[], custom: boolean): DocGroup => ({ key, label, type: null, slot: null, pips: [], usesSlots: false, rows, dataset: {}, custom })
  const out = order.map((n) => mk(`custom:${n}`, n, all.filter((r) => sectionOf(r.item) === n), true))
  const rest = all.filter((r) => !sectionOf(r.item))
  return rest.length || !out.length ? [...out, mk('custom:', '未分组', rest, false)] : out
}
/** 官方排序方式里的「手动排序」：按物品自己的 sort 排（Foundry 文档的 sort 字段，官方拖动排序也写它）。 */
export const MANUAL_SORT = 'm'
const sortOf = (r: DocRow): number => Number(r.item?.sort ?? 0)
/**
 * 手动排序：把一组里第 from 行挪到 to 的位置。新顺序里每一行领到「原来这些行占着的排序号」按从小到大的顺序（号有重复就整组重新按 100000 的步长编号），
 * 只交回排序号变了的几件。界面只负责把它们一次写进人物（一条撤销）。
 */
export function reorderEdits(rows: Array<{ id: string; sort: number }>, from: number, to: number): Array<{ id: string; sort: number }> {
  if (from === to || from < 0 || to < 0 || from >= rows.length || to >= rows.length) return []
  const slots = rows.map((r) => r.sort).sort((a, b) => a - b)
  const use = new Set(slots).size === slots.length ? slots : rows.map((_, i) => (i + 1) * 100000)
  const next = [...rows]; next.splice(to, 0, next.splice(from, 1)[0]!)
  return next.flatMap((r, i) => (r.sort === use[i] ? [] : [{ id: r.id, sort: use[i]! }]))
}
/** 置顶：置顶的行在本组里排最前（不管用哪种排序；驾驶员 12-08：置顶就是排到这个分类的第一个，不在页头另摆一排标签）。 */
export function floatPinned(groups: DocGroup[], pins: ReadonlySet<string>): DocGroup[] {
  if (!pins.size) return groups
  const float = (rows: DocRow[]): DocRow[] => rows.some((r) => pins.has(r.id)) ? [...rows.filter((r) => pins.has(r.id)), ...rows.filter((r) => !pins.has(r.id))] : rows
  return groups.map((g) => {
    if (g.subgroups) {
      const subgroups = g.subgroups.map((sub) => ({ ...sub, rows: float(sub.rows) }))
      return { ...g, subgroups, rows: subgroups.flatMap((sub) => sub.rows) }
    }
    return g.rows.some((r) => pins.has(r.id)) ? { ...g, rows: float(g.rows) } : g
  })
}
/** 搜索（名字含这几个字，容器里的也算）+ 官方筛选（passing = 小窗按官方判断交回的通过编号）+ 排序（a = 按名字；其余 = 官方顺序）。只是显示，不改数据。 */
export function refine(groups: DocGroup[], query: string, sort: string, passing: Set<string> | null = null): DocGroup[] {
  const q = query.trim().toLowerCase()
  const hit = (r: DocRow): boolean => ((!q || r.name.toLowerCase().includes(q)) && (!passing || passing.has(r.id))) || r.children.some(hit)
  const order = (rs: DocRow[]): DocRow[] => sort === 'a' ? [...rs].sort((x, y) => x.name.localeCompare(y.name, 'zh-Hans-CN')) : sort === MANUAL_SORT ? [...rs].sort((x, y) => sortOf(x) - sortOf(y)) : rs
  return groups.map((g) => ({ ...g, rows: order(g.rows.filter(hit)).map((r) => ({ ...r, children: order(r.children) })) })).filter((g) => g.rows.length || (!q && !passing && (g.usesSlots || g.custom)))
}
/** 一件物品显示用的名字（官方显示数据里过了中文出口的名字；原始数据的 name 可能是作者英文原名）。 */
export function shownName(s: PersonSheet, id: string): string {
  for (const part of Object.values(parts(s))) {
    for (const sec of list<any>(part?.sections)) for (const it of list<any>(sec.items)) if (it.id === id) return String(it.name ?? '')
    for (const it of list<any>(part?.containers)) if (it.id === id) return String(it.name ?? '')
  }
  return String(s.shown?.items?.find((i: any) => i.id === id)?.name ?? (s.items ?? []).find((i: any) => i.id === id)?.name ?? '')
}
/** 特性的来源文字（过了中文出口；没有 = 空串）。 */
export const shownSource = (s: PersonSheet, id: string): string => String(s.shown?.items?.find((i: any) => i.id === id)?.requirements ?? '')
export const shownDescription = (s: PersonSheet, id: string): string => String(s.shown?.items?.find((i: any) => i.id === id)?.description ?? '')
/** 一件物品在库里的条目引用（看资料用；没有 = 不是库里的东西）。 */
export function shownRef(s: PersonSheet, id: string): unknown {
  for (const part of Object.values(parts(s))) {
    for (const sec of list<any>(part?.sections)) for (const it of list<any>(sec.items)) if (it.id === id && it.ref) return it.ref
    for (const it of list<any>(part?.containers)) if (it.id === id && it.ref) return it.ref
  }
  return s.shown?.items?.find((i: any) => i.id === id)?.ref
}
/** 一条库条目认得出「人物身上是它」的几种写法（小写）：显示编号 set:prop:hash，和作者导入时写在物品自己身上的来源标记 flag:类别:hash。 */
export const refKeys = (r: { set: string; prop: string; hash: string }): string[] => [`${r.set}:${r.prop}:${r.hash}`, `flag:${r.prop}:${r.hash}`].map((k) => k.toLowerCase())
/**
 * 人物身上这一件对应库里哪一条（同上的写法）：官方显示数据给的编号 + 物品自己的来源标记。
 * 两样都要：库是中文时，疾病这类物品的显示编号读不出来（shownRef 是空的），但物品自己带着来源类别和 hash。
 */
export function originKeys(s: PersonSheet, id: string): string[] {
  const out: string[] = []
  const r = shownRef(s, id) as { set?: string; prop?: string; hash?: string } | undefined
  if (r?.set && r.prop && r.hash) out.push(...refKeys({ set: r.set, prop: r.prop, hash: r.hash }))
  const f = (s.items ?? []).find((i: any) => i.id === id)?.flags?.plutonium as { propDroppable?: string; hash?: string } | undefined
  if (f?.propDroppable && f.hash) out.push(`flag:${f.propDroppable}:${f.hash}`.toLowerCase())
  return out
}
/** 置顶（Tidy5e SheetPins）：存在人物 flags.tavern-trpg.pins.<页>，物品编号的列表。 */
export const PINS_PATH = 'flags.tavern-trpg.pins'
export const pinsOf = (s: PersonSheet, tab: string): string[] => list<string>(s.flags?.['tavern-trpg']?.pins?.[tab]).map(String)
