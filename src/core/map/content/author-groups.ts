// 作者自己的分组 → 每个对象从外到里的一串文件夹名（folders.ts 照它摆成树）。只读缓存里已有的内容，以前导入的不用重新读取。
//   SVG：分组写在对象自己身上（_path；0.6.96 以前读的只有连成一串的 group）。KML：文件夹树在顶层结构里（togeojson kmlWithFolders 的原样结果）。
import { GROUP_SEP } from '../folders'
import type { CatalogItem, SourceObject } from '../sources/types'

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const propsOf = (v: unknown): Record<string, unknown> => (isObj(v) && isObj(v.properties) ? v.properties : {})

/** SVG 地点的分组。 */
export function svgGroups(objs: readonly Pick<SourceObject, 'value'>[]): string[][] {
  return objs.map((o) => { const p = propsOf(o.value); return Array.isArray(p._path) ? p._path.map(String) : typeof p.group === 'string' && p.group ? p.group.split(GROUP_SEP) : [] })
}
/** KML 地点所在的文件夹；文件里没有文件夹、对不上号 = null。 */
function kmlGroups(root: unknown, objs: readonly Pick<SourceObject, 'id' | 'value'>[]): string[][] | null {
  const tree = isObj(root) ? root.folders : null
  if (!isObj(tree) || !Array.isArray(tree.children)) return null
  // 要素的次序和读地点时一样：先全部地点，再贴图，再网络链接
  const lists: Array<Array<{ v: Record<string, unknown>; path: string[] }>> = [[], [], []]
  const walk = (list: unknown[], path: string[]): void => {
    for (const x of list) {
      if (!isObj(x)) continue
      if (x.type === 'folder') walk(Array.isArray(x.children) ? x.children : [], [...path, String((isObj(x.meta) ? x.meta.name : '') || '没名字的文件夹')])
      else { const kind = propsOf(x)['@geometry-type']; lists[kind === 'groundoverlay' ? 1 : kind === 'networklink' ? 2 : 0]!.push({ v: x, path }) }
    }
  }
  walk(tree.children, [])
  const flat = lists.flat()
  if (flat.length !== objs.length || flat.some((x, i) => (x.v.id ?? null) !== ((objs[i]!.value as { id?: unknown } | null)?.id ?? null) || propsOf(x.v).name !== propsOf(objs[i]!.value).name)) return null
  return flat.map((x) => x.path)
}
/** 这一层的对象各在哪串分组里；作者没分组、或者全在同一个分组里（等于没分）= null。 */
export function authorGroups(item: CatalogItem, root: unknown, objs: readonly SourceObject[]): string[][] | null {
  const got = item.detail.paintedByBase === true ? svgGroups(objs) : kmlGroups(root, objs)
  return got && new Set(got.map((x) => x.join('\u0000'))).size > 1 ? got : null
}
