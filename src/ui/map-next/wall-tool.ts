// 墙门工具的状态（P8-6B §3.2）：模式、预设、正在画的那一串、选中的墙。预览只在这里，落定才交给 map-movement 写一次。
import { defineStore } from 'pinia'
import { ref, shallowRef, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { useMapMovementStore } from '../../stores/map-movement'
import { snapToGrid } from '../../core/map/grid'
import { nearestWall, snapToEnd, strokePoints, type Opening, type Pt, type WallPreset } from '../../core/map/wall-edits'
import { endsAt } from '../../core/map/vendor/atlas-lighting/app/pixi/lighting/wallEnds'

export const WALL_MODES = [{ id: 'line', label: '折线' }, { id: 'free', label: '手绘' }, { id: 'cut', label: '抠门窗' }, { id: 'edit', label: '编辑' }] as const
export type WallMode = (typeof WALL_MODES)[number]['id']

export const useWallTool = defineStore('wall-tool', () => {
  const map = useMapStore(), movement = useMapMovementStore()
  const mode = ref<WallMode>('line'), preset = ref<WallPreset>('wall'), opening = ref<Opening>('door'), cells = ref(1)
  const snapEnds = ref(true), continuous = ref(true)
  /** 折线这一链已经落下的点（最后一个是下一段的起点）。 */
  const chain = shallowRef<Pt[]>([])
  const hover = shallowRef<Pt | null>(null), stroke = shallowRef<Pt[]>([])
  const selected = ref<string | null>(null)
  /** 正在拖的拐点。 */
  const drag = shallowRef<{ from: Pt; to: Pt } | null>(null)

  function reset(): void { chain.value = []; hover.value = null; stroke.value = []; selected.value = null; drag.value = null }
  function setMode(m: WallMode): void { reset(); mode.value = m }
  watch(() => [map.current?._id, map.level?._id], reset)

  /** 落点：先吸到已有端点，再看网格吸附；alt = 这一下随便放。zoom = 场景一像素在屏幕上几像素。 */
  function snapped(p: Pt, zoom: number, alt: boolean, grid: boolean): Pt {
    if (alt) return p
    const end = snapEnds.value ? snapToEnd(movement.walls(), p, zoom, chain.value.slice(0, 1)) : null
    const g = map.gridOn
    return end ?? (grid && g ? snapToGrid(g, p, 'vertex') : p)
  }
  let busy = false
  /** 折线点一下。 */
  async function click(p: Pt): Promise<void> {
    if (busy) return
    const from = chain.value.at(-1)
    if (!from) { chain.value = [p]; return }
    if (Math.hypot(p.x - from.x, p.y - from.y) < 2) return
    busy = true
    try { if (await movement.drawWalls([from, p], preset.value)) chain.value = continuous.value ? [...chain.value, p] : [] } finally { busy = false }
  }
  const finish = (): void => { chain.value = []; hover.value = null }
  /** 退一点：这一链画出过墙就撤掉最后一段，否则只放弃起点。 */
  async function back(): Promise<void> {
    if (chain.value.length > 1) await map.undoDraw()
    chain.value = chain.value.slice(0, -1)
  }
  async function strokeEnd(zoom: number): Promise<void> {
    const points = strokePoints(stroke.value, 5 / zoom)
    stroke.value = []
    if (points.length > 1) await movement.drawWalls(points, preset.value)
  }
  /** 离指针最近的墙（屏幕 12 像素内）。 */
  const near = (p: Pt, zoom: number) => nearestWall(movement.walls(), p, 12 / zoom)
  /** 指针下能拖的拐点。 */
  function jointAt(p: Pt, zoom: number): Pt | null {
    const end = snapToEnd(movement.walls(), p, zoom)
    return end && endsAt(end, Object.fromEntries(movement.walls().map((w) => [w._id, { id: w._id, kind: 'wall' as const, type: 'solid' as const, p1: { x: w.c[0]!, y: w.c[1]! }, p2: { x: w.c[2]!, y: w.c[3]! } }]))).length ? end : null
  }
  async function dragEnd(): Promise<void> {
    const d = drag.value
    drag.value = null
    if (d && Math.hypot(d.to.x - d.from.x, d.to.y - d.from.y) >= 1) await movement.moveCorner(d.from, d.to)
  }
  async function removeSelected(): Promise<void> { const id = selected.value; if (id && await movement.removeWall(id)) selected.value = null }

  return { mode, preset, opening, cells, snapEnds, continuous, chain, hover, stroke, selected, drag, reset, setMode, snapped, click, finish, back, strokeEnd, near, jointAt, dragEnd, removeSelected }
})
