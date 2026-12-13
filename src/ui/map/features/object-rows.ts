// 左栏「要素」标签的「物件层」一组（骨架 §7.4：▾ 物件层 [全显][全隐]，每行 ☑ 名称 [⋯]）+ 内置镜片：都是登记表。
// UNIT 4 登记 网格 / 墙与门 / 范围模板；UNIT 5 再登记棋子、迷雾；UNIT 7 / 2b 登记图钉 Note。开关 = 隐藏键 obj:<编号>（本机界面态，同要素层）。
import { reactive } from 'vue'
import type { MapLayer } from '../../../core/map/layers'

export interface MapObjectRow {
  /** 隐藏键 = `obj:${id}`。 */
  id: string
  icon: string
  /** 这张图上这一行叫什么（null = 这张图没有这种东西，不出这一行）。 */
  label: () => string | null
}
export const MAP_OBJECT_ROWS = reactive<MapObjectRow[]>([])
export const objectKey = (id: string): string => `obj:${id}`

/** 内置镜片（一组隐藏键的快照）；layers = 这张图的要素层，objects = 这张图有的物件层行的隐藏键。 */
export interface MapLens { name: string; hidden: (layers: readonly MapLayer[], objects: readonly string[]) => string[] }
export const MAP_LENSES = reactive<MapLens[]>([
  { name: '跑团默认', hidden: () => [] },
  { name: '纯净', hidden: (layers, objects) => [...layers.map((l) => l.id), ...objects] },
])
