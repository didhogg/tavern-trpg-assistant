// UNIT 4 画图 / 网格 / 测距往外壳登记（执行文档 P8-U4_画图网格测距 §5）：外壳不改，只往 UNIT 0 留好的登记表里加。
//   顶栏② 三个工具（都要先有底图）· 底部两个工作台 · 画布四层（物件层画法、网格拉手、测距尺、画图编辑器；后登记的先被点中）
//   · 左下比例 · 左栏「要素」标签的物件层行 + 两个镜片。数据都在 stores/map.ts 与 core/map/*。
import { markRaw } from 'vue'
import { useMapStore } from '../../../stores/map'
import { GRID_TYPES, scaleShort } from '../../../core/map/grid'
import { MAP_CANVAS_LAYERS, MAP_STATUS_ITEMS, MAP_TOOLS, MAP_WORKBENCHES } from '../shell'
import { MAP_LENSES, MAP_OBJECT_ROWS } from '../features/object-rows'
import DrawBench from './DrawBench.vue'
import DrawActions from './DrawActions.vue'
import GridBench from './GridBench.vue'
import ScaleStatus from './ScaleStatus.vue'
import { mountObjects } from './objects-layer'
import { mountGridHandles } from './grid-handles'
import { mountRuler } from './ruler'
import { mountEditor } from './editor'

MAP_TOOLS.push(
  { id: 'draw', label: '画图', icon: 'pencil-simple', needsImage: true, workbench: 'draw' },
  { id: 'grid', label: '网格', icon: 'grid-four', needsImage: true, workbench: 'grid' },
  { id: 'ruler', label: '测距', icon: 'ruler', needsImage: true, hint: '点画布开始量；单击加折点，双击结束', readOnlyOk: true },
)
MAP_WORKBENCHES.push(
  { id: 'draw', label: '画图', icon: 'pencil-simple', component: markRaw(DrawBench), actions: markRaw(DrawActions) },
  { id: 'grid', label: '网格校准', icon: 'grid-four', component: markRaw(GridBench) },
)
MAP_CANVAS_LAYERS.push(
  { id: 'objects', mount: mountObjects },
  { id: 'grid-handles', mount: mountGridHandles },
  { id: 'ruler', mount: mountRuler },
  { id: 'draw-editor', mount: mountEditor },
)
MAP_STATUS_ITEMS.push({ id: 'scale', component: markRaw(ScaleStatus) })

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
