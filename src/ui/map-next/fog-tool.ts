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
import { useMapSightStore } from '../../stores/map-sight'
import { envPreview } from './env-preview'
import type { ReachSet } from '../../core/map/sight-visibility'

export type FogShape = 'brush' | 'rectangle' | 'lasso' | 'cells'
export const FOG_MODES = [{ v: 'reveal', label: '揭开', icon: 'eye' }, { v: 'forget', label: '遮盖', icon: 'eye-slash' }] as const
export const FOG_SHAPES: ReadonlyArray<{ v: FogShape; label: string }> = [{ v: 'brush', label: '画笔' }, { v: 'rectangle', label: '方框' }, { v: 'lasso', label: '套索' }, { v: 'cells', label: '按格' }]

export const useFogTool = defineStore('map-fog-tool', () => {
  const map = useMapStore(), explored = useMapExploredStore(), toast = useToastStore(), tools = useMapTools(), sight = useMapSightStore()
  const active = computed(() => tools.active === 'fog')
  const mode = ref<ExploredEditMode>('reveal'), shape = ref<FogShape>('brush')
  /** 画笔直径：校准过按格，没校准按图宽的百分比。各记各的。 */
  const cells = ref(2), share = ref(5)
  const size = computed({ get: () => (map.gridOn ? cells.value : share.value), set: (v: number) => { if (map.gridOn) cells.value = v; else share.value = v } })
  const sizeText = computed(() => (map.gridOn ? `${size.value} 格` : `${size.value}% 图宽`))
  const sizeRange = computed(() => (map.gridOn ? { min: 0.5, max: 12, step: 0.5 } : { min: 1, max: 30, step: 1 }))
  /** 正拖着的这一笔盖住哪些地方（画预览用）。 */
  const preview = shallowRef<{ mode: ExploredEditMode; polygons: Pt[][] } | null>(null)
  const grid = computed(() => map.gridOn)
  const radius = computed(() => (!map.gridOn ? ((sight.facts?.width ?? 0) * size.value) / 100 : size.value * Number((map.current as { grid?: { size?: number } } | null)?.grid?.size ?? 100)) / 2)
  const shapes = computed(() => FOG_SHAPES.map((s) => ({ ...s, off: s.v === 'cells' && !grid.value }))) // 没校准网格：“按格”变灰，旁边给 [去校准]，和画图的吸附一样
  watch(shapes, (list) => { if (list.some((s) => s.v === shape.value && s.off)) shape.value = 'brush' })

  watch(active, (on) => { explored.editing = on; if (!on) preview.value = null }, { immediate: true, flush: 'sync' })
  /** 第一次在没开迷雾的图上动手：打开它，说一声。 */
  async function ensureFog(): Promise<void> {
    if (map.fogNow) return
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

  // ───── 看多远：改过的记在这张图上，没改过按默认算、不写进存档 ─────
  const set = computed(() => (map.current as { flags?: Record<string, { reach?: ReachSet }> } | null)?.flags?.[MAP_FLAG]?.reach)
  /** 按什么读数：网格校准过、又写着单位 = 场景单位；不然是图宽的百分比。 */
  const unit = computed(() => (map.gridOn ? String(sight.units ?? '').trim() : ''))
  const unitWord = computed(() => (!unit.value ? '% 图宽' : /^(mi|miles?|英里)$/i.test(unit.value) ? '英里' : /^(km|公里|kilometers?)$/i.test(unit.value) ? '公里' : /^(m|meters?|米)$/i.test(unit.value) ? '米' : '尺'))
  /** max 那一格 = 不限（拖到最右）。 */
  const range = computed(() => { const r = !unit.value ? { min: 1, max: 100, step: 1 } : unitWord.value === '英里' || unitWord.value === '公里' ? { min: 0.5, max: 30, step: 0.5 } : unitWord.value === '米' ? { min: 1.5, max: 150, step: 1.5 } : { min: 5, max: 500, step: 5 }; return { ...r, max: r.max + r.step } })
  const dragged = ref<number | null>(null)
  /** 现在实际看多远（按上面那个单位）；不限 = null。 */
  const distance = computed((): number | null => {
    if (dragged.value !== null) return dragged.value >= range.value.max ? null : dragged.value
    const facts = sight.facts, px = sight.reach?.px
    if (!facts || px === undefined || !Number.isFinite(px)) return null
    return Math.round((unit.value ? (px / facts.cell) * facts.unit : (px / facts.width) * 100) * 10) / 10
  })
  const reachText = computed(() => (distance.value === null ? '不限' : `${distance.value}${unit.value ? ' ' : ''}${unitWord.value}`))
  function dragReach(v: number): void {
    const facts = sight.facts
    dragged.value = v
    envPreview.ring = !facts || v >= range.value.max ? null : unit.value ? (v / facts.unit) * facts.cell : (facts.width * v) / 100
  }
  async function setReach(v: number | undefined): Promise<void> {
    try { await map.setFogFlags({ reach: v === undefined ? undefined : v >= range.value.max ? 'any' : unit.value ? v : `${v}%` }) } finally { dragged.value = null; envPreview.ring = null }
  }
  return { active, mode, shape, shapes, size, sizeText, sizeRange, preview, radius, draw, commit, whole, range, distance, reachText, reachSet: computed(() => set.value !== undefined), dragReach, setReach }
})
