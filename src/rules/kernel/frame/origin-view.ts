// 职业与出身单元的身份读数（只读；不重算规则）：职业 / 子职业 / 种族 / 背景各一行，
// 关系（子职业属于哪个职业）、等级、作者叫法、施法 / 生命骰、可升级档位都由这里交回主线。
// 只使用人物身上的作者物品和官方准备数据（itemContext / sheetView），前端不再自己按名字配职业。
/* eslint-disable @typescript-eslint/no-explicit-any -- 官方 / 作者文档对象没有类型声明。 */
import type { KernelRefFlags } from '../../../core/saves/split'
import { asData, fromEntry, type FrameText } from '../shown'
import type { LevelRow } from './sheet-levels'
import { itemText } from './sheet-texts'
import { flagsKey, grantItemOf, type OffRow } from './off'

export interface OriginRow {
  key: string
  kind: 'class' | 'subclass' | 'race' | 'background'
  itemId: string
  parentId: string | null
  name: FrameText
  source: string
  level: number
  img?: string
  original?: boolean
  ref?: KernelRefFlags
  levelsMenu?: Array<{ delta: number; disabled: boolean }>
  subclassTitle?: FrameText | null
  subclassLevel?: number | null
  needsSubclass?: boolean
  spellcasting?: { ability: string; dc: number } | null
  hitDice?: { value: number; spent: number; max: number; denomination: string } | null
  multiclass?: Array<{ key: string; min: number }> | null
}

const sourceOf = (item: any): string => String(item?.flags?.plutonium?.source ?? item?.system?.source?.book ?? '')
const menuOf = (ctx: any): Array<{ delta: number; disabled: boolean }> => (ctx?.availableLevels ?? []).map((o: any) => ({ delta: Number(o.value ?? 0), disabled: !!o.disabled }))
const multiclassOf = (item: any): Array<{ key: string; min: number }> | null => {
  const req = item?.system?.multiclassing?.requirements
  return req && typeof req === 'object' ? Object.entries(req).filter(([, v]) => typeof v === 'number').map(([key, min]) => ({ key, min: Number(min) })) : null
}
/** 生命骰：spent 是「已经用掉几颗」，value 才是「还剩几颗」；max 含额外加的骰。三个数都取官方推导好的，不在这里自己减。 */
const hitDiceOf = (item: any): OriginRow['hitDice'] => {
  const hd = item?.system?.hd
  if (!hd) return null
  const spent = Number(hd.spent ?? 0)
  const max = Number(hd.max ?? item?.system?.levels ?? 0)
  return { value: Number(hd.value ?? Math.max(max - spent, 0)), spent, max, denomination: String(hd.denomination ?? '') }
}
const spellcastingOf = (item: any): OriginRow['spellcasting'] => {
  const sc = item?.system?.spellcasting
  return sc?.ability ? { ability: String(sc.ability), dc: Number(sc.save ?? sc.dc ?? 0) } : null
}

/**
 * 人物身上的身份行。classContext = 官方 itemContext（classView 的 base.itemContext）；
 * entries = 人物引用的作者条目（itemText 取名 / 编号定位用）。
 */
export function originIndex(a: any, classContext: Record<string, any> | undefined, itemCategories: Record<string, any> | undefined, entries: unknown[]): OriginRow[] {
  const ctx = classContext ?? {}
  const classes = [...a.items].filter((i: any) => i.type === 'class')
  const subclasses = [...a.items].filter((i: any) => i.type === 'subclass')
  const classOf = (sub: any): any => classes.find((c: any) => c.system?.identifier === sub.system?.classIdentifier) ?? null
  const refOf = (id: string): unknown => [...(itemCategories?.classes ?? []), ...(itemCategories?.subclasses ?? []), ...(itemCategories?.races ?? []), ...(itemCategories?.backgrounds ?? [])]
    .find((x: any) => x.id === id)?.ref
  const rows: OriginRow[] = []
  for (const item of [...classes, ...subclasses]) {
    const isSub = item.type === 'subclass'
    const parent = isSub ? classOf(item) : null
    const ic = isSub ? ctx[parent?.id] : ctx[item.id]
    const name = itemText(item, entries)
    const row: OriginRow = {
      key: `${isSub ? 'sub' : 'class'}:${item.id}`,
      kind: isSub ? 'subclass' : 'class',
      itemId: String(item.id),
      parentId: parent ? String(parent.id) : null,
      name: name.name,
      source: sourceOf(item),
      level: Number(isSub ? parent?.system?.levels ?? 0 : item.system?.levels ?? 0),
      ...(item.img ? { img: String(item.img) } : {}),
      ...(refOf(item.id) ? { ref: refOf(item.id) as any } : {}),
      ...(!isSub ? {
        original: String(a.system?.details?.originalClass ?? '') === String(item.id),
        levelsMenu: menuOf(ctx[item.id]),
        subclassTitle: ic?.subclassTitle ? textOfRaw(ic.subclassTitle) : null,
        subclassLevel: ic?.subclassLevel !== undefined && ic?.subclassLevel !== null ? Number(ic.subclassLevel) : null,
        needsSubclass: !!ic?.needsSubclass,
        spellcasting: spellcastingOf(item),
        hitDice: hitDiceOf(item),
        multiclass: multiclassOf(item),
      } : { spellcasting: spellcastingOf(item) }),
    }
    rows.push(row)
  }
  for (const item of [...a.items].filter((i: any) => i.type === 'race' || i.type === 'background')) {
    const name = itemText(item, entries)
    rows.push({
      key: String(item.type),
      kind: item.type,
      itemId: String(item.id),
      parentId: null,
      name: name.name,
      source: sourceOf(item),
      level: 0,
      ...(item.img ? { img: String(item.img) } : {}),
      ...(refOf(item.id) ? { ref: refOf(item.id) as any } : {}),
    })
  }
  return rows
}

