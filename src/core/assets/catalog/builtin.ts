// 内置图标（Phosphor、Game-icons 等随插件预置的包，登记在 builtin/packs.ts）并入「我的素材 › 地图图标」（设计 §R8 / §R18 B1）：
//   不再是独立范围。每个内置图标做成一张「虚拟卡」（编号 builtin:<包>:<图标名>，来源 = 内置），和我加的素材走同一套查询、数量、搜索、排序，
//   分类由登记表落位（registry/categories.ts placeIcon，18 个互斥分类，一个图标只落一组）。虚拟卡不写库、不重复存 SVG、不占本机空间。
//   用户对内置图标的改名 / 挪分类 / 改设置 / 删除只记「差别」（builtin/diffs.ts，meta 一行）：overlay 把差别套在虚拟卡上；资源包暂时读不到时差别照留。
//   删除状态只管素材库里看不看得见；已经放到战役里的图标自带 SVG 文件（AssetCenter.pick 把 SVG 写成本机文件），不受素材库里的删改影响。
import { BUILTIN_PACKS, type BuiltinAuthor, type BuiltinPackData } from '../builtin/packs'
import type { AssetCard } from '../records'
import { defaultCategoryId, placeIcon } from '../registry/categories'

/** 内置默认服务的用途（登记：加一个用途 = 这里加一行）。内置图标是通用符号，只在这些用途下出现。 */
export const BUILTIN_USES: readonly string[] = ['icon']

/** 用户对某个内置图标的改动差别。 */
export interface BuiltinDiff { name?: string; /** 改放的分类编号；null = 未分类。 */ category?: string | null; settings?: Record<string, unknown>; deleted?: boolean }
export type BuiltinOverlay = () => Promise<ReadonlyMap<string, BuiltinDiff>>

export const builtinCardId = (pack: string, name: string): string => `builtin:${pack}:${name}`

export interface BuiltinPack {
  cards: AssetCard[]
  /** 虚拟卡编号 → 完整 SVG / 英文标签 / 单图作者。 */
  svgOf: (id: string) => string | null
  tagsOf: (id: string) => readonly string[]
  authorOf: (id: string) => BuiltinAuthor | null
}

interface Loaded { id: string; data: BuiltinPackData; base: AssetCard[]; names: Map<string, string>; tags: Map<string, readonly string[]> }
let cached: Promise<Loaded[]> | null = null
async function loadBase(): Promise<Loaded[]> {
  cached ??= Promise.all(BUILTIN_PACKS.map(async (def): Promise<Loaded | null> => {
    try {
      const data = await def.load()
      const names = new Map<string, string>()
      const tags = new Map<string, readonly string[]>()
      const base = data.icons.map((i): AssetCard => {
        const id = builtinCardId(def.id, i.name)
        const group = placeIcon({ name: i.label, categories: i.categories, tags: i.tags, naming: def.naming })
        names.set(id, i.name); tags.set(id, i.tags)
        return { id, name: i.label, source: { kind: 'builtin', pack: def.id, id: i.name }, format: 'image', uses: [{ use: 'icon', category: group ? defaultCategoryId('icon', group) : null, settings: { tint: true } }], useKeys: ['icon'], createdAt: 0, updatedAt: 0 }
      })
      return { id: def.id, data, base, names, tags }
    } catch (e) { console.warn('[trpg-assets] 内置图标包没读出来（跳过这个包，用户改动记录照留）', def.id, e); return null }
  })).then((l) => l.filter((x): x is Loaded => !!x))
  return cached
}

/** 内置图标虚拟卡（已套用用户改动差别；被删的不出现）。 */
export async function builtinPack(overlay?: BuiltinOverlay): Promise<BuiltinPack> {
  const packs = await loadBase()
  const diffs = overlay ? await overlay() : new Map<string, BuiltinDiff>()
  const cards = packs.flatMap((p) => (diffs.size
    ? p.base.flatMap((c) => {
      const d = diffs.get(c.id)
      if (!d) return [c]
      if (d.deleted) return []
      return [{ ...c, ...(d.name ? { name: d.name } : {}), uses: c.uses.map((u) => ({ ...u, ...(d.category !== undefined ? { category: d.category } : {}), settings: { ...u.settings, ...(d.settings ?? {}) } })) }]
    })
    : p.base))
  const owner = new Map<string, Loaded>(packs.flatMap((p) => p.base.map((c) => [c.id, p] as const)))
  return {
    cards,
    svgOf: (id) => { const p = owner.get(id); return p ? p.data.svgOf(p.names.get(id)!) : null },
    tagsOf: (id) => owner.get(id)?.tags.get(id) ?? [],
    authorOf: (id) => { const p = owner.get(id); return p?.data.authorOf?.(p.names.get(id)!) ?? null },
  }
}

/** 内置图标原始分类（不套差别；「恢复内置图标」用来知道默认状态）。 */
export async function builtinDefaults(): Promise<AssetCard[]> { return (await loadBase()).flatMap((p) => p.base) }
