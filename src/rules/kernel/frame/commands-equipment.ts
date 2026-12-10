// 起始装备（建卡装备步骤）：读职业 / 背景的起始装备数据，列出每组选项和每个「类别」的候选物品；
// 按玩家的选择展开成要加进人物的物品（带数量）和钱。逻辑照 Plutonium（EquipmentCompPredefined、EquipmentCurrencyManager）：
//   item / 字符串 → 这件物品；equipmentType → 玩家在候选里选；special → 一件「杂项」假物品（名字 = 文字，类型 OTH，稀有度 unknown）；
//   containsValue / value（铜币）→ 加到人物的钱；不要装备时 = 起始金币（goldAlternative 的骰式或玩家填的数）。
// 物品加载、类型拆解、「普通物品」判断、骰式、币值换算都调作者 / Plutonium 在小窗里的函数；类别名与候选取 Plutonium 的类别登记。
/* eslint-disable @typescript-eslint/no-explicit-any -- 作者条目和 Plutonium 文档没有类型声明。 */
import { systemText } from './system-text'
import type { Operate } from './commands-items'
import { importEntry } from './importer'
import { plutoniumBuild } from './plutonium-build'
import { asData, fromAuthor, fromEntry, named, plugin, type FrameText } from '../shown'

const g = globalThis as any

/** 一件物品：name 是显示名（作者编号 → 主线取本战役库里的名字）；uid / source / hash 是数据。 */
export interface EquipCandidate { uid: string; name: FrameText; source: string; hash: string }
export interface EquipEntryView {
  /** 这一条在作者数据这一项里的原始位置（选择键「组.选项.条目序号.第几个」里的条目序号用它；列表里被去掉的条目不会让序号错位）。 */
  index: number
  /** 作者数据里的原样条目。 */
  raw: unknown
  kind: 'item' | 'category' | 'special' | 'value'
  quantity: number
  uid?: string; name?: FrameText; source?: string; hash?: string; found?: boolean
  /** 作者写的改名（条目原文）。 */
  displayName?: FrameText
  /** 铜币：袋子里的钱（containsValue）或单独的 value 条目。 */
  cp?: number
  text?: FrameText
  types?: string[]
  typeNames?: FrameText[]
  candidates?: EquipCandidate[]
}
export interface EquipSection {
  refKey: string; prop: string; name: FrameText; source: string
  groups: Array<{ index: number; choices: Array<{ key: string; entries: EquipEntryView[] }> }>
  /** 作者写法里这一版不认识的条目（原样节选）；不静默丢。 */
  unsupported: FrameText[]
  /** 起始金币的骰式（作者 goldAlternative）；没有 = 这个条目不给金币选项。 */
  goldExpression: string | null
  /** 起始金币的作者币种编号（gp）；没有金币选项 = null。 */
  goldCoin: string | null
}
/** 玩家在一个条目（职业 / 背景）上的选择。choice：组序号 → 选了哪一项（只有一项的组自动取）；pick：类别槽 → 选的物品 uid；gold：要钱不要装备（金币数）。 */
export interface StartingSelection { choice?: Record<string, string>; pick?: Record<string, string>; gold?: number | null }
export interface StartingRow { prop: string; refKey: string; entry: any }

const uidOf = (item: any): string => g.DataUtil.proxy.getUid('item', item)
/** 物品显示名：带作者编号，主线按编号取本战役库里的名字。 */
const itemName = (name: string, source: string, hash: string): FrameText => named(name, { propDroppable: 'item', source, hash })
const hashOfUid = (uid: string): string => { const [name, source] = uid.split('|'); return g.UrlUtil.URL_TO_HASH_BUILDER[g.UrlUtil.PG_ITEMS]({ name, source }) }
const candidate = (item: any): EquipCandidate => { const hash = g.UrlUtil.URL_TO_HASH_BUILDER[g.UrlUtil.PG_ITEMS](item); return { uid: uidOf(item), name: itemName(item.name, item.source, hash), source: item.source, hash } }
const titleCase = (text: string): string => g.Renderer.stripTags(text).toTitleCase()

