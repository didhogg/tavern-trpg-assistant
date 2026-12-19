// 默认分类登记（返修 §0.3-3，替代设计 §9.3.4 / §9.3.5 里「队伍 / NPC / 敌人」的写法）。
//   默认分类不再从人物界面取，也不再由某个用途固定一套：它们是登记表的数据——
//     · 通用（任何体系都有）：音乐音效 = 音乐 / 环境音 / 音效；地图图标 = 按地图用途的分组（下面 ICON_GROUPS）。
//     · 体系提供（rules/system-modules.ts 每个体系的 assets 登记）：dnd5e 的头像 / 棋子 = 生物（再按体系的生物类型分）/ 载具 / 物件。
//   子分类里「按资料读」的（生物类型）由登记里写的提供方名字在 services 里接上（AssetCatalog.dynamic），没有资料就没有子分类，不编。
//   分类编号：通用默认 = default:<用途>:<分类>[:<子类>]；体系默认 = sys:<体系>:<用途>:<分类>[:<子类>]，不同体系的同名分类不会串号。
//   用户改过的（改名 / 隐藏 / 排序 / 往下加子类）只记差别在 assetCategories 同编号一行，默认表以后改了不会弄丢用户的整理。
//   旧默认编号（default:头像|棋子:party|npc|enemy|other[:类型]）仍然认：能确定等价的映射到新分类（敌人下的生物类型 = 生物下的同一类型），
//   其余按「旧分类」继续显示（只在有素材在用或用户改过它时才出现），不改写用户的素材记录，也不批量扔进未分类。
import type { AssetCategory } from '../records'

export interface CategoryDef {
  id: string
  name: string
  children?: readonly CategoryDef[]
  /** 子分类由哪个提供方按资料读（生物类型等）；提供方在 services 里接，没资料就没有子分类。 */
  dynamic?: string
  /** 内置图标按名字 / 英文标签里的关键词归到这个分类（声明式，不逐个图标登记）。 */
  match?: readonly string[]
}

/** 一个规则体系的素材登记（rules/system-modules.ts 的体系登记里写；family = 体系编号如 dnd5e）。 */
export interface SystemAssets {
  family: string
  label: string
  /** 这个体系读的作者资料格式（library/sources.json 的 codeSets[].format）。 */
  formats: readonly string[]
  /** 每个用途的默认分类。 */
  categories: Readonly<Record<string, readonly CategoryDef[]>>
  /** 种族类别以外的规则 id：生物类型提供方要从这个体系的哪个规则读资料格式表（默认取体系里第一个规则）。 */
  ruleFor?: string
  /**
   * 存到我的素材时「有真实数据依据」的默认分类建议（返修 §0.3-5 第 3 级）：作者的条目类别 → 用途下的分类。
   * typeFrom = 'creatureType' 时再按条目的生物类型细到子分类（那个类型在资料里能对上才细，对不上就停在父分类，不猜）。
   */
  suggest?: ReadonlyArray<{ props: readonly string[]; uses: readonly string[]; category: string; typeFrom?: 'creatureType' }>
  /** 旧默认分类 → 新分类的确定等价关系：正则匹配旧编号，to 里 $1 $2 引用捕获组。 */
  legacy?: ReadonlyArray<{ from: string; to: string }>
}

