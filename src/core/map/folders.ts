// 作者的分类 → 一棵目录（P8-rendering 规划 §3「左栏的文件夹」）。左栏、右栏、颜色、图标、勾选、附近都只问这里，不各算各的。
//   两种来路（哪一种由 content/views.ts 看数据定，写在 meta.folders）：
//     分类列：第一层 = 分类列的值；这一类里还分得出小类的，下面再套一层（under：第一层的值 → 那一类自己的分类列）；
//     作者的分组：SVG 的分组、KML 的文件夹，套几层就是几层（对象自己带着 folder），大家都一样的外层去掉（skip）。
//   作者没分 = 没有文件夹，对象直接挂在图层下面。只从读好的对象里算，不存、不进缓存。
import type { MapFeature, MapLayer } from './layers'

/** 「未分类」的内部编号：分了类的层里没有分类值的对象；不会和真实分类撞。 */
export const UNCATEGORIZED = '\u0001未分类'
/** 直接挂在图层（或某个文件夹）下面、不在更里面的文件夹里的那些对象：整批开关用的内部编号。 */
export const LOOSE = '\u0001直接'
/** 作者的分组从外到里连成一串的写法（SVG 地点的 group 属性、勾选记录里的编号都是它）。 */
export const GROUP_SEP = ' / '

export interface Folder {
  /** 层内编号：第一层 = 分类的原值；分类列分出来的第二层 = 两级原值的 JSON 数组；作者的分组 = 从最外层连起来的那一串。 */
  id: string
  name: string
  parent: Folder | null
  children: Folder[]
  /** 直接放在这个文件夹里的对象（不含子文件夹里的）。 */
  own: MapFeature[]
  /** 连同子文件夹一共多少个。 */
  count: number
  /** 作者 / 默认给这一类定的颜色、图钉上的字；子文件夹跟着上一级。 */
  color?: string
  symbol?: string
  symbolColor?: string
}
export interface FolderTree {
  top: Folder[]
  /** 不在任何文件夹里的对象。 */
  loose: MapFeature[]
  /** 全部文件夹，上级在前。 */
  all: Folder[]
  byId: ReadonlyMap<string, Folder>
  /** 对象编号 → 它所在的最里面那个文件夹。 */
  at: ReadonlyMap<string, Folder>
}
/** 目录怎么来：skip = 作者的分组，去掉最外面几级；under = 分类列，哪一类下面再按哪一列分。 */
export interface FolderPlan { skip?: number; under?: Record<string, string> }

const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : typeof v === 'number' ? String(v) : null)

/** 一个对象从外到里在哪几级（编号、名字）；不在文件夹里 = 空。 */
function stepsOf(l: MapLayer, f: Pick<MapFeature, 'properties' | 'folder'>): Array<{ id: string; name: string }> {
  const plan = l.meta?.folders, column = l.fields.category
  if (plan?.skip !== undefined) { const chain = f.folder ?? []; return chain.slice(plan.skip).map((name, i) => ({ id: chain.slice(0, plan.skip! + i + 1).join(GROUP_SEP), name })) }
  if (!column) return []
  const v = str(f.properties[column]), sub = v !== null && plan?.under && Object.hasOwn(plan.under, v) ? plan.under[v] : undefined
  const first = { id: v ?? UNCATEGORIZED, name: v ?? '未分类' }
  if (!sub) return [first]
  const w = str(f.properties[sub])
  return [first, { id: JSON.stringify([v, w ?? UNCATEGORIZED]), name: w ?? '未分类' }]
}
function build(l: MapLayer): FolderTree {
  const top: Folder[] = [], loose: MapFeature[] = [], byId = new Map<string, Folder>(), at = new Map<string, Folder>()
  const cats = [...(l.style?.categories ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)), known = new Map(cats.map((c) => [c.id, c]))
  const open = (id: string, name: string, parent: Folder | null): Folder => {
    const had = byId.get(id)
    if (had) return had
    const c = parent ? undefined : known.get(id), look = c ?? parent
    const f: Folder = { id, name: c?.name ?? name, parent, children: [], own: [], count: 0, ...(look?.color ? { color: look.color } : {}), ...(look?.symbol ? { symbol: look.symbol } : {}), ...(look?.symbolColor ? { symbolColor: look.symbolColor } : {}) }
    byId.set(id, f); (parent ? parent.children : top).push(f)
    return f
  }
  if (l.fields.category && l.meta?.folders?.skip === undefined) for (const c of cats) open(c.id, c.name, null) // 登记过的分类在前，一个对象都没有也列
  for (const f of l.features) {
    let node: Folder | null = null
    for (const x of stepsOf(l, f)) node = open(x.id, x.name, node)
    if (!node) { loose.push(f); continue }
    node.own.push(f); at.set(f.id, node)
    for (let up: Folder | null = node; up; up = up.parent) up.count++
  }
  const all: Folder[] = []
  const list = (fs: Folder[]): void => { fs.sort((a, b) => Number(isUncategorized(a)) - Number(isUncategorized(b))); for (const f of fs) { all.push(f); list(f.children) } }
  list(top)
  return { top, loose, all, byId, at }
}
export const isUncategorized = (f: Pick<Folder, 'id'>): boolean => f.id === UNCATEGORIZED || f.id.endsWith(`${JSON.stringify(UNCATEGORIZED)}]`)

const trees = new WeakMap<MapLayer, FolderTree>()
/** 这一层的目录（同一层只算一次；图层换了新的一份就重算）。 */
export function foldersOf(l: MapLayer): FolderTree {
  let t = trees.get(l)
  if (!t) { t = build(l); trees.set(l, t) }
  return t
}
/** 对象所在的最里面那个文件夹；不在文件夹里 = null。这一层没整层读出来时（搜索结果、按编号取的）对象不在树上，照它自己的分类现找。 */
export function folderOf(l: MapLayer, f: Pick<MapFeature, 'id' | 'properties' | 'folder'>): Folder | null {
  const t = foldersOf(l), had = t.at.get(f.id)
  if (had) return had
  return stepsOf(l, f).reduce<Folder | null>((up, x) => t.byId.get(x.id) ?? { ...x, parent: up, children: [], own: [], count: 0, ...(up?.color ? { color: up.color } : {}) }, null)
}
/** 从外到里的一串文件夹（自己在最后）。 */
export function folderPath(f: Folder | null): Folder[] { const out: Folder[] = []; for (let x = f; x; x = x.parent) out.unshift(x); return out }
/** 写给人看的分类，从外到里写全：外层 › 里层；没分类 = 空。 */
export const folderLabel = (f: Folder | null): string => folderPath(f).filter((x) => !isUncategorized(x)).map((x) => x.name).join(' › ')
/** 这个文件夹里的全部对象（连子文件夹里的）。 */
export const featuresIn = (f: Folder): MapFeature[] => [...f.own, ...f.children.flatMap(featuresIn)]
/** 几个对象的分组路径，大家从最外面起共有几级（没有分组的算 0 级）。 */
export function commonDepth(chains: ReadonlyArray<readonly string[]>): number {
  const first = chains[0]
  if (!first) return 0
  let n = 0
  while (n < first.length && chains.every((c) => c[n] === first[n])) n++
  return n
}