/** itemContext.subclassTitle 已是 FrameText；作者 raw 文本再按原文标来路。 */
function textOfRaw(v: unknown): FrameText {
  if (v && typeof v === 'object' && '$t' in v) return v as FrameText
  return fromEntry(String(v ?? ''))
}


/** 成长只读投影：从后端逐级记录里只留已获得、实际有内容的那几行；ScaleValue / 未来级不进入。 */
export interface GrowthItem { id: string; label: FrameText; part: string; author?: KernelRefFlags }
export interface GrowthSpell { id: string; label: FrameText; level: number; author?: KernelRefFlags }
export interface GrowthKey { key: string; label: FrameText | null; value?: number; author?: KernelRefFlags }
export interface OriginGrowthRow {
  itemId: string; itemType: string; ref: string; level: number; advancement: string; type: string
  title: FrameText | null
  items: GrowthItem[]
  keys: GrowthKey[]
  hp: { value: number; mode: string } | null
  /** 职业导入记下的戏法 / 法术行（type = SpellGrant）：现拥有的 / 已取下的（从底本读名字和环阶）。 */
  spells?: GrowthSpell[]
  gone?: GrowthSpell[]
}
export type OriginGrowth = Record<string, OriginGrowthRow[]>

/**
 * 把 sheetLevels 的全量 1～20 记录收成人物页要显示的成长：
 * - 只留 gained；
 * - 只留实际 items / keys / hp 的行（ScaleValue、空行不进）；
 * - 物品名走 itemText（带作者编号，主线显示出口再配 ref）；
 * - 不重算任何规则，不伪造作者导入的等级。
 */
