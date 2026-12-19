// 内置图标（Phosphor）并入「我的素材 › 地图图标」（设计 §R8 / §R18 B1）：
//   不再是独立范围。每个内置图标做成一张「虚拟卡」（编号 builtin:<包>:<图标名>，来源 = 内置），和我加的素材走同一套查询、数量、搜索、排序，
//   分类由登记表落位（registry/categories.ts placeIcon，18 个互斥分类，一个图标只落一组）。虚拟卡不写库、不占本机空间。
//   用户对内置图标的改名 / 挪分类 / 改设置 / 删除（B2，另报批）以后只记「差别」：这里留好接口（overlay），没有差别记录时原样显示。
import { loadPhosphor, PHOSPHOR_PACK, type PhosphorCatalog } from '../builtin/phosphor'
import type { AssetCard } from '../records'
import { defaultCategoryId, placeIcon } from '../registry/categories'

/** 内置图标默认服务的用途（登记：加一个用途 = 这里加一行）。内置图标是通用符号，只在这些用途下出现。 */
export const BUILTIN_USES: readonly string[] = ['icon']

/** 用户对某个内置图标的改动差别（B2 报批通过后由存储提供；现在没有存储，恒为空）。 */
export interface BuiltinDiff { name?: string; /** 改放的分类编号；null = 未分类。 */ category?: string | null; settings?: Record<string, unknown>; deleted?: boolean }
export type BuiltinOverlay = () => Promise<ReadonlyMap<string, BuiltinDiff>>

export const builtinCardId = (pack: string, name: string): string => `builtin:${pack}:${name}`

export interface BuiltinPack {
  cards: AssetCard[]
  /** 虚拟卡编号 → 完整 SVG / 英文标签 / 包自带分类。 */
  svgOf: (id: string) => string | null
  tagsOf: (id: string) => readonly string[]
  categoriesOf: (id: string) => readonly string[]
}

let cached: Promise<{ base: AssetCard[]; cat: PhosphorCatalog }> | null = null
async function loadBase(): Promise<{ base: AssetCard[]; cat: PhosphorCatalog }> {
  cached ??= loadPhosphor().then((cat) => ({
    cat,
    base: cat.icons.map((i): AssetCard => {
      const group = placeIcon(i)
      return {
        id: builtinCardId(PHOSPHOR_PACK, i.name), name: i.name, source: { kind: 'builtin', pack: PHOSPHOR_PACK, id: i.name }, format: 'image',
        uses: [{ use: 'icon', category: group ? defaultCategoryId('icon', group) : null, settings: { tint: true } }], useKeys: ['icon'], createdAt: 0, updatedAt: 0,
      }
    }),
  }), (e: unknown) => { cached = null; throw e })
  return cached
}

/** 内置图标虚拟卡（已套用用户改动差别；被删的不出现）。 */
export async function builtinPack(overlay?: BuiltinOverlay): Promise<BuiltinPack> {
  const { base, cat } = await loadBase()
  const diffs = overlay ? await overlay() : new Map<string, BuiltinDiff>()
  const cards = diffs.size
    ? base.flatMap((c) => {
      const d = diffs.get(c.id)
      if (!d) return [c]
      if (d.deleted) return []
      return [{ ...c, ...(d.name ? { name: d.name } : {}), uses: c.uses.map((u) => ({ ...u, ...(d.category !== undefined ? { category: d.category } : {}), settings: { ...u.settings, ...(d.settings ?? {}) } })) }]
    })
    : base
  const byName = new Map(cat.icons.map((i) => [builtinCardId(PHOSPHOR_PACK, i.name), i]))
  return { cards, svgOf: (id) => { const i = byName.get(id); return i ? cat.svgOf(i.name) : null }, tagsOf: (id) => byName.get(id)?.tags ?? [], categoriesOf: (id) => byName.get(id)?.categories ?? [] }
}
