// 四处同构的「地图集 → 地图树 → 层级 → 文件与数据」树（设计 M09 / M11，执行规划 §2）：各入口把自己的只读资料转成这些节点，
//   传入合法动作（菜单、能放下的落点），树本身只管展开、选择、键盘与拖放手势，不认格式、不存状态、不写数据。
import type { MenuItem } from '../../kit/MoreMenu.vue'
import type { Issue } from '../../kit/IssuePopover.vue'

export type TreeKind = 'atlas' | 'map' | 'level' | 'file' | 'group' | 'note'

/** action：点了交给入口（例：「有新版」直达切换版本）；不给 = 只是标记。 */
export interface TreeBadge { text: string; tone?: 'new' | 'warn' | 'muted' | 'ok'; action?: string; title?: string; testid?: string }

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
  /** 异常原因（行尾 [!]，点开问题小窗）；issues 给了就用它（可带直达修复的按钮）。 */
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

/** 拖到某一项上时能放的落点（「成为子图」「并成一层」「放进这一层」…）；空 = 不能放。 */
export interface DropZone { key: string; label: string }
