// 1A 地图页里设计稿明确写定的提示文字（D04 全空态区分总规范 · Q2/Q4）：只在这里写一份。
export const PHASE_1B = '下一阶段（1B）开放'
export const NO_BASE_TIP = '添加底图或数据后可用'
export const READ_ONLY_TIP = '插件在另一个窗口里已打开，这个窗口只能查看'
/** R0：写入类方框下方的 1 行提示 */
export const READ_ONLY_LINES = ['插件在另一个窗口里已打开，', '这个窗口只能查看，不能新建或修改。'] as const
// C5 空白图（1A/1B 静默方框）
export const BLANK_TITLE = '这张地图还没有底图'
export const BLANK_SUB = '后续单元可在此添加底图或地图数据'
export const NOT_PLACED_BLANK = '尚未放置（暂无底图）'
export const NOT_PLACED = '尚未放置'
export const NEARBY_EMPTY = '当前地图还没有地点与数据'
/** 顶栏全知 / 限知：VTT 迷雾与 AI 接线完成前不接任何后端，保持灰禁占位 */
export const EYE_TIP = '将在 VTT 迷雾与 AI 接线阶段开放'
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
export const PROTECT_STROKE = { title: '有未完成的绘制', discard: '放弃未完成部分并离开', keep: '继续编辑' } as const
export const PROTECT_GRID = { title: '网格校准尚未应用', body: '你调整的网格位置和比例还没有应用。现在离开会放弃这次调整，恢复到调整前的设置。', discard: '放弃调整并离开', keep: '继续校准' } as const
export const protectStrokeBody = (n: number): string => `你正在画的这一笔还没有完成（此前画完的内容都已自动保存）。现在离开会丢弃还没画完的 ${n} 个点，且无法找回。`
