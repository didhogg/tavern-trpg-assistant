// 素材库「内置」分区（设计 §10.14 缺口 2）：Phosphor 完整图标库，只 Regular 粗细。
//   图标目录是懒加载模块（约 0.7MB），内置分区第一次打开才加载，不进主包。
//   分组 = Phosphor 自带的分类；分类中文名是界面词典（不是数据）；搜索 = 自带的英文标签 + 图标名（也接受中文分类名）。
//   内置图标都是单色（fill=currentColor），用作地图图标时默认「跟随配色」。
export const PHOSPHOR_PACK = 'phosphor'

/** 界面词典：Phosphor 的分类 → 中文。目录里新出现的分类没有译名时直接显示英文原名（不丢）。 */
export const CATEGORY_LABELS: Record<string, string> = {
  arrows: '箭头', brands: '品牌', commerce: '商业', communications: '通讯', design: '设计', editor: '编辑', finances: '财务', games: '游戏',
  'health & wellness': '健康', 'maps & travel': '地图与旅行', media: '媒体', nature: '自然', objects: '物品', office: '办公', people: '人物', system: '系统',
  'technology & development': '科技', weather: '天气',
}

export interface BuiltinIcon { name: string; categories: string[]; tags: string[] }
export interface PhosphorCatalog {
  categories: Array<{ id: string; label: string; count: number }>
  icons: BuiltinIcon[]
  /** 完整 SVG 文字（用的时候才拼）。 */
  svgOf(name: string): string | null
}

let loading: Promise<PhosphorCatalog> | null = null
/** 加载目录（只加载一次；失败不缓存，下次再试）。 */
export function loadPhosphor(): Promise<PhosphorCatalog> {
  loading ??= import('./phosphor-regular.generated').then((m) => {
    const inner = new Map<string, string>()
    const icons: BuiltinIcon[] = m.PHOSPHOR_ICONS.map(([name, cats, tags, body]) => { inner.set(name, body); return { name, categories: cats.map((i) => m.PHOSPHOR_CATEGORIES[i]!), tags } })
    const categories = m.PHOSPHOR_CATEGORIES.map((id) => ({ id, label: CATEGORY_LABELS[id] ?? id, count: icons.filter((i) => i.categories.includes(id)).length }))
    return { categories, icons, svgOf: (name) => (inner.has(name) ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor">${inner.get(name)}</svg>` : null) }
  }, (e: unknown) => { loading = null; throw e })
  return loading
}

/** 搜：名字、英文标签、分类（英文或中文）里含这个词的；空 = 全部。category 给了就只在这一类里找。 */
export function searchBuiltin(cat: Pick<PhosphorCatalog, 'icons'>, query: string, category?: string): BuiltinIcon[] {
  const q = query.normalize('NFKC').trim().toLowerCase()
  const pool = category ? cat.icons.filter((i) => i.categories.includes(category)) : cat.icons
  if (!q) return pool
  return pool.filter((i) => i.name.includes(q) || i.tags.some((t) => t.toLowerCase().includes(q)) || i.categories.some((c) => c.includes(q) || (CATEGORY_LABELS[c] ?? '').includes(q)))
}
