// 地图页外壳的登记表（UNIT 0，执行文档 P8-U0_外壳补完 §3）：外壳只按这些表画位置，后面每个 UNIT 只登记、不改外壳。
// 左栏标签表在 panels.ts。工具 / 工作台 / 选中的开关都写进本机界面态（stores/map-view.ts 的 ui），切页面、关窗口再回来都在。
import { computed, reactive, type Component } from 'vue'
import type L from 'leaflet'
import type { MapProjection } from './coords'
import { useMapStore } from '../../stores/map'
import MapPositionCard from './MapPositionCard.vue'
import { registerShellFixture } from './shell-fixture'

/** 顶栏②的工具。选中一个其余变灰；Esc / [← 退出工具] / 工作台 [完成] 退出。 */
export interface MapTool {
  id: string
  label: string
  icon: string
  /** 要先有底图（空白图 / 没底图的层上变灰）。 */
  needsImage?: boolean
  /** 选中时打开的工作台（工作台表 id）。 */
  workbench?: string
  /** 选中时顶中引导条的字（不给 = 不出引导条）。 */
  hint?: string
  /** 只看不写（测距）：地图库编辑环境还没准备好时也能用。 */
  readOnlyOk?: boolean
  /** 只在这个空间出现（不给 = 两个空间都有；P8-L1）。 */
  space?: MapSpace
  /** 进工具后画布顶部药丸变成的控制条（设计 v5 D03：[‹ 退出] 后面的部分）；不给 = 只显示工具名 + 引导字。 */
  pill?: Component
  /** 控制条的状态（变了 = 药丸重新量放不放得下；例：画图落笔后多出两个按钮）。 */
  pillKey?: () => string
  /** 药丸下面那行提示（随状态变；不给 = 用 hint）。返回 null = 不显示。 */
  liveHint?: () => string | null
  /** 有没有半成品（设计 v5 D03-0）：有 = 离开前要问的话；null = 可以直接走。 */
  pending?: () => ToolPending | null
  /** 放弃半成品（不写存档）。退出工具时总会调一次。 */
  discard?: () => void
  /** Esc 先交给工具：返回 true = 工具自己处理了（例：先取消没画完的一笔），不退出工具。 */
  escape?: () => boolean
}
/** 离开工具前要问的话（严格两键：放弃并离开 / 继续留下）。 */
export interface ToolPending {
  title: string
  message: string
  /** 放弃键的字，{verb} 换成「退出 / 切换 / 离开」。 */
  leave: string
  stay: string
}
/** 地图页的两个空间：本战役 / 地图库（P8-L1）。 */
export type MapSpace = 'campaign' | 'library'
/** 登记项在当前空间出不出现。 */
export const inSpace = (x: { space?: MapSpace }, space: MapSpace): boolean => !x.space || x.space === space
/** 底部工作台（宽 / 中档贴画布底，窄档变浮在画布上的小悬窗）。 */
export interface MapWorkbench {
  id: string
  label: string
  icon: string
  component: Component
  /** 标题右侧的按钮（例：画图的 ↶ ↷）。 */
  actions?: Component
}
/** 详情的主动作行按钮。 */
export interface MapDetailAction { title?: (id: string) => string; id: string; label: string; run: (id: string) => void; disabled?: (id: string) => string | null }
/** 详情的标签页（组件收到 props.id）。 */
export interface MapDetailTab { id: string; label: string; component: Component; when?: (id: string) => boolean }
/** 一种可以选中的东西（地点、区域、道路、棋子、行程站……）。名称 / 所在由登记它的 UNIT 从 store 取，外壳不算。 */
export interface MapDetailKind {
  kind: string
  icon: string
  resolve: (id: string) => { name: string; where?: string } | null
  header?: Component
  actions?: MapDetailAction[]
  tabs?: MapDetailTab[]
  /** 详情顶部的提示条（例：所属分类已隐藏 [重新显示]）；null = 不出。 */
  notice?: (id: string) => MapNotice | null
  /** 这东西在修正层里怎么认（P8-L1 右栏状态条「本战役已改 [还原此项]」）；不给 = 不出胶囊。 */
  origin?: (id: string) => { kind: 'feature' | 'note' | 'scene'; id: string; scene?: string } | null
}
/** 一条提示（详情顶部 / 画布顶上的横幅），可带一个按钮。 */
export interface MapNotice { text: string; action?: { label: string; run: () => void } }
/** 画布图层拿到的东西：Leaflet 地图、坐标换算（场景像素 ↔ 地图坐标；全插件只用它换算）、当前图和层。 */
export interface MapCanvasCtx { map: L.Map; proj: MapProjection; sceneId: string; levelId: string | null }
/** 装上以后的一层：点画布时外壳问它点中了什么（从上往下问，先答的算）；换图 / 换层 / 关画布时拆掉。 */
export interface MapCanvasHandle {
  /** 点中了什么；'consumed' = 这一下这层自己用掉了（例：点聚合圈放大），不选东西也不算点空白。 */
  hit?: (point: { x: number; y: number }, container: { x: number; y: number }) => { kind: string; id: string } | 'consumed' | null
  dispose: () => void
}
/** 画布上的一层（UNIT 3 要素，以后棋子、墙门、迷雾）。后登记的画在上面、先被点中。 */
export interface MapCanvasLayer {
  id: string
  mount: (ctx: MapCanvasCtx) => MapCanvasHandle
  /** 画不出来的原因（例：数据和底图格式对不上）→ 画布顶上横幅；只在画布显示时问。 */
  problems?: () => (MapNotice & { id: string })[]
  /** 只在这个空间画（例：我的位置只在本战役）。 */
  space?: MapSpace
}
/** 右栏默认态的一节 / 左下胶囊的一项。 */
export interface MapSlot { id: string; component: Component; space?: MapSpace }

