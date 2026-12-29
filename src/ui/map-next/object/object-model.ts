// 右栏里的一个东西（稿 §5.1）：地点、区域、手画、图块、图钉、底图里的图形各交一份同样形状的说明，画的那边一个种类都不认。
import type { TypeItem } from '../../../core/map/layers'
import type { HolderRef } from '../../../core/map/refs'
import type { MenuItem } from '../../kit/MoreMenu.vue'

export interface ObjectModel {
  key: string
  /** null = 没有自己的编号，写笔记就在 at 插图钉。 */
  holder: HolderRef | null
  /** 它自己就是图钉：插着的那一篇排在最上面，没有 ＋。 */
  pin?: { scene: string; id: string; note: string | null; page: string | null }
  at: { x: number; y: number } | null
  icon: 'point' | 'line' | 'area' | 'tile' | 'pin' | 'drawn'
  /** 名字左边的小图（图块的贴图）。 */
  thumb?: string
  name: string
  /** 改名格子里的原文，和显示的不一样才给（词条的括号）。 */
  nameText?: string
  /** 没有 = 名字不能改。存不上就抛出原因。 */
  rename?: (s: string) => void | Promise<void>
  /** 名字能清空（图钉：清空就跟着笔记标题走）。 */
  blankOk?: true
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
  /** 在图上编辑：搬位置、改形状、改颜色大小；没有 = 改不了。 */
  edit?: () => void
  groups: () => DetailGroup[]
}
/** 【详情】里的一个小页签。 */
export interface DetailGroup { id: string; label: string; count?: number; rows: DetailRow[]; /** 最上面放 [在图上编辑]。 */ edit?: true }
export interface DetailRow {
  key: string
  /** 左边的字；raw = 作者的字段名，照原样写、在下划线处换行。 */
  label: string; raw?: true
  value: string
  /** 值后面的小字。 */
  unit?: string; note?: string
  /** 点一下变格子：start = 格子里开始的字，save 交回一句话 = 没存上的原因。 */
  start?: string; save?: (s: string) => string | undefined | Promise<string | undefined>
  /** 是 / 否的开关（有它就画成开关，不画格子）。 */
  toggle?: { on: boolean; set: (on: boolean) => void }
  /** 不能改的原因。 */
  locked?: string
  /** 改过：前面有 ✎，后面 ↶ 回到原来的。 */
  edited?: boolean; reset?: () => void
  /** 点字是打开（网址、名字），点后面空白才是改。 */
  go?: () => void
  /** 一格里几个名字，各去各的；sep = 中间用什么隔开，不给就是顿号。 */
  parts?: ReadonlyArray<{ text: string; go?: () => void }>; sep?: string
  /** 往里一层。 */
  into?: 'icon'
  /** ‹ 第 1 处，共 3 ›。 */
  step?: { text: string; move: (d: number) => void }
  /** 后面跟着的小按钮、菜单。 */
  act?: { label: string; icon?: string; run: () => void }; menu?: { label: string; items: MenuItem[]; run: (key: string) => void }
  /** 空着的，平时收在最下面一行里。 */
  blank?: boolean
}
