// 作者图层的分组与互斥（P8-5B2，设计 §9.1）：QGIS 工程的图层树里，图层有分组路径（group）、先后（order）、互斥组（exclusive：同组同名只能开一个）。纯函数。
//   这里只做「互斥」的判断：开一个图层时，同一个分组里、互斥名相同的别的图层要关掉。分组的树状显示由左栏按 group 路径摆。
import type { MapLayer } from './layers'

type Pick1 = Pick<MapLayer, 'id'> & { meta?: Pick<NonNullable<MapLayer['meta']>, 'group' | 'exclusive'> | undefined }
const groupKey = (l: Pick1): string => (l.meta?.group ?? []).join('\u0000')

/** 打开 layerId 时要同时关掉的图层（互斥组里别的成员）；这一层不在互斥组里 = 空。 */
export function exclusiveSiblings(layers: readonly Pick1[], layerId: string): string[] {
  const me = layers.find((l) => l.id === layerId)
  const ex = me?.meta?.exclusive
  if (!me || !ex) return []
  return layers.filter((l) => l.id !== layerId && l.meta?.exclusive === ex && groupKey(l) === groupKey(me)).map((l) => l.id)
}

/** 图层按分组路径排成树：每个节点 = 一个分组（路径逐级），带它下面的图层和子分组；没有分组的图层放在根上。顺序按作者的先后（order），没有的保持原顺序。 */
export interface GroupNode { name: string; path: string[]; layers: string[]; children: GroupNode[] }
export function groupTree(layers: readonly (Pick1 & { meta?: { order?: number } })[]): { root: string[]; groups: GroupNode[] } {
  const ord = (l: { meta?: { order?: number } }): number => l.meta?.order ?? Number.POSITIVE_INFINITY
  const sorted = layers.map((l, i) => ({ l, i })).sort((a, b) => ord(a.l) - ord(b.l) || a.i - b.i).map((x) => x.l)
  const root: string[] = []
  const top: GroupNode[] = []
  for (const l of sorted) {
    const path = l.meta?.group ?? []
    if (!path.length) { root.push(l.id); continue }
    let level = top
    let node: GroupNode | undefined
    for (let d = 0; d < path.length; d++) {
      node = level.find((n) => n.name === path[d])
      if (!node) { node = { name: path[d]!, path: path.slice(0, d + 1), layers: [], children: [] }; level.push(node) }
      level = node.children
    }
    node!.layers.push(l.id)
  }
  return { root, groups: top }
}
