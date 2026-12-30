// [迷雾] 工具的状态和动作（6C-3 §5）：揭开 / 遮盖、画笔 / 方框 / 套索 / 按格、整层三个按钮。改的就是走路探开的那一份。
import { defineStore } from 'pinia'
import { computed, ref, shallowRef, watch } from 'vue'
import { useMapStore } from '../../stores/map'
import { useMapExploredStore } from '../../stores/map-explored'
import { useToastStore } from '../../stores/toast'
import { askConfirm } from '../kit/confirm'
import { MAP_FLAG } from '../../core/map/data'
import { strokePolygons } from '../../core/map/explored'
import type { StrokeShape } from '../../core/map/vendor/atlas-lighting/app/tools/shapeStroke'
import type { ExploredEditMode } from '../../core/map/vendor/atlas-lighting/app/lighting/exploredEdits'
import { cellAt, cellCorners, type Pt } from '../../core/map/grid'
import { useMapTools } from './tools'

export type FogShape = 'brush' | 'rectangle' | 'lasso' | 'cells'
export const FOG_SHAPES: ReadonlyArray<{ v: FogShape; label: string }> = [{ v: 'brush', label: '画笔' }, { v: 'rectangle', label: '方框' }, { v: 'lasso', label: '套索' }, { v: 'cells', label: '按格' }]

export const useFogTool = defineStore('map-fog-tool', () => {
  const map = useMapStore(), explored = useMapExploredStore(), toast = useToastStore(), tools = useMapTools()
  const active = computed(() => tools.active === 'fog')
  const mode = ref<ExploredEditMode>('reveal'), shape = ref<FogShape>('brush')
  /** 画笔直径按格算。 */
  const size = ref(2)
  /** 正拖着的这一笔盖住哪些地方（画预览用）。 */
  const preview = shallowRef<{ mode: ExploredEditMode; polygons: Pt[][] } | null>(null)
  const grid = computed(() => map.gridOn)
  const radius = computed(() => (size.value * Number((map.current as { grid?: { size?: number } } | null)?.grid?.size ?? 100)) / 2)
  const shapes = computed(() => FOG_SHAPES.filter((s) => s.v !== 'cells' || !!grid.value)) // 没网格的图不出“按格”
  watch(shapes, (list) => { if (!list.some((s) => s.v === shape.value)) shape.value = 'brush' })

  watch(active, (on) => { explored.editing = on; if (!on) preview.value = null }, { immediate: true, flush: 'sync' })
  /** 第一次在没开迷雾的图上动手：打开它，说一声。 */
  async function ensureFog(): Promise<void> {
    const flags = (map.current as { flags?: Record<string, { fog?: boolean }> } | null)?.flags?.[MAP_FLAG]
    if (flags?.fog === true || (flags?.fog === undefined && map.fogDefault)) return
    await map.setFogFlags({ fog: true })
    toast.push('info', '已打开这张图的迷雾')
  }

  const of = (m: ExploredEditMode, alt: boolean): ExploredEditMode => (alt ? (m === 'reveal' ? 'forget' : 'reveal') : m)
  /** 这一笔的形状 → 预览 / 要写的东西。 */
  function areaOf(points: readonly Pt[]): { polygons: Pt[][]; what: StrokeShape | { cells: Pt[][] } } | null {
    if (!points.length) return null
    const g = grid.value
    if (shape.value === 'cells' && g) {
      const seen = new Map<string, Pt[]>()
      // 沿拖过的线取点，跨过的格子一格不漏
      for (let i = 0; i < points.length; i++) {
        const a = points[Math.max(0, i - 1)]!, b = points[i]!, n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (g.size / 3)))
        for (let k = 0; k <= n; k++) { const c = cellAt(g, { x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }); seen.set(`${c.i},${c.j}`, cellCorners(g, c)) }
      }
      const cells = [...seen.values()]
      return { polygons: cells, what: { cells } }
    }
    const a = points[0]!, b = points.at(-1)!
    const what: StrokeShape = shape.value === 'rectangle' ? { type: 'rectangle', x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) }
      : shape.value === 'lasso' ? { type: 'lasso', points: [...points] } : { type: 'brush', points: [...points], brushRadius: radius.value }
    return { polygons: strokePolygons(what), what }
  }
  function draw(points: readonly Pt[], alt: boolean): void {
    const got = areaOf(points)
    preview.value = got ? { mode: of(mode.value, alt), polygons: got.polygons } : null
  }
  async function commit(points: readonly Pt[], alt: boolean): Promise<void> {
    const got = areaOf(points), m = of(mode.value, alt)
    preview.value = null
    if (!got) return
    await ensureFog()
    await explored.stroke('cells' in got.what ? { mode: m, cells: got.what.cells } : { mode: m, area: got.what })
  }
  async function whole(kind: 'reveal' | 'forget' | 'reset'): Promise<void> {
    const text = { reveal: ['全部揭开', '整层都算探过。可以撤销。'], forget: ['全部遮住', '整层的探索记录清掉（眼前看得见的仍然看得见）。可以撤销。'], reset: ['重置探索', '清掉记忆，只按现在看得见的重新记。可以撤销。'] }[kind]!
    if (!await askConfirm({ title: text[0]!, message: text[1]!, confirmLabel: text[0]!, danger: kind !== 'reveal' })) return
    await ensureFog()
    if (kind === 'reset') await explored.reset()
    else await explored.stroke({ mode: kind, area: 'everything' })
  }
  return { active, mode, shape, shapes, size, preview, radius, draw, commit, whole }
})