/** 作者加载器的三块来源：官方、预发布、自制包（读哪些由本战役装了什么决定，这里一块都不挑；本战役看得见哪些在主线按战役范围筛）。 */
const LOAD_SPACES = ['pCacheAndGetAllSite', 'pCacheAndGetAllPrerelease', 'pCacheAndGetAllBrew']
let cache: Promise<any[]> | null = null
function allItems(): Promise<any[]> {
  if (cache) return cache
  const pending = Promise.all(LOAD_SPACES.map(async (fn) => (await g.DataLoader[fn]('item')) ?? [])).then((rows) => rows.flat())
  cache = pending
  void pending.catch(() => { if (cache === pending) cache = null })
  return pending
}
/** 作者导入时要读的三类合集包（CompendiumCacheUtil 自己的三个清单：附加资料、替换资料、物品图片；P7-6 真机实测导入一件物品三类都读）。 */
const PACK_LISTS = ['getAdditionalDataCompendiums', 'getReplacementDataCompendiums', 'getActorItemImageCompendiums'] as const
/** 作者按名字查合集包的三个入口（CompendiumCache）；预热时用查不到的假条目调一遍，只为建查找表。 */
const LOOKUPS = ['pGetAdditionalDataDoc', 'gGetReplacementDataDocMeta', 'pGetAdditionalDataImage'] as const
const WARM_PROBE = { name: '__trpg_assistant_warm__', source: 'PHB' }
/** 作者给人物导入时会对照附加资料的条目种类（CompendiumCacheUtil.getAdditionalDataCompendiums 认的种类里，人物用得到的）。 */
const CHARACTER_KINDS = ['class', 'subclass', 'classFeature', 'subclassFeature', 'race', 'raceFeature', 'background', 'backgroundFeature', 'feat', 'optionalfeature', 'item', 'spell']
/**
 * 预读（问答一开始在后台跑，只读资料、不改人物）：作者的物品资料（起始装备「任选一件」的候选）+ 作者导入时要对照的附加资料合集包
 * （哪些包由作者设置决定，读法也用作者自己的缓存读取）。一包一包读、中间让出，玩家读题时页面不卡。
 */
export const warmItems = async (): Promise<number> => {
  const items = await allItems()
  const cache = plutoniumBuild?.CompendiumCacheUtil
  const packs = new Map<string, any>()
  for (const kind of CHARACTER_KINDS) for (const list of PACK_LISTS) for (const pack of cache?.[list]?.({ entityType: kind }) ?? []) packs.set(pack.collection, pack)
  for (const pack of packs.values()) {
    await new Promise((resolve) => setTimeout(resolve, 0))
    await cache.pGetCompendiumData(pack, { isContent: true })
  }
  // 作者在合集包之上还有一层按名字的查找表（CompendiumCacheBackendData 等，第一次查时把每个文档 toObject 建表，不过期）：
  // 用一个查不到的假条目走作者自己的三个查询入口，让它把表建好（只读；真机实测第一次导入物品省下约 1 秒）
  const lookups = plutoniumBuild?.CompendiumCache
  for (const kind of CHARACTER_KINDS) for (const fn of LOOKUPS) {
    await new Promise((resolve) => setTimeout(resolve, 0))
    await lookups?.[fn]?.(kind, WARM_PROBE)
  }
  return items.length
}

const expanderOf = (type: string) => {
  const expanders = plutoniumBuild?.EQUIPMENT_TYPE_EXPANDERS
  return expanders && Object.hasOwn(expanders, type) ? expanders[type] : null
}

/** 类别名：语言包里生成好的（system）；没有就用 Plutonium 类别登记的原名（作者代码里的字，找不到位置 = 显示原文、记作没翻到）。 */
function typeName(type: string): FrameText {
  const key = `TRPGAssistant.EquipmentType.${type}`
  const translated = g.game.i18n.localize(key)
  return translated === key ? fromAuthor(String(expanderOf(type)?.name ?? type), null) : systemText(translated)
}

