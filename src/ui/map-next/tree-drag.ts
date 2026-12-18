// 树里拖动整理（设计 P8-4 A2）：左栏树和地图管理树共用这一份拖动引擎，只认行上的 data-row-* 属性；
//   拖地图 / 地图集 / 楼层。小动作（同级调顺序、楼层调顺序、无子图跨集）松手即写；大动作（带子图跨集、搬层）只负责打开确认窗。
//   0 卡死兜底：pointerup / pointercancel / blur / Esc / 切页（visibilitychange）/ 卸载 / 越出树外 / 校验失败，全部清零并原位恢复。
//   触屏不拖（走 [⋯] 整理菜单等价操作）；只读窗口不拖。
import { onBeforeUnmount, ref, type Ref } from 'vue'
import type { SceneData } from '../../core/map/data'
import { descendantsOf, type SortMode } from '../../core/map/tree'
import { useToastStore } from '../../stores/toast'
import { halfOf, planAtlasDrop, planDrop, planLevelDrop, zoneOf, type AtlasDropPlan, type DropPlan, type DropTarget, type LevelDropPlan, type LevelTarget, type Zone } from './drop-plan'
import type { SpaceOps } from './space-ops'
import { LOOSE_ID } from './tree-model'

export type DragSource =
  | { kind: 'scene'; id: string; name: string; atlas: string; kids: number }
  | { kind: 'atlas'; id: string; name: string }
  | { kind: 'level'; scene: string; id: string; name: string }
type AnyPlan = DropPlan | AtlasDropPlan | LevelDropPlan

export interface DragState {
  src: DragSource
  x: number; y: number; gw: number; gh: number; dx: number; dy: number; icon: string
  over: { key: string; zone: Zone } | null
  plan: AnyPlan | null
  live: boolean
}

export interface TreeDragCfg {
  root: Ref<HTMLElement | null>
  ops: SpaceOps
  shelf: boolean
  scenesOf: (atlas: string) => readonly SceneData[]
  atlases: () => ReadonlyArray<{ id: string; name: string }>
  searching: () => boolean
  sceneName: (id: string) => string
  levelsOf: (scene: string) => ReadonlyArray<{ id: string; name: string }>
  /** 拖动落成后要把新位置露出来（左栏展开上级 / 目标集）。 */
  reveal?: (atlas: string, parent: string | null) => void
  /** 悬停 600ms 自动展开折叠的目标（图 / 集）。 */
  autoOpen?: (kind: 'scene' | 'atlas', id: string, atlas: string) => void
  /** 带子图跨集 / 搬层：只打开确认窗，不直接写。 */
  openMoveAtlas: (scene: string, targetAtlas: string) => void
  openMoveLevel?: (scene: string, level: string, targetScene: string) => void
  orderLevels?: (scene: string, ids: string[]) => Promise<void>
}

const touch = (e: PointerEvent): boolean => e.pointerType === 'touch'