export function originGrowth(a: any, levels: LevelRow[], entries: unknown[], off: OffRow[] = [], base?: Record<string, unknown>): OriginGrowth {
  const out: OriginGrowth = {}
  const actorItems = a?.items?.values ? [...a.items.values()] as any[] : [...(a?.items ?? [])] as any[]
  const itemId = (item: any): string => String(item?.id ?? item?._id ?? '')
  const currentById = new Map<string, any>(actorItems.map((item) => [itemId(item), item]))
  const baseItems = Array.isArray(base?.items) ? base.items as Array<Record<string, any>> : []
  const baseById = new Map<string, any>(baseItems.map((item) => [String(item?._id ?? item?.id ?? ''), item]))
  const officialIds = new Set<string>()
  for (const row of levels) {
    if (!row.gained) continue
    for (const it of row.items) officialIds.add(String(it.id))
  }
  const labelsOf = (item: any): GrowthSpell => {
    const tx = itemText(item, entries)
    return { id: itemId(item), label: tx.name, level: Number(item?.system?.level ?? 0), ...(tx.author ? { author: tx.author } : {}) }
  }
  for (const row of levels) {
    if (!row.gained) continue
    if (row.level < 0) continue
    if (!row.items.length && !row.keys.length && !row.hp) continue
    const items: GrowthItem[] = row.items.flatMap((it) => {
      const item = a.items?.get?.(it.id)
      if (!item) return []
      const tx = itemText(item, entries)
      return [{ id: it.id, label: tx.name, part: it.part, ...(tx.author ? { author: tx.author } : {}) }]
    })
    const keys: GrowthKey[] = row.keys.map((k) => ({ key: k.key, label: k.label, ...(k.value !== undefined ? { value: k.value } : {}), ...(k.author ? { author: k.author } : {}) }))
    if (!items.length && !keys.length && !row.hp) continue
    ;(out[row.itemId] ??= []).push({
      itemId: row.itemId, itemType: row.itemType, ref: row.ref, level: row.level, advancement: row.advancement, type: row.type,
      title: row.title, items, keys, hp: row.hp,
    })
  }

  // 职业导入记录（flags.tavern-trpg.grants）：只收法术，按最高级 / 范围分组，已取下的从底本读名字和环阶放 gone。
  const grantsRaw = a?.flags?.['tavern-trpg']?.grants
  const grants = (Array.isArray(grantsRaw) ? grantsRaw : []) as Array<{ cls?: string; levels?: number[]; items?: string[]; sub?: string }>
  const recordedIds = new Set<string>()
  for (const row of grants) for (const id of row.items ?? []) recordedIds.add(String(id))
  const offGrantIds = new Set<string>()
  for (const row of off) { const id = grantItemOf(row); if (id) offGrantIds.add(id) }
  const dests = actorItems.filter((item) => item?.type === 'class' || item?.type === 'subclass').map((item) => ({
    item, itemId: itemId(item), itemType: String(item.type), identifier: String(item.system?.identifier ?? ''), sourceKey: `${String(item.type)}:${String(item.system?.identifier ?? '')}`,
  }))
  const destOf = (row: { cls?: string; sub?: string }): (typeof dests)[number] | undefined => {
    const cls = dests.find((d) => d.itemType === 'class' && d.identifier === row.cls)
    if (row.sub) {
      const sub = dests.find((d) => d.itemType === 'subclass' && d.identifier === row.sub && (String(d.item?.system?.classIdentifier ?? '') === String(row.cls ?? '') || !d.item?.system?.classIdentifier))
      if (sub) return sub
    }
    return cls
  }
  type Group = { row: OriginGrowthRow; spells: GrowthSpell[]; gone: GrowthSpell[]; key: string }
  const groups = new Map<string, Group>()
  const groupOf = (dest: (typeof dests)[number], level: number, kind: string, range: string, title: string, prefix: string): Group => {
    const key = `${prefix}:${dest.itemId}:${level}:${kind}:${range}`
    let g = groups.get(key)
    if (!g) {
      const row: OriginGrowthRow = {
        itemId: dest.itemId, itemType: dest.itemType, ref: flagsKey(dest.item) ?? '', level, advancement: key, type: 'SpellGrant',
        title: asData(title), items: [], keys: [], hp: null, spells: [], gone: [],
      }
      g = { row, spells: row.spells!, gone: row.gone!, key }
      groups.set(key, g)
    }
    return g
  }
  const seen = new Set<string>()
  for (const grant of grants) {
    const levelsOfGrant = [...new Set((grant.levels ?? []).map(Number).filter((n) => Number.isFinite(n)))].sort((x, y) => x - y)
    if (!levelsOfGrant.length) continue
    const dest = destOf(grant)
    if (!dest) continue
    const top = Math.max(...levelsOfGrant)
    const classItem = dest.itemType === 'class' ? dest.item : actorItems.find((i) => i?.type === 'class' && String(i.system?.identifier ?? '') === String(grant.cls ?? ''))
    const currentLevel = Number(classItem?.system?.levels ?? dest.item?.system?.levels ?? 0)
    const level = currentLevel > 0 ? Math.min(top, currentLevel) : top
    const range = levelsOfGrant.join(',')
    const suffix = levelsOfGrant.length > 1 ? `（${levelsOfGrant[0]}–${levelsOfGrant[levelsOfGrant.length - 1]} 级一起选的）` : ''
    for (const rawId of grant.items ?? []) {
      const id = String(rawId)
      if (officialIds.has(id) || seen.has(id)) continue
      const gone = offGrantIds.has(id)
      const item = gone ? baseById.get(id) : currentById.get(id)
      if (!item || String(item.type ?? '') !== 'spell') continue
      const lv = Number(item.system?.level ?? 0)
      const kind = lv === 0 ? '戏法' : '法术'
      const g = groupOf(dest, level, kind, range, `${kind}${suffix}`, 'grant')
      ;(gone ? g.gone : g.spells).push(labelsOf(item))
      seen.add(id)
    }
  }
  // 没有记录的老人物法术：不是物品附带、sourceItem 指着这个职业 → 没记等级（level -1），排最后。
  const old = new Map<string, { item: any; gone: boolean }>()
  for (const item of actorItems) {
    const id = itemId(item)
    if (String(item?.type ?? '') !== 'spell' || officialIds.has(id) || recordedIds.has(id) || seen.has(id)) continue
    if (offGrantIds.has(id) || item.system?.linkedActivity) continue
    old.set(id, { item, gone: false })
  }
  for (const id of offGrantIds) {
    if (officialIds.has(id) || recordedIds.has(id) || seen.has(id) || old.has(id)) continue
    const item = baseById.get(id)
    if (!item || String(item.type ?? '') !== 'spell' || item.system?.linkedActivity) continue
    old.set(id, { item, gone: true })
  }
  for (const [id, { item, gone }] of old) {
    const source = String(item.system?.sourceItem ?? '')
    const dest = dests.find((d) => d.sourceKey === source)
    if (!dest) continue
    const lv = Number(item.system?.level ?? 0)
    const kind = lv === 0 ? '戏法' : '法术'
    const g = groupOf(dest, -1, kind, '', kind, 'old')
    ;(gone ? g.gone : g.spells).push(labelsOf(item))
    seen.add(id)
  }
  for (const g of groups.values()) {
    if (!g.spells.length && !g.gone.length) continue
    ;(out[g.row.itemId] ??= []).push(g.row)
  }
  return out
}
