// 地图页外壳的登记表（UNIT 0，执行文档 P8-U0_外壳补完 §3）：外壳只按这些表画位置，后面每个 UNIT 只登记、不改外壳。
// 左栏标签表在 panels.ts。工具 / 工作台 / 选中的开关都写进本机界面态（stores/map-view.ts 的 ui），切页面、关窗口再回来都在。
import { computed, reactive, type Component } from 'vue'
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
}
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
export interface MapDetailAction { id: string; label: string; run: (id: string) => void; disabled?: (id: string) => string | null }
/** 详情的标签页（组件收到 props.id）。 */
export interface MapDetailTab { id: string; label: string; component: Component; when?: (id: string) => boolean }
/** 一种可以选中的东西（地点、区域、道路、棋子、行程站……）。名称 / 所在由登记它的 UNIT 从 store 取，外壳不算。 */
export interface MapDetailKind {
  kind: string
  icon: string
  resolve: (id: string) => { name: string; where?: string } | null
  actions?: MapDetailAction[]
  tabs?: MapDetailTab[]
}
/** 右栏默认态的一节 / 左下胶囊的一项。 */
export interface MapSlot { id: string; component: Component }

export const MAP_TOOLS = reactive<MapTool[]>([])
export const MAP_WORKBENCHES = reactive<MapWorkbench[]>([])
export const MAP_DETAIL_KINDS = reactive<MapDetailKind[]>([])
export const MAP_HOME_SECTIONS = reactive<MapSlot[]>([{ id: 'position', component: MapPositionCard }])
export const MAP_STATUS_ITEMS = reactive<MapSlot[]>([])

// 测试用假登记：只在 e2e 的专用构建里打开（正式包里常量为假，整段删掉）
if (__MAP_SHELL_FIXTURE__) registerShellFixture({ tools: MAP_TOOLS, workbenches: MAP_WORKBENCHES, kinds: MAP_DETAIL_KINDS, status: MAP_STATUS_ITEMS })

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
    u.picking = false
    u.tool = id
    u.workbench = t.workbench ?? null
    u.folded = false
  }
  function exitTool(): void {
    const u = ui.value
    if (!u) return
    if (u.tool && u.workbench === tool.value?.workbench) u.workbench = null
    u.tool = null
  }
  /** 直接打开工作台（不经过工具，例：批量清单）。 */
  function openWorkbench(id: string): void { const u = ui.value; if (u && MAP_WORKBENCHES.some((w) => w.id === id)) { u.workbench = id; u.folded = false } }
  /** 关工作台；它是某个工具开的 = 一起退出工具。 */
  function closeWorkbench(): void {
    const u = ui.value
    if (!u) return
    if (u.tool && tool.value?.workbench === u.workbench) u.tool = null
    u.workbench = null
  }
  function setFolded(v: boolean): void { if (ui.value) ui.value.folded = v }
  return { tool, workbench, detailKind, detail, toolBlocker, startTool, exitTool, openWorkbench, closeWorkbench, setFolded }
}
