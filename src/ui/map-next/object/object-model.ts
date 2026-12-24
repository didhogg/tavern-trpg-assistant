// 右栏里的一个东西（稿 §5.1）：地点、区域、手画、图块、图钉、底图里的图形各交一份同样形状的说明，画的那边一个种类都不认。
import type { TypeItem } from '../../../core/map/layers'
import type { HolderRef } from '../../../core/map/refs'
import type { MenuItem } from '../../kit/MoreMenu.vue'

export interface ObjectModel {
  key: string
  /** null = 没有自己的编号，写笔记就在 at 插图钉。 */
  holder: HolderRef | null
  at: { x: number; y: number } | null
  icon: 'point' | 'line' | 'area' | 'tile' | 'pin' | 'drawn'
  name: string
  /** 没有 = 名字不能改。存不上就抛出原因。 */
  rename?: (s: string) => void | Promise<void>
  type: string
  /** 类型单子；没有 = 类型不能改。交回空 = 这一层没有分类。 */
  types?: () => TypeItem[]
  /** 现在是单子里的哪一项。 */
  typeValue?: string
  setType?: (v: string) => void
  /** 这一层没有分类时去哪设。 */
  typeSettings?: () => void
  /** 出处；why = 打不开的原因，fix = 去下载。 */
  source?: { name: string; open?: () => void; why?: string; fix?: () => void }
  /** 进入 …：它通往的地图，有几张写几个。 */
  into: Array<{ key: string; name: string; go: () => void }>
  center: () => void
  move: () => void
  /** 【详情】页签右边的 ⋯；空 = 没有。 */
  menu: () => MenuItem[]
  act: (key: string) => void
}