/** 筛选由作者类别完成；屏蔽走战役资料范围，由主线处理。 */
export async function candidatesFor(type: string): Promise<EquipCandidate[]> {
  const rule = expanderOf(type)
  if (!rule) return []
  const eligible = (await allItems()).filter((item) => plutoniumBuild!.UtilEntityItem.isStartingEquipmentItem(item))
  return rule._getAvailableItems({ itemDatas: eligible }).sort((a: any, b: any) => String(a.name).localeCompare(String(b.name))).map(candidate)
}

/** 条目里的起始装备分组：职业 = startingEquipment.defaultData；背景 = startingEquipment 本身（分组数组）。 */
const groupsOf = (entry: any): any[] => { const se = entry?.startingEquipment; return Array.isArray(se) ? se : Array.isArray(se?.defaultData) ? se.defaultData : [] }

/** 作者 goldAlternative → 可掷的骰式（照 Plutonium _getRollableExpressionGold）；写成纯数字的原样交回。 */
export function goldExpressionOf(entry: any): string | null {
  const alt = entry?.startingEquipment?.goldAlternative
  if (!alt) return null
  const m = /{@dice ([^|]+)/.exec(alt)
  if (m) return m[1].replace(/×/g, '*')
  return !Number.isNaN(Number(`${alt}`.trim())) ? `${alt}`.trim() : null
}

/** 一条起始装备写法 → 界面用的视图；认得但没有候选 → null（照 Plutonium 去掉）；不认得 → { unsupported }（不静默丢）。 */
export async function viewOf(equi: any): Promise<Omit<EquipEntryView, 'index'> | { unsupported: string } | null> {
  const loaded = async (uid: string) => { const [name, source] = uid.split('|'); const i = await g.DataLoader.pCacheAndGetHash(g.UrlUtil.PG_ITEMS, hashOfUid(uid)); return { uid, name: itemName(i?.name ?? name, i?.source ?? source, hashOfUid(uid)), source: i?.source ?? source, hash: hashOfUid(uid), found: !!i } }
  if (typeof equi === 'string') return { raw: equi, kind: 'item', quantity: 1, ...(await loaded(equi)) }
  if (equi.item) return { raw: equi, kind: 'item', quantity: equi.quantity || 1, ...(await loaded(equi.item)), ...(equi.displayName ? { displayName: fromEntry(titleCase(equi.displayName)) } : {}), ...(equi.containsValue ? { cp: equi.containsValue } : {}) }
  const types: string[] = equi.equipmentTypes ?? (equi.equipmentType ? [equi.equipmentType] : [])
  if (types.length) {
    if (!types.every(expanderOf)) return { unsupported: types.filter((type) => !expanderOf(type)).join('、') }
    const seen = new Set<string>()
    const candidates = (await Promise.all(types.map(candidatesFor))).flat().filter((c) => !seen.has(c.uid) && !!seen.add(c.uid))
    return candidates.length ? { raw: equi, kind: 'category', quantity: equi.quantity || 1, types, typeNames: types.map(typeName), candidates } : null
  }
  if (equi.special) return { raw: equi, kind: 'special', quantity: equi.quantity || 1, text: fromEntry(titleCase(equi.special)), ...(equi.containsValue ? { cp: equi.containsValue } : {}) }
  if (equi.value) return { raw: equi, kind: 'value', quantity: 1, cp: equi.value }
  return { unsupported: JSON.stringify(equi).slice(0, 120) }
}

/** 一个条目的起始装备选项；原组序号保留（展开时按同一序号取，不会错位）。 */
export async function sectionOf(row: StartingRow): Promise<EquipSection> {
  const groups: EquipSection['groups'] = []
  const unsupported: FrameText[] = []
  const data = groupsOf(row.entry)
  for (let index = 0; index < data.length; index++) {
    const choices = []
    for (const [key, list] of Object.entries<any[]>(data[index])) {
      const views = await Promise.all(list.map(viewOf))
      for (const v of views) if (v && 'unsupported' in v) unsupported.push(plugin('{0}：{1}', fromEntry(String(row.entry.name)), asData(v.unsupported)))
      const entries = views.flatMap((e, index) => (e && !('unsupported' in e) ? [{ ...e, index }] : []))
      if (entries.length) choices.push({ key, entries })
    }
    if (choices.length) groups.push({ index, choices })
  }
  // 起始金币以金币计（照 Plutonium：玩家填的数 × 100 铜，见 expand），交作者币种编号；名字由主线按作者币种表取
  const goldExpression = goldExpressionOf(row.entry)
  return { refKey: row.refKey, prop: row.prop, name: fromEntry(String(row.entry.name)), source: row.entry.source, groups, unsupported, goldExpression, goldCoin: goldExpression ? 'gp' : null }
}

export interface Granted { uid?: string; special?: string; page?: number; source?: string; quantity: number; displayName?: string }

/** 按选择展开：要钱 → 只给钱；否则逐组取选中的一项，类别槽取玩家选的物品，同一件合并数量，铜币合计。没选的组不给（留空）。 */
export function expand(row: StartingRow, sel: StartingSelection | undefined, excluded: ReadonlySet<string> = new Set()): { granted: Granted[]; cp: number } {
  const out: Granted[] = []
  let cp = 0
  if (sel?.gold != null) return { granted: out, cp: Math.round(sel.gold * 100) }
  const add = (uid: string | undefined, special: string | undefined, quantity: number, displayName?: string) => {
    if (uid && excluded.has(uid)) return // 本战役资料范围里没有这件物品（书 / 包 / 单条被停用）
    const same = out.find((o) => o.uid === uid && o.special === special && o.displayName === displayName)
    if (same) same.quantity += quantity; else out.push({ ...(uid ? { uid } : {}), ...(special ? { special, source: row.entry.source, page: row.entry.page } : {}), quantity, ...(displayName ? { displayName } : {}) })
  }
  groupsOf(row.entry).forEach((group, gi) => {
    const keys = Object.keys(group)
    const key = sel?.choice?.[String(gi)] ?? (keys.length === 1 ? keys[0] : undefined)
    if (key === undefined || !Array.isArray(group[key])) return
    group[key].forEach((equi: any, ei: number) => {
      if (typeof equi === 'string') return add(equi, undefined, 1)
      if (equi.item) { if (equi.containsValue && !excluded.has(equi.item)) cp += equi.containsValue; return add(equi.item, undefined, equi.quantity || 1, equi.displayName ? titleCase(equi.displayName) : undefined) }
      if (equi.equipmentType || equi.equipmentTypes) {
        for (let i = 0; i < (equi.quantity || 1); i++) { const uid = sel?.pick?.[`${gi}.${key}.${ei}.${i}`]; if (uid) add(uid, undefined, 1) }
        return
      }
      if (equi.special) { if (equi.containsValue) cp += equi.containsValue; return add(undefined, titleCase(equi.special), equi.quantity || 1) }
      if (equi.value) cp += equi.value
    })
  })
  return { granted: out, cp }
}

/** 铜币 → 各币种（官方币种表 + 作者的换算函数，照 Plutonium EquipmentCurrencyManager）。 */
export function coinsOf(cp: number): Record<string, number> {
  const currencies = g.CONFIG.DND5E.currencies
  const per = currencies.cp?.conversion ?? 100
  const table = Object.entries<any>(currencies).filter(([, m]) => m.conversion != null && m.conversion > 0)
    .map(([coin, m]) => ({ coin, mult: m.conversion / per })).sort((a, b) => b.mult - a.mult)
  const coins = g.CurrencyUtil.doSimplifyCoins({ cp }, { currencyConversionTable: table })
  return Object.fromEntries(Object.keys(currencies).map((k) => [k, coins[k] || 0]))
}

/** 选择 → 要加进人物的物品数据（带数量、改名）、杂项假物品和钱；找不到的物品跳过并记在 skipped。 */
export async function resolveStarting(rows: StartingRow[], selection: Record<string, StartingSelection>, excluded: Record<string, string[]> = {}): Promise<{ equipment: any[]; specials: any[]; currency: Record<string, number> | null; skipped: string[] }> {
  const equipment: any[] = []
  const specials: any[] = []
  const skipped: string[] = []
  let cp = 0
  for (const row of rows) {
    const { granted, cp: rowCp } = expand(row, selection[row.refKey], new Set(excluded[row.refKey] ?? []))
    cp += rowCp
    for (const it of granted) {
      let entry: any
      if (it.special) entry = { name: it.special, source: it.source, page: it.page, type: g.Parser.ITM_TYP__OTHER, rarity: 'unknown' }
      else { entry = await g.DataLoader.pCacheAndGetHash(g.UrlUtil.PG_ITEMS, hashOfUid(it.uid!)); if (!entry) { skipped.push(it.uid!); continue } }
      const data = await importEntry('item', entry)
      data.system = { ...data.system, quantity: it.quantity }
      if (it.displayName) data.name = it.displayName
      // 「特殊」物品（香、法衣…）库里没有这一条：去掉作者编号，当作人物自己的物品，存档里记成「加的物品」
      if (it.special) { delete data.flags?.plutonium; specials.push(data) } else equipment.push({ data })
    }
  }
  return { equipment, specials, currency: cp > 0 ? coinsOf(cp) : null, skipped }
}

export interface PreviewGranted { uid?: string; name: FrameText; source?: string; hash?: string; special?: boolean; quantity: number; displayName?: FrameText }
export interface StartingPreview { sections: Array<{ refKey: string; granted: PreviewGranted[]; cp: number }>; currency: Record<string, number> | null }

/** 按现在的选择预演一遍：每个条目会给哪些物品（带数量、改名）和多少钱，合计的钱换成币种；建人物时用的是同一套展开。 */
export async function previewOf(rows: StartingRow[], selection: Record<string, StartingSelection>, excluded: Record<string, string[]> = {}): Promise<StartingPreview> {
  const sections: StartingPreview['sections'] = []
  let total = 0
  for (const row of rows) {
    const { granted, cp } = expand(row, selection[row.refKey], new Set(excluded[row.refKey] ?? []))
    total += cp
    const out: PreviewGranted[] = []
    for (const it of granted) {
      if (it.special) { out.push({ name: fromEntry(it.special), special: true, quantity: it.quantity }); continue }
      const entry = await g.DataLoader.pCacheAndGetHash(g.UrlUtil.PG_ITEMS, hashOfUid(it.uid!))
      const hash = entry ? g.UrlUtil.URL_TO_HASH_BUILDER[g.UrlUtil.PG_ITEMS](entry) : undefined
      out.push(entry ? { uid: it.uid, name: itemName(entry.name, entry.source, hash), source: entry.source, hash, quantity: it.quantity, ...(it.displayName ? { displayName: fromEntry(it.displayName) } : {}) } : { uid: it.uid, name: asData(it.uid!), quantity: it.quantity })
    }
    sections.push({ refKey: row.refKey, granted: out, cp })
  }
  return { sections, currency: total > 0 ? coinsOf(total) : null }
}

export function createEquipmentCommands(operate: Operate) {
  return {
    /** 职业 / 背景的起始装备选项（每组选项、类别候选、金币骰式）；只读，不改世界。 */
    startingEquipment: (rows: StartingRow[]) => operate([], async () => ({ sections: await Promise.all(rows.map(sectionOf)), coins: [...(g.Parser?.COIN_ABVS ?? [])] })),
    /** 按玩家现在的选择预演（物品名、数量、钱）；只读。 */
    startingPreview: (rows: StartingRow[], selection: Record<string, StartingSelection>, excluded?: Record<string, string[]>) => operate([], async () => previewOf(rows, selection, excluded)),
  }
}