// ───────── 通用默认分类 ─────────
/** 地图图标的分组（产品导航分类，不是 5e 官方分类）：match = 内置图标名字 / 英文标签里的关键词。「更多图标」= 内置原有分类，不在这里。 */
export const ICON_GROUPS: readonly CategoryDef[] = [
  { id: 'settlement', name: '城镇与聚落', match: ['city', 'town', 'village', 'house', 'houses', 'buildings', 'castle', 'tent', 'campfire'] },
  { id: 'building', name: '建筑与设施', match: ['building', 'bank', 'church', 'mosque', 'synagogue', 'barn', 'factory', 'warehouse', 'storefront', 'storefront', 'lighthouse', 'tower', 'temple', 'door', 'anchor'] },
  { id: 'terrain', name: '自然与地形', match: ['mountains', 'tree', 'trees', 'plant', 'leaf', 'flower', 'cactus', 'waves', 'water', 'drop', 'island', 'cloud', 'sun', 'moon', 'snowflake', 'fire', 'volcano'] },
  { id: 'route', name: '道路与通行', match: ['road', 'bridge', 'path', 'signpost', 'compass', 'map-trifold', 'boat', 'sailboat', 'horse', 'train', 'cart', 'car', 'airplane'] },
  { id: 'explore', name: '探索与冒险', match: ['flag', 'map-pin', 'target', 'binoculars', 'treasure', 'key', 'sword', 'shield', 'scroll', 'book', 'books', 'backpack', 'lantern', 'campfire', 'tent'] },
  { id: 'danger', name: '危险与事件', match: ['warning', 'skull', 'bomb', 'lightning', 'fire', 'siren', 'prohibit', 'trap', 'biohazard', 'radioactive', 'knife', 'crosshair'] },
  { id: 'people', name: '人物与生物', match: ['user', 'users', 'person', 'baby', 'paw-print', 'bird', 'cat', 'dog', 'fish', 'horse', 'bug', 'butterfly', 'ghost', 'alien', 'robot', 'skull'] },
]
const AUDIO: readonly CategoryDef[] = [
  { id: 'music', name: '音乐' }, { id: 'ambient', name: '环境音' }, { id: 'sfx', name: '音效' },
]
/** 任何体系都有的默认分类（按用途）。 */
export const GENERIC_CATEGORIES: Readonly<Record<string, readonly CategoryDef[]>> = { icon: ICON_GROUPS, audio: AUDIO }

// ───────── 编号与节点 ─────────
export interface SubCategory { value: string; label: string }
const enc = (v: string): string => encodeURIComponent(v)
/** 通用默认分类编号。 */
export const defaultCategoryId = (use: string, main: string, sub?: string): string => (sub ? `default:${use}:${main}:${enc(sub)}` : `default:${use}:${main}`)
/** 体系默认分类编号。 */
export const systemCategoryId = (family: string, use: string, main: string, sub?: string): string => (sub ? `sys:${family}:${use}:${main}:${enc(sub)}` : `sys:${family}:${use}:${main}`)

export interface CategoryNode {
  id: string; name: string; parent: string | null; order: number; hidden: boolean
  /** 来自登记表（默认分类）；用户自建的是 false。 */
  fromDefault: boolean
  /** 体系专属（编号里有体系）；通用默认和用户自建没有。 */
  ruleId?: string
  /** 旧默认分类（队伍 / NPC 等）：只在有素材在用或用户改过时才出现，界面可标「旧分类」。 */
  legacy?: boolean
  /** 内置图标匹配关键词（只有地图图标分组有）。 */
  match?: readonly string[]
}

/** 旧默认分类（返修前的 people 一套）。名字照原样，用户已经看到并用过。 */
const LEGACY_MAIN: ReadonlyArray<{ id: string; name: string; order: number }> = [
  { id: 'party', name: '队伍', order: 1 }, { id: 'npc', name: 'NPC', order: 2 }, { id: 'enemy', name: '敌人', order: 3 }, { id: 'other', name: '其他', order: 4 },
]
const LEGACY_USES = ['portrait', 'token']
const isLegacyId = (id: string): boolean => /^default:(portrait|token):(party|npc|enemy|other)(:|$)/.test(id)

/** 旧编号 → 现在的编号（能确定等价的；其余原样）。读取时用，不改写素材记录。 */
export function canonicalCategoryId(id: string | null, systems: readonly SystemAssets[]): string | null {
  if (!id) return id
  for (const s of systems) for (const l of s.legacy ?? []) {
    const m = new RegExp(l.from).exec(id)
    if (m) return l.to.replace(/\$(\d)/g, (_x, n: string) => m[Number(n)] ?? '')
  }
  return id
}

export interface CategoryContext {
  use: string
  /** 当前体系的登记（没有 = 只有通用默认 + 自建）。 */
  system?: SystemAssets | null
  /** 全部已登记体系（旧编号映射用）。 */
  allSystems?: readonly SystemAssets[]
  /** 动态子分类（提供方名 → 子分类）。 */
  dynamic?: Readonly<Record<string, readonly SubCategory[]>>
  /** assetCategories 里这个用途的行（用户改过 / 自建的）。 */
  rows: readonly AssetCategory[]
  /** 现在有素材在用的分类编号（旧编号会先映射；旧分类只在这里或 rows 里出现才显示）。 */
  used?: ReadonlySet<string>
}

