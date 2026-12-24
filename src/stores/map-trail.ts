// 选中什么、‹ 退到哪（稿 §5.1.10）：‹ 只倒着走在右栏里点名字走过的路；从画布、左栏、搜索、附近点进来的，‹ 直接回附近。
//   只在内存里，不进存档。走到别的地图上也记着，退的时候先开回原来那张图、那一层。
import { computed, ref, type ComputedRef } from 'vue'

export interface Selected { kind: string; id: string; scene: string }
/** top = 走开时内容滚到哪。 */
export interface Step extends Selected { level: string | null; top: number }
export interface TrailDeps {
  ui: ComputedRef<{ selected: Selected | null } | null>
  scene: ComputedRef<string | null>
  level: ComputedRef<string | null>
  exists: (scene: string) => boolean
  open: (scene: string) => void
  openLevel: (level: string) => void
  /** 正在画的东西没收完：先问，答应了再跑一遍 run（返回 false = 现在不能做）。 */
  gated: (run: () => void) => boolean
  /** 选了别的、取消选择时，选一批的状态跟着清。 */
  changed: () => void
}

export function useTrail(d: TrailDeps) {
  const detailHistory = ref<Step[]>([])
  /** 右栏内容现在滚到哪（右栏写它；退回来时按它停住）。 */
  const paneTop = ref(0)
  /** 选中的东西（只认当前这张图上的）。 */
  const selected = computed(() => { const s = d.ui.value?.selected; return s && s.scene === d.scene.value ? s : null })
  const here = (): Step | null => { const s = selected.value; return s && s.kind !== 'party' ? { ...s, level: d.level.value, top: paneTop.value } : null }
  function put(kind: string, id: string, from: Step | null, trail: boolean): void {
    const u = d.ui.value, scene = d.scene.value
    if (!u || !scene) return
    d.changed()
    if (from && (from.kind !== kind || from.id !== id || from.scene !== scene)) detailHistory.value = [...detailHistory.value, from]
    else if (!trail) detailHistory.value = []
    paneTop.value = 0
    u.selected = { kind, id, scene }
  }
  /** from = 'pane'：在右栏里点名字走过去的，‹ 能退回来；别处来的，走过的路清掉。 */
  function select(kind: string, id: string, from?: 'pane'): void { put(kind, id, from ? here() : null, !!from) }
  /** 选中另一张图上的东西：先开那张图。 */
  function selectIn(scene: string, kind: string, id: string, from?: 'pane'): void {
    const last = from ? here() : null
    if (scene !== d.scene.value) { if (!d.gated(() => selectIn(scene, kind, id, from))) return; d.open(scene) }
    put(kind, id, last, !!from)
  }
  function clearSelection(): void {
    d.changed()
    detailHistory.value = []
    paneTop.value = 0
    if (d.ui.value) d.ui.value.selected = null
  }
  /** ‹：退一步；没有可退的就回附近。路上那张图已经删了的跳过去。 */
  function previousDetail(): void {
    const path = [...detailHistory.value]
    let to = path.pop()
    while (to && !d.exists(to.scene)) to = path.pop()
    if (!to || !d.ui.value) { clearSelection(); return }
    if ((to.scene !== d.scene.value || (to.level && to.level !== d.level.value)) && !d.gated(previousDetail)) return
    if (to.scene !== d.scene.value) d.open(to.scene)
    if (to.level && to.level !== d.level.value) d.openLevel(to.level)
    d.changed()
    detailHistory.value = path
    paneTop.value = to.top
    d.ui.value.selected = { kind: to.kind, id: to.id, scene: to.scene }
  }
  /** 对象换了编号（换文件、分离图层）：走过的路跟着换。 */
  const refix = (fix: (id: string) => string): void => { detailHistory.value = detailHistory.value.map((x) => ({ ...x, id: fix(x.id) })) }
  return { selected, detailHistory, paneTop, select, selectIn, clearSelection, previousDetail, refix }
}