export function useTreeDrag(cfg: TreeDragCfg) {
  const toast = useToastStore()
  const drag = ref<DragState | null>(null)
  let start: { x: number; y: number } | null = null
  let hoverTimer: ReturnType<typeof setTimeout> | undefined
  let hoverKey = ''

  function reset(): void {
    clearTimeout(hoverTimer); hoverKey = ''; start = null; drag.value = null
    window.removeEventListener('pointermove', onMove, true); window.removeEventListener('pointerup', onUp, true); window.removeEventListener('pointercancel', reset, true)
    window.removeEventListener('blur', reset); window.removeEventListener('keydown', onKey, true); document.removeEventListener('visibilitychange', reset)
  }
  function onKey(e: KeyboardEvent): void { if (e.key === 'Escape') { e.stopPropagation(); reset() } }
  function begin(e: PointerEvent, src: DragSource, icon: string): void {
    if (touch(e) || e.button !== 0 || cfg.ops.readOnly.value || drag.value) return
    e.preventDefault()
    start = { x: e.clientX, y: e.clientY }
    const rowEl = (e.currentTarget as HTMLElement).closest<HTMLElement>('[data-row-key]')
    const box = rowEl?.getBoundingClientRect()
    drag.value = { src, x: e.clientX, y: e.clientY, gw: Math.min(box?.width ?? 200, 340), gh: box?.height ?? 32, dx: box ? e.clientX - box.left : 12, dy: box ? e.clientY - box.top : 12, icon, over: null, plan: null, live: false }
    window.addEventListener('pointermove', onMove, true); window.addEventListener('pointerup', onUp, true); window.addEventListener('pointercancel', reset, true)
    window.addEventListener('blur', reset); window.addEventListener('keydown', onKey, true); document.addEventListener('visibilitychange', reset)
  }
  const beginScene = (e: PointerEvent, r: { id: string; name: string; atlas: string }, icon = 'map-trifold'): void => begin(e, { kind: 'scene', id: r.id, name: r.name, atlas: r.atlas, kids: descendantsOf(cfg.scenesOf(r.atlas), r.id).size }, icon)
  const beginAtlas = (e: PointerEvent, r: { id: string; name: string }): void => begin(e, { kind: 'atlas', id: r.id, name: r.name }, 'folder-simple')
  const beginLevel = (e: PointerEvent, r: { id: string; scene: string; name: string }): void => begin(e, { kind: 'level', scene: r.scene, id: r.id, name: r.name }, 'stack')

  function plan(d: DragState, el: HTMLElement, e: PointerEvent): { zone: Zone; plan: AnyPlan } {
    const kind = el.dataset.rowKind, id = el.dataset.rowId!, atlas = el.dataset.rowAtlas ?? ''
    const rect = el.getBoundingClientRect()
    const off = e.clientY - rect.top
    const order: SortMode = cfg.ops.order.value
    const searching = cfg.searching()
    const src = d.src
    if (src.kind === 'scene') {
      if (kind === 'level') return { zone: 'into', plan: { ok: false, why: '地图要拖到地图或集名上' } }
      const target: DropTarget = kind === 'scene' ? { kind: 'scene', id, atlas } : { kind: 'atlas', id: atlas }
      const zone: Zone = kind === 'scene' ? zoneOf(off, rect.height) : 'into'
      return { zone, plan: planDrop({ dragId: src.id, dragAtlas: src.atlas, scenesOf: cfg.scenesOf, order, searching }, target, zone) }
    }
    if (src.kind === 'atlas') {
      if (kind !== 'atlas') return { zone: 'into', plan: { ok: false, why: '地图集只能放在别的地图集之前或之后' } }
      const half = halfOf(off, rect.height)
      return { zone: half, plan: planAtlasDrop({ dragId: src.id, atlases: cfg.atlases(), order, searching }, id, half) }
    }
    const t: LevelTarget = kind === 'level' ? { kind: 'level', scene: el.dataset.rowScene ?? '', id } : kind === 'scene' ? { kind: 'scene', id } : { kind: 'atlas', id }
    const zone: Zone = kind === 'level' ? halfOf(off, rect.height) : 'into'
    return { zone, plan: planLevelDrop({ scene: src.scene, level: src.id, sceneName: cfg.sceneName(src.scene), levelName: src.name, levels: cfg.levelsOf(src.scene), nameOf: cfg.sceneName }, t, zone) }
  }

  function onMove(e: PointerEvent): void {
    const d = drag.value
    if (!d || !start) return
    if (!d.live && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 4) return
    d.live = true; d.x = e.clientX; d.y = e.clientY
    autoScroll(e.clientY)
    const scope = cfg.root.value?.getRootNode() as Document | ShadowRoot | undefined // 插件在 Shadow DOM 里：必须用自己的根节点找命中元素
    const el = scope?.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-row-key]')
    if (!el || !cfg.root.value?.contains(el)) { d.over = null; d.plan = null; clearTimeout(hoverTimer); hoverKey = ''; return }
    const { zone, plan: p } = plan(d, el, e)
    d.over = { key: el.dataset.rowKey!, zone }; d.plan = p
    const key = `${el.dataset.rowKey}:${zone === 'into'}`
    if (key !== hoverKey) {
      hoverKey = key; clearTimeout(hoverTimer)
      const kind = el.dataset.rowKind
      const closed = kind === 'scene' ? el.dataset.rowOpen === 'false' && el.dataset.rowExpandable === 'true' : kind === 'atlas' && el.dataset.rowOpen === 'false'
      if (closed && zone === 'into' && (kind === 'scene' || kind === 'atlas')) hoverTimer = setTimeout(() => cfg.autoOpen?.(kind, el.dataset.rowId!, el.dataset.rowAtlas ?? ''), 600)
    }
  }
  function autoScroll(y: number): void {
    const box = cfg.root.value?.parentElement
    if (!box) return
    const r = box.getBoundingClientRect()
    if (y < r.top + 24) box.scrollTop -= 10
    else if (y > r.bottom - 24) box.scrollTop += 10
  }
  async function onUp(): Promise<void> {
    const d = drag.value
    const p = d?.live ? d.plan : null
    reset()
    if (!d || !p || !p.ok) return
    try { await run(d.src, p) } catch (e) { toast.push('error', e instanceof Error ? e.message : String(e)) }
  }
  async function run(src: DragSource, p: Extract<AnyPlan, { ok: true }>): Promise<void> {
    if (src.kind === 'scene' && 'op' in p) {
      if (p.op === 'place') { await cfg.ops.placeScene(src.id, { parent: p.parent, before: p.before }); cfg.reveal?.(src.atlas, p.parent) }
      else if (p.op === 'into') {
        // 手动：放在新上级的子图末尾；按名称：只改上级
        if (cfg.ops.order.value === 'manual') await cfg.ops.placeScene(src.id, { parent: p.parent, before: null }); else await cfg.ops.setParent(src.id, p.parent)
        cfg.reveal?.(src.atlas, p.parent)
      } else if (p.op === 'atlas') {
        // 有子图要问清楚子图去哪（A6 确认窗）；没有子图直接移 + 提示条 [撤销]
        if (p.withChildren > 0) cfg.openMoveAtlas(src.id, p.atlas)
        else { await cfg.ops.moveToAtlas(src.id, p.atlas, true); cfg.reveal?.(p.atlas, null) }
      }
      return
    }
    if (src.kind === 'atlas' && 'before' in p) { await cfg.ops.placeAtlas(src.id, p.before); return }
    if (src.kind === 'level' && 'op' in p) {
      if (p.op === 'order') await cfg.orderLevels?.(src.scene, p.order)
      else if (p.op === 'move') cfg.openMoveLevel?.(src.scene, src.id, p.scene)
    }
  }
  onBeforeUnmount(reset)

  /** 拖动时目标行的外观：上 / 下横线、整行高亮；放不了的（含 soft）不画。 */
  function dropClass(key: string): string | undefined {
    const d = drag.value
    if (!d?.live || d.over?.key !== key || !d.plan?.ok) return undefined
    const p = d.plan
    if ('op' in p && (p.op === 'atlas' || p.op === 'into' || p.op === 'move')) return 'is-drop-into'
    return `is-drop-${d.over.zone}`
  }
  /** 幽灵胶囊旁的提示：可放 = 放哪（手动顺序的前 / 后、成为子地图）；放不了 = 原因。 */
  function hint(): string {
    const d = drag.value
    if (!d?.live || !d.plan) return ''
    return d.plan.ok ? ('hint' in d.plan ? d.plan.hint : '') : d.plan.why
  }
  const bad = (): boolean => !!drag.value?.live && !!drag.value.plan && !drag.value.plan.ok && !drag.value.plan.soft
  return { drag, beginScene, beginAtlas, beginLevel, dropClass, hint, bad, reset, LOOSE_ID }
}
