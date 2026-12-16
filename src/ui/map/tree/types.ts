// 四处同构的「地图集 → 地图树 → 层级 → 文件与数据」树（设计 M09 / M11，执行规划 §2）：各入口把自己的只读资料转成这些节点，
//   传入合法动作（菜单、能放下的落点），树本身只管展开、选择、键盘与拖放手势，不认格式、不存状态、不写数据。
import type { MenuItem } from '../../kit/MoreMenu.vue'
import type { Issue } from '../../kit/IssuePopover.vue'

export type TreeKind = 'atlas' | 'map' | 'level' | 'file' | 'group' | 'note'

/** action：点了交给入口（例：「有新版」直达切换版本、「2份」直开文件与数据）；不给 = 只是标记。quiet = 不画框的 11px 小灰字（份数、当前）。 */
export interface TreeBadge { text: string; tone?: 'new' | 'warn' | 'muted' | 'ok' | 'quiet'; action?: string; title?: string; testid?: string }

export interface TreeNode {
  /** 在这棵树里唯一（各入口自己定，例：`map:id:S1`、`level:key:level3`、`file:<来源>@<层>`）。 */
  id: string
  kind: TreeKind
  name: string
  /** 名字后面的灰色小字（格式 · 数量…）。 */
  meta?: string
  icon?: string
  badges?: TreeBadge[]
  /** 当前打开的这一项（高亮）。 */
  current?: boolean
  /** 悬停名字时显示的完整路径（长名、深层用；不给 = 名字本身）。 */
  path?: string
  /** 搜索时名字里命中的字（高亮显示）。 */
  highlight?: string
  /** 异常原因（名字最前面的 [!]，点开问题小窗，设计 v6 §5.3 C1）；issues 给了就用它（可带直达修复的按钮）。 */
  warn?: string | null
  issues?: Issue[]
  /** 灰显（暂不支持显示、跟随文件…）。 */
  muted?: boolean
  /** 勾选框（独立素材进不进笔记库等）。 */
  check?: { on: boolean; label: string; disabled?: boolean }
  menu?: MenuItem[]
  /** 能拖起来（拖的是什么由入口解释）。 */
  drag?: boolean
  children: TreeNode[]
  testid?: string
  /** 行上额外的 data- 属性（入口自己的定位用）。 */
  attrs?: Record<string, string>
  menuTestid?: string
  warnTestid?: string
}

/** 拖到某一项上时能放的落点（旧式：悬停显示成落点按钮，只剩导入工作台用，B3 换）；空 = 不能放。 */
export interface DropZone { key: string; label: string }

/**
 * 三分区落点（设计 v6 §5.3 C2）：拖到一行的上 1/4 = before、中 1/2 = inside、下 1/4 = after，各给一个动作；不给 = 这一段不能放（不出指示）。
 * label = 指示线旁的小字（例：「成为子图」「移入此图作为一层」「移到同级 · 按名称排」）。
 */
export interface TreeDrops { before?: DropZone; inside?: DropZone; after?: DropZone }
