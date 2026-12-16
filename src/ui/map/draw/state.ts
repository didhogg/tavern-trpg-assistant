// 画图工作台的界面态（UNIT 4，骨架 §7.5.1）：选了哪种要素、哪种画法、吸附开关、门态、模板大小、正在改哪件东西。
// 只在本机内存里（切页面还在；刷新后回到默认），不进存档；种类 / 画法都是登记表，界面照表画。
import { reactive } from 'vue'
import type { LayerKind } from '../../../core/map/layers'
import type { DoorState, DoorType, TemplateShape } from '../../../core/map/objects'

export type DrawKindId = 'place' | 'region' | 'road' | 'river' | 'terrain' | 'wall' | 'door' | 'secret' | 'template'
export type DrawMode = 'polygon' | 'rect' | 'circle' | 'free' | 'line' | 'single' | 'chain'
export interface DrawKind {
  id: DrawKindId; label: string; icon: string; group: 'geo' | 'tactic'
  /** 画出来进哪种要素层（墙门 / 模板没有 = 存进场景）。 */
  layer?: LayerKind
  door?: DoorType
  /** 下栏的画法按钮（第一个 = 默认）。 */
  modes: readonly { id: DrawMode; label: string; icon: string }[]
}
const AREA_MODES = [
  { id: 'polygon', label: '多边形打点', icon: 'polygon' },
  { id: 'rect', label: '矩形', icon: 'square' },
  { id: 'circle', label: '圆形', icon: 'circle' },
  { id: 'free', label: '徒手', icon: 'scribble' },
] as const
const LINE_MODES = [
  { id: 'line', label: '折线打点', icon: 'line-segments' },
  { id: 'free', label: '徒手线', icon: 'scribble' },
] as const
const WALL_MODES = [
  { id: 'single', label: '单段绘制', icon: 'minus' },
  { id: 'chain', label: '连续折线', icon: 'line-segments' },
] as const
/** 画图工作台两行按钮（骨架 §7.5.1：地理要素 / 战术要素）。 */
export const DRAW_KINDS: readonly DrawKind[] = [
  { id: 'place', label: '图钉', icon: 'map-pin', group: 'geo', layer: 'place', modes: [] },
  { id: 'region', label: '区块', icon: 'squares-four', group: 'geo', layer: 'region', modes: AREA_MODES },
  { id: 'road', label: '道路', icon: 'git-branch', group: 'geo', layer: 'road', modes: LINE_MODES },
  { id: 'river', label: '河川', icon: 'waves', group: 'geo', layer: 'river', modes: LINE_MODES },
  { id: 'terrain', label: '地势', icon: 'mountains', group: 'geo', layer: 'terrain', modes: AREA_MODES },
  { id: 'wall', label: '实墙', icon: 'wall', group: 'tactic', door: 0, modes: WALL_MODES },
  { id: 'door', label: '门', icon: 'door', group: 'tactic', door: 1, modes: WALL_MODES },
  { id: 'secret', label: '暗门', icon: 'eye-slash', group: 'tactic', door: 2, modes: WALL_MODES },
  { id: 'template', label: '范围模板', icon: 'circle', group: 'tactic', modes: [] },
]
export const drawKind = (id: DrawKindId): DrawKind => DRAW_KINDS.find((k) => k.id === id)!

/** 正在改的东西：要素（键 = 图层编号/要素编号）、墙、模板。 */
export type DrawSelection = { type: 'feature'; key: string } | { type: 'wall' | 'template'; id: string }

export const draw = reactive({
  kind: 'region' as DrawKindId,
  /** 每种要素上次用的画法。 */
  modes: {} as Partial<Record<DrawKindId, DrawMode>>,
  snap: { grid: true, vertex: true, edge: true },
  /** 门 / 暗门画出来的门态（官方 ds）。 */
  ds: 0 as DoorState,
  template: { type: 'circle' as TemplateShape['type'], size: 20 },
  /** 画图钉用的分类（「图层编号|分类编号」；空 = 自定图钉）。 */
  category: '',
  /** 画道路 / 河川用的类型（道路层 type 字段原样；空 = 不写）。 */
  roadType: '',
  /** 选中正在改的墙 / 模板（要素的选中走地图 store 的 selected）。 */
  object: null as { type: 'wall' | 'template'; id: string } | null,
  /** 正在画一笔（打了第一个点还没完成）。 */
  busy: false,
  /** 这一笔已经点了几个点（药丸提示「已点 N 处」、半成品确认「丢掉 N 个点」）。 */
  points: 0,
  /** 这一笔现在能不能直接完成（折线 ≥2 点、多边形 ≥3 点）。 */
  canFinish: false,
})
/** 画布上的画图编辑器挂上时填进来（editor.ts）：药丸的 [取消本笔] / [完成本笔]、Esc、半成品保护都走这里。 */
export const drawControls = { cancel: (): void => {}, finish: (): void => {} }
/** 当前种类 / 画法下的操作提示（药丸下面那一行）。 */
export function drawHint(gridOk: boolean): string {
  const k = drawKind(draw.kind), mode = modeOf(k)
  if (k.id === 'place') return '单击放图钉；拖动已有图钉改位置'
  if (k.id === 'template') return gridOk ? (draw.template.type === 'circle' ? '单击放圆心' : '单击定起点，再单击定方向') : '范围模板按网格的尺寸算：先在 [网格] 校准'
  if (mode === 'free') return '按住拖动画，松手完成；按住空格拖地图'
  if (mode === 'rect' || mode === 'circle') return '单击起点，再单击终点'
  if (mode === 'single') return '单击两点画一段'
  if (draw.busy) return `已点 ${draw.points} 处 · 双击或回车${k.layer === 'road' || k.layer === 'river' || k.group === 'tactic' ? '结束' : '闭合'} · Backspace 退一点 · 按住空格拖图`
  return '单击打点、双击结束；按住空格拖地图不断笔，Backspace 撤上一点'
}
export const modeOf = (k: DrawKind): DrawMode | null => draw.modes[k.id] ?? k.modes[0]?.id ?? null
