// 素材目录的统一查询（返修 §0.3-2）：素材页、选择器、添加页、批量移动都问这一套，不再各画各的树、各写各的筛选。
//   范围（scope）= 我的素材 / 资料库，互斥（内置图标并入我的素材 › 地图图标，用 source 筛来源）；用途（use）= 某一个用途或 all（全部是独立条件，不借用任何具体用途）。
//   一个节点编号 = 一条路径（段用 / 连接）：
//     我的素材  u:<用途>  /  u:<用途>/c:<分类编号>  /  u:<用途>/none（该用途的未分类）  /  unset（未定用途）
//     资料库    p:<条目类别>  /  p:<条目类别>/b:<数据源>|<书>      （只有两层：条目类别 → 书；官方与自制已合并，不分组；用哪个作者角色由 role 筛）
//   不许把一部分同级内容收进「更多」（驾驶员 12-19）：树每层全部列出，内容多靠分批续读。
//   点任意一层 = 查这个节点和它全部后代里符合条件的；根（null）= 范围内全部。
import type { PickInput } from '../center'
import type { IconOrigin } from '../../map/point-icon'
import type { AssetCard } from '../records'
import type { UseId } from '../registry/uses'

export type ScopeId = 'mine' | 'library'
export type SortKey = 'used' | 'name' | 'added'
/** 左栏上段的固定视图：全部 / 最近用过（30 天）/ 本战役在用 / 读不到的在线素材。 */
export type ViewId = 'all' | 'recent' | 'campaign' | 'unreachable' | 'own'
/** 资料库图的作者角色筛：全部 / 棋子图 / 肖像 / 插图。 */
export type RoleFilter = 'all' | 'token' | 'portrait' | 'art'
/** 本战役里正在用的一张素材（由调用方——知道战役里放了什么的模块——提供）。 */
export interface CampaignUse { src: string; copy?: string; name: string; origin: IconOrigin; /** 用了几处（场景图块：「12 件」角标；不给 = 不显示）。 */ count?: number }

/** 当前地图原件自带的一张图标（地图里取图标时的「本图自带」，不用先存成素材卡就能选）。 */
export interface OwnUse { src: string; name: string; /** 来自哪个来源文件。 */ source: string; /** 当前在用几处（0 也列出，可再选）。 */ count?: number }

export interface CatalogFilter {
  scope: ScopeId
  /** 'all' = 范围内全部用途。 */
  use: 'all' | UseId
  /** 规则体系（family，如 dnd5e）；不给 = 取已装资料对应的体系，只有一个就用它。 */
  system?: string
  /** 资料库读哪套作者资料（cn / en）；不给 = 已装的那套（先 cn 后 en）。 */
  codeSet?: string
  /** 资料库：看哪个作者角色的图（不给 = 按 use 推导，见 libraryRoleFor；头像在资料没标明肖像时自动看全部）。 */
  role?: RoleFilter
  /** 我的素材：来源筛（我加的 / 内置）；不给 = 都要。 */
  source?: 'all' | 'mine' | 'builtin'
  /** 我的素材：左栏上段固定视图；不是 all 时忽略节点。 */
  view?: ViewId
  /** view = 'campaign' 时由调用方给出本战役在用的素材。 */
  campaign?: readonly CampaignUse[]
  /** view = 'own' 时由调用方给出当前地图原件自带的图标。 */
  own?: readonly OwnUse[]
  /** 搜索：整个节点范围内搜，不只是已加载的。 */
  q?: string
  format?: string
  sort?: SortKey
  /** 我的素材里把隐藏的分类也算上（分类管理页用）。 */
  withHidden?: boolean
}

export type NodeKind = 'use' | 'unset' | 'uncategorized' | 'category' | 'prop' | 'book'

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
  badge?: 'link' | 'library' | 'builtin' | 'own'
  corner?: string
  saved?: boolean
  /** 作者角色（资料库图）：token / portrait / art；界面据此标「棋子图 / 肖像 / 插图」。 */
  role?: string
  /** 资料库图所在的书（来源编号）：界面按「本战役没开这本书」叠加灰禁。 */
  book?: string
  /** 资料库图的分类建议依据（条目类别 + 生物类型）：交给 AssetTargets 做默认落点。 */
  hints?: { prop?: string; creatureType?: string }
  /** 来历（本战役在用的直接使用素材）：存到我的素材时带上来源。 */
  origin?: IconOrigin
}

export interface CatalogError { where: string; why: string; /** 失败的是哪个节点（资料库的书）：界面在那一行末尾画 [!]，点开重试。 */ node?: string }

export interface ChildrenResult {
  nodes: CatalogNode[]; errors: CatalogError[]
  /** 这一层本来就空的原因（如「还没有装资料」）。 */
  note?: string
  /** 资料库专用：这套资料有没有单独标明肖像（没标明时头像入口直接看全部，界面顶部给一行轻提示）。 */
  portraitDeclared?: boolean
}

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
