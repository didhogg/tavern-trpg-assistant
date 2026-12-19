// 素材目录的统一查询（返修 §0.3-2）：素材页、选择器、添加页、批量移动都问这一套，不再各画各的树、各写各的筛选。
//   范围（scope）= 我的素材 / 资料库 / 内置，互斥；用途（use）= 某一个用途或 all（全部是独立条件，不借用任何具体用途）。
//   一个节点编号 = 一条路径（段用 / 连接）：
//     我的素材  u:<用途>  /  u:<用途>/c:<分类编号>  /  u:<用途>/none（该用途的未分类）  /  unset（未定用途）
//     资料库    u:<用途>/p:<条目类别>/b:<数据源>|<书>        （用途 = 作者角色对应的用途：棋子图→棋子，插图→插图，肖像→头像）
//     内置      u:<用途>/g:<分组>  /  u:<用途>/k:<Phosphor 原分类>
//   不许把一部分同级内容收进「更多」（驾驶员 12-19）：树每层全部列出，内容多靠分批续读。
//   点任意一层 = 查这个节点和它全部后代里符合条件的；根（null）= 范围内全部。
import type { PickInput } from '../center'
import type { AssetCard } from '../records'
import type { UseId } from '../registry/uses'

export type ScopeId = 'mine' | 'library' | 'builtin'
export type SortKey = 'used' | 'name' | 'added'

export interface CatalogFilter {
  scope: ScopeId
  /** 'all' = 范围内全部用途。 */
  use: 'all' | UseId
  /** 规则体系（family，如 dnd5e）；不给 = 取已装资料对应的体系，只有一个就用它。 */
  system?: string
  /** 资料库读哪套作者资料（cn / en）；不给 = 已装的那套（先 cn 后 en）。 */
  codeSet?: string
  /** 兼容选图：主动看「不是这个用途的作者角色」的图（如给头像选插图）；原角色照实标出，不改调用意图。 */
  compat?: boolean
  /** 搜索：整个节点范围内搜，不只是已加载的。 */
  q?: string
  format?: string
  sort?: SortKey
  /** 我的素材里把隐藏的分类也算上（分类管理页用）。 */
  withHidden?: boolean
}

export type NodeKind = 'use' | 'unset' | 'uncategorized' | 'category' | 'prop' | 'book' | 'group'

export interface CatalogNode {
  id: string
  kind: NodeKind
  label: string
  parent: string | null
  /** 往下还有一层（界面画展开箭头）。 */
  expandable: boolean
  /** 这一层的素材数：数得准才给，数不准（资料库棋子图要逐条问作者程序）= null，界面不显示数字。 */
  count: number | null
  /** 能不能往这里添加（我的素材里的分类 = true；只读来源 = false）。 */
  writable: boolean
  hidden?: boolean
  /** 旧默认分类（队伍 / NPC 等）。 */
  legacy?: boolean
  fromDefault?: boolean
  /** 这一层没内容（或不能用）的原因，界面照实写，不显示成「0 个」。 */
  note?: string
}

/** 一格（和素材选择器的小卡同一份数据）。 */
export interface CatalogItem {
  key: string
  name: string
  sub?: string
  srcs: string[]
  copy?: string
  svg?: string
  input: PickInput
  card?: AssetCard
  disabled?: string
  badge?: 'link' | 'library' | 'builtin'
  corner?: string
  saved?: boolean
  /** 作者角色（资料库图）：token / portrait / art；兼容选图时界面据此标「原角色」。 */
  role?: string
}

export interface CatalogError { where: string; why: string }

export interface ChildrenResult { nodes: CatalogNode[]; errors: CatalogError[]; /** 这一层本来就空的原因（如「资料没有标明哪些图是肖像」）。 */ note?: string }

export interface QueryPage { cursor?: string | null; limit?: number; signal?: AbortSignal }
export interface QueryResult {
  items: CatalogItem[]
  /** 续读位置；done = true 时为 null。第一页空但 done = false 时界面要接着读，不能当成「没有」。 */
  cursor: string | null
  done: boolean
  /** 准确总数；数不准 = null。 */
  total: number | null
  errors: CatalogError[]
  note?: string
}

export const DEFAULT_LIMIT = 60
