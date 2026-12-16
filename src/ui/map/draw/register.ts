// UNIT 4 画图 / 网格 / 测距往外壳登记（执行文档 P8-U4_画图网格测距 §5）：外壳不改，只往 UNIT 0 留好的登记表里加。
//   顶栏② 三个工具（都要先有底图）· 底部两个工作台 · 画布四层（物件层画法、网格拉手、测距尺、画图编辑器；后登记的先被点中）
//   · 左下比例 · 左栏「要素」标签的物件层行 + 两个镜片。数据都在 stores/map.ts 与 core/map/*。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { GRID_TYPES, scaleShort } from '../../../core/map/grid'
import { MAP_CANVAS_LAYERS, MAP_STATUS_ITEMS, MAP_TOOLS, MAP_WORKBENCHES } from '../shell'
import { MAP_LENSES, MAP_OBJECT_ROWS } from '../features/object-rows'
import DrawBench from './DrawBench.vue'
import DrawPill from './DrawPill.vue'
import GridPill from './GridPill.vue'
import RulerPill from './RulerPill.vue'
import DisplayStatus from './DisplayStatus.vue'
import { draw, drawControls, drawHint } from './state'
import { preview } from './objects-layer'
import GridBench from './GridBench.vue'
import ScaleStatus from './ScaleStatus.vue'
import { mountObjects } from './objects-layer'
import { mountGridHandles } from './grid-handles'
import { mountRuler } from './ruler'
import { mountEditor } from './editor'

// 进工具后的药丸控制条、半成品判断、Esc 阶梯（P8-3 A2，设计 v5 D03 / D03-0）
MAP_TOOLS.push(
  {
    id: 'draw', label: '画图', icon: 'pencil-simple', needsImage: true, workbench: 'draw', pill: markRaw(DrawPill),
    liveHint: () => drawHint(!!useMapStore().gridOn),
    pillKey: () => (draw.busy ? 'busy' : 'idle'),
    pending: () => (draw.busy ? {
      title: '有未完成的绘制',
      message: `你正在画的这一笔还没有完成（此前画完的形状都已自动保存）。现在离开会丢弃还没画完的 ${draw.points} 个点，且无法找回。`,
      leave: '放弃未完成部分并{verb}', stay: '继续编辑',
    } : null),
    discard: () => drawControls.cancel(),
    escape: () => { if (!draw.busy) return false; drawControls.cancel(); return true },
  },
  {
    id: 'grid', label: '网格', icon: 'grid-four', needsImage: true, workbench: 'grid', pill: markRaw(GridPill),
    pending: () => (useMapStore().gridDirty ? {
      title: '网格调整还没应用',
      message: '你调整的网格还没有应用。现在离开会回到调整前的网格，这次的调整不会保存。',
      leave: '放弃调整并{verb}', stay: '继续校准',
    } : null),
    discard: () => useMapStore().discardGrid(),
  },
  {
    id: 'ruler', label: '测距', icon: 'ruler', needsImage: true, hint: '点画布开始量；单击加折点，双击结束', readOnlyOk: true, pill: markRaw(RulerPill),
    liveHint: () => (preview.ruler.length ? null : '点画布开始量；单击加折点，双击结束'),
  },
)
MAP_WORKBENCHES.push(
  { id: 'draw', label: '画图', icon: 'pencil-simple', component: markRaw(DrawBench) },
  { id: 'grid', label: '网格校准', icon: 'grid-four', component: markRaw(GridBench) },
)
MAP_CANVAS_LAYERS.push(
  { id: 'objects', mount: mountObjects },
  { id: 'grid-handles', mount: mountGridHandles },
  { id: 'ruler', mount: mountRuler },
  { id: 'draw-editor', mount: mountEditor },
)
// 左下视图胶囊（设计 v5 D01）：「0.65× │ [#] 5尺/格 │ [☰ 显示]」
MAP_STATUS_ITEMS.push({ id: 'scale', component: markRaw(ScaleStatus) }, { id: 'display', component: markRaw(DisplayStatus) })

MAP_OBJECT_ROWS.push(
  { id: 'grid', icon: 'grid-four', label: () => { const g = useMapStore().gridOn; return g ? `网格 · ${GRID_TYPES.find((t) => t.type === g.type)?.label ?? ''} ${scaleShort(g) ?? ''}`.trim() : null } },
  { id: 'walls', icon: 'wall', label: () => { const n = useMapStore().walls.length; return n ? `墙与门 (${n})` : null } },
  { id: 'templates', icon: 'circle', label: () => { const n = useMapStore().templates.length; return n ? `范围模板 (${n})` : null } },
)
// 驾驶员 12-13 第 7 条：仅地理 = 物件层全隐、要素层照常；战术格子 = 物件层全显、要素层全隐
// 排在「纯净」前面（骨架 §7.4：跑团默认 / 仅地理 / 战术格子 / 纯净）
MAP_LENSES.splice(Math.max(0, MAP_LENSES.findIndex((l) => l.name === '纯净')), 0,
  { name: '仅地理', hidden: (_layers, objects) => [...objects] },
  { name: '战术格子', hidden: (layers) => layers.map((l) => l.id) },
)
