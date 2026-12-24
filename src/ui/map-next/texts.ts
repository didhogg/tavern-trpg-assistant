// 1A 地图页里设计稿明确写定的提示文字（D04 全空态区分总规范 · Q2/Q4）：只在这里写一份。
export const PHASE_1B = '下一阶段（1B）开放'
export const NO_BASE_TIP = '添加底图或数据后可用'
export const READ_ONLY_TIP = '插件在另一个窗口里已打开，这个窗口只能查看'
/** 「改上级」一个能选的上级都没有时，菜单项灰禁并在名字下面写这句（不靠悬停，触屏看得到）。 */
export const NO_PARENT_TIP = '本集无其他可选上级'
/** R0：写入类方框下方的 1 行提示 */
export const READ_ONLY_LINES = ['插件在另一个窗口里已打开，', '这个窗口只能查看，不能新建或修改。'] as const
// C5 空白图（1A/1B 静默方框）
/** 2A 起 C5 / C6 变成可点主方框（设计 D04）：点整卡进添加工作台并预填本图本层。 */
export const ADD_BASE = '添加底图或数据'
export const ADD_BASE_SUB = '导入图片或地图文件，也可以粘贴在线地址'
export const NOT_PLACED_BLANK = '尚未放置（暂无底图）'
export const NOT_PLACED = '尚未放置'
export const NEARBY_EMPTY = '当前地图还没有地点与数据'
/** 顶栏全知 / 限知：VTT 迷雾与 AI 接线完成前不接任何后端，保持灰禁占位 */
/** 有底图但队伍还没放置时，[◎] 灰禁的原因（放置归后面的右栏小单元） */
export const LOCATE_TIP = '放置队伍后可用'
// C1 战役完全没有地图
export const ADD_MAP = '添加地图'
export const ADD_MAP_SUB = '新建空白图，或导入地图与资料'
export const NO_MAPS = '当前战役还没有地图'
export const NO_MAPS_CRUMB = '暂无地图'
export const NO_MAPS_WHERE = '暂无地图'
export const NO_MAPS_NEARBY = '添加地图后查看'
// M3 工具（D03-M3 第 9 条）：灰禁提示与半成品保护文案，只在这里写一份
export const TOOL_NO_BASE = '添加底图后可用'
export const TOOL_UNSUPPORTED = '当前格式暂不支持画布显示'
export const TOOL_RO_DRAW = '只读模式下无法画图（另一个窗口正在使用助手）'
export const TOOL_RO_GRID = '只读模式下无法校准网格（另一个窗口正在使用助手）'
export const TOOL_DATA_DRAW = '添加底图后可画图'
export const TOOL_DATA_GRID = '添加底图后可校准网格'
/** 六边形网格 1B 不开放校准（设计只规定方格；文案待设计确认） */
export const TOOL_HEX_GRID = '当前是六边形网格，暂不支持在此校准'
export const SNAP_NEED_GRID = '当前地图未校准网格，无法开启吸附'
export const DROP_STROKE = '已放弃未完成的绘制'
export const DROP_GRID = '已放弃未应用的网格调整'
export const deletedText = (name: string, withNotes: boolean): string => (withNotes ? `已删除「${name}」· 它挂的笔记还在笔记目录里` : `已删除「${name}」`)

/** T4 底栏出错文案前的字段名（「整图列数：请输入 1 到 500 之间的数字」）。 */
export const ERR_LABEL = { cols: '整图列数', rows: '整图行数', size: '每格 px', shiftX: '偏移 X', shiftY: '偏移 Y', distance: '每格距离', units: '单位' } as const

// M4 要素与右栏（设计 M4 第 9 条只读文案总表 + D20-B / C12 空态）：只在这里写一份
export const RO_PLACE = '只读模式下无法放置队伍（另一个窗口正在使用助手）'
export const RO_CLEAR = '只读模式下无法清除队伍位置（另一个窗口正在使用助手）'
export const RO_MOVE_HERE = '只读模式下无法移动队伍（另一个窗口正在使用助手）'
export const RO_EDIT = '只读模式下无法修改（另一个窗口正在使用助手）'
export const RO_DELETE = '只读模式下无法删除（另一个窗口正在使用助手）'
export const PLACE_HINT = '点击地图放置队伍（按住 Alt 自由落点）'
export const PLACE_HINT_SHORT = '点击地图放置队伍'
export const NO_FEATURE_LAYERS = '这张地图还没有要素图层'
export const NEARBY_WAIT = '放置队伍后显示附近'
export const NEARBY_NONE_IN_RANGE = '附近范围内暂无地点，可调大范围'
export const nearbyFiltered = (n: number): string => `已筛选 ${n} 个类别，范围内暂无结果`
export const nearbyNoMatch = (q: string): string => `附近没有「${q}」`
/** 极窄摘要条：工具使用时队伍位置不显示（不是锁定态）。 */
export const PARTY_PAUSED = (tool: string): string => `${tool}使用中 · 队伍位置暂不显示`
/** 手动顺序相关菜单项灰显的原因（P8-4 A3）。 */
export const NAME_ORDER_TIP = '按名称排列中，先切到手动顺序'
/** 只有一层的图不能搬层 / 拆出（P8-4 A5）。 */
export const ONE_LEVEL_TIP = '这张图只有这一层：整张并进别的图用「并入…」，挪位置用改上级或移至其他集'
/** 多层的图不能整张并入（P8-4 A5）。 */
export const MANY_LEVELS_TIP = '只有一层的图才能并成别的图的一层，可以先把其他层拆出去'
/** 导入的日志，作者没给玩家看：现在还不能在这里公开。 */
export const SEALED = '作者没有给玩家看这一篇，现在还不能在这里公开'