export const MAP_TOOLS = reactive<MapTool[]>([])
export const MAP_WORKBENCHES = reactive<MapWorkbench[]>([])
export const MAP_DETAIL_KINDS = reactive<MapDetailKind[]>([])
export const MAP_HOME_SECTIONS = reactive<MapSlot[]>([{ id: 'position', component: MapPositionCard, space: 'campaign' }])
export const MAP_STATUS_ITEMS = reactive<MapSlot[]>([])
export const MAP_CANVAS_LAYERS = reactive<MapCanvasLayer[]>([])
/** 视图登记表（P8-F，勘测 §5.3 ⑦）：同一份地图数据的几种看法。现在只有「平面」（Leaflet，MapCanvas）；
 *  以后的 3D 视图登记一项即可，数据（官方场景 + 图层 + 栅格 + 模型）和查高度函数不变。界面按 id 取，第一项是默认。 */
export interface MapViewKind { id: string; label: string; component: Component }
export const MAP_VIEWS = reactive<MapViewKind[]>([])

// 测试用假登记：只在 e2e 的专用构建里打开（正式包里常量为假，整段删掉）
if (__MAP_SHELL_FIXTURE__) registerShellFixture({ tools: MAP_TOOLS, workbenches: MAP_WORKBENCHES, kinds: MAP_DETAIL_KINDS, status: MAP_STATUS_ITEMS, canvas: MAP_CANVAS_LAYERS })

/** 外壳的开关动作：只改本机界面态。 */
export function useMapShell() {
  const map = useMapStore()
  const ui = computed(() => map.ui)
  const tool = computed(() => MAP_TOOLS.find((t) => t.id === ui.value?.tool) ?? null)
  const workbench = computed(() => MAP_WORKBENCHES.find((w) => w.id === ui.value?.workbench) ?? null)
  const detailKind = computed(() => (map.selected ? MAP_DETAIL_KINDS.find((k) => k.kind === map.selected!.kind) ?? null : null))
  /** 选中的东西的名称 / 所在（种类没登记或东西没了 = null → 右栏回默认态）。 */
  const detail = computed(() => (map.selected && detailKind.value ? detailKind.value.resolve(map.selected.id) : null))
  /** 工具为什么不能用（null = 能用）。 */
  const toolBlocker = (t: MapTool): string | null => {
    if (!map.current) return '先打开一张地图'
    if (t.needsImage && map.placeBlocker) return '先导入底图'
    return null
  }
  function startTool(id: string): void {
    const u = ui.value, t = MAP_TOOLS.find((x) => x.id === id)
    if (!u || !t || toolBlocker(t)) return
    map.stopPicking()
    u.tool = id
    u.workbench = t.workbench ?? null
    u.folded = false
  }
  function exitTool(): void {
    const u = ui.value
    if (!u) return
    tool.value?.discard?.()
    if (u.tool && u.workbench === tool.value?.workbench) u.workbench = null
    u.tool = null
  }
  /** 直接打开工作台（不经过工具，例：批量清单）。 */
  function openWorkbench(id: string): void { const u = ui.value; if (u && MAP_WORKBENCHES.some((w) => w.id === id)) { u.workbench = id; u.folded = false } }
  /** 关工作台；它是某个工具开的 = 一起退出工具。 */
  function closeWorkbench(): void {
    const u = ui.value
    if (!u) return
    if (u.tool && tool.value?.workbench === u.workbench) { tool.value.discard?.(); u.tool = null }
    u.workbench = null
  }
  function setFolded(v: boolean): void { if (ui.value) ui.value.folded = v }
  const tools = computed(() => MAP_TOOLS.filter((t) => inSpace(t, map.space)))
  const homeSections = computed(() => MAP_HOME_SECTIONS.filter((x) => inSpace(x, map.space)))
  const statusItems = computed(() => MAP_STATUS_ITEMS.filter((x) => inSpace(x, map.space)))
  const canvasLayers = computed(() => MAP_CANVAS_LAYERS.filter((x) => inSpace(x, map.space)))
  return { tools, homeSections, statusItems, canvasLayers, tool, workbench, detailKind, detail, toolBlocker, startTool, exitTool, openWorkbench, closeWorkbench, setFolded }
}