interface Flat { id: string; name: string; parent: string | null; order: number; ruleId?: string; match?: readonly string[] }
function flatten(defs: readonly CategoryDef[], idOf: (main: string, sub?: string) => string, dynamic: CategoryContext['dynamic'], ruleId?: string): Flat[] {
  const out: Flat[] = []
  defs.forEach((d, i) => {
    const id = idOf(d.id)
    out.push({ id, name: d.name, parent: null, order: i + 1, ...(ruleId ? { ruleId } : {}), ...(d.match ? { match: d.match } : {}) })
    d.children?.forEach((c, j) => out.push({ id: idOf(d.id, c.id), name: c.name, parent: id, order: j + 1, ...(ruleId ? { ruleId } : {}) }))
    if (d.dynamic) (dynamic?.[d.dynamic] ?? []).forEach((s, j) => out.push({ id: idOf(d.id, s.value), name: s.label, parent: id, order: j + 1, ...(ruleId ? { ruleId } : {}) }))
  })
  return out
}

/**
 * 一个用途现在看得见的分类树：默认分类（通用 + 当前体系）+ 用户自建，用户改过的（assetCategories 同编号行）盖掉默认。
 * 交回按「主分类顺序 → 子分类顺序」排好的平铺列表；隐藏的带 hidden=true（界面默认不画，可在分类菜单里找回）。
 */
export function categoryNodes(ctx: CategoryContext): CategoryNode[] {
  const { use, system, dynamic, rows } = ctx
  const defaults: Flat[] = [
    ...flatten(GENERIC_CATEGORIES[use] ?? [], (m, s) => defaultCategoryId(use, m, s), dynamic),
    ...(system ? flatten(system.categories[use] ?? [], (m, s) => systemCategoryId(system.family, use, m, s), dynamic, system.family) : []),
  ]
  const byId = new Map<string, CategoryNode>()
  for (const d of defaults) byId.set(d.id, { id: d.id, name: d.name, parent: d.parent, order: d.order, hidden: false, fromDefault: true, ...(d.ruleId ? { ruleId: d.ruleId } : {}), ...(d.match ? { match: d.match } : {}) })
  // 旧默认分类：有素材在用、或用户改过它时才出现
  if (LEGACY_USES.includes(use)) {
    const wanted = new Set<string>([...(ctx.used ?? new Set<string>())].filter(isLegacyId))
    for (const r of rows) if (isLegacyId(r.id)) wanted.add(r.id)
    for (const id of wanted) {
      const m = /^default:[a-z]+:([a-z]+)(?::(.+))?$/.exec(id)
      const main = LEGACY_MAIN.find((x) => x.id === m?.[1])
      if (!main || byId.has(id) || canonicalCategoryId(id, ctx.allSystems ?? []) !== id) continue // 已能映射到新分类的不再单列
      const mainId = defaultCategoryId(use, main.id)
      if (!byId.has(mainId)) byId.set(mainId, { id: mainId, name: main.name, parent: null, order: 100 + main.order, hidden: false, fromDefault: true, legacy: true })
      if (m?.[2]) byId.set(id, { id, name: decodeURIComponent(m[2]), parent: mainId, order: 1, hidden: false, fromDefault: true, legacy: true })
    }
  }
  for (const r of rows) {
    if (r.use !== use) continue
    if (r.ruleId && system && r.ruleId !== system.family) continue // 别的体系的专属分类：不显示、不删
    const cur = byId.get(r.id)
    const parent = r.parent ?? cur?.parent ?? null
    if (!cur && parent && parent.startsWith('sys:') && !byId.has(parent)) continue // 挂在别的体系默认分类下的自建子类：这个体系里不出现
    byId.set(r.id, { id: r.id, name: r.name || cur?.name || '', parent, order: r.order, hidden: !!r.hidden, fromDefault: !!cur, ...(cur?.legacy ? { legacy: true } : {}), ...(r.ruleId ?? cur?.ruleId ? { ruleId: (r.ruleId ?? cur?.ruleId)! } : {}), ...(cur?.match ? { match: cur.match } : {}) })
  }
  const all = [...byId.values()]
  const mains = all.filter((n) => !n.parent || !byId.has(n.parent)).sort((a, b) => a.order - b.order)
  return mains.flatMap((m) => [m, ...all.filter((n) => n.parent === m.id).sort((a, b) => a.order - b.order)])
}

/** 「生物 › 龙」这样的路径文字；category 为空 = 未分类。 */
export function categoryPath(nodes: readonly CategoryNode[], id: string | null): string {
  if (!id) return '未分类'
  const n = nodes.find((x) => x.id === id)
  if (!n) return '未分类'
  const up = n.parent ? nodes.find((x) => x.id === n.parent) : null
  return up ? `${up.name} › ${n.name}` : n.name
}
