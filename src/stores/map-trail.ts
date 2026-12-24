// 选中什么、‹ 退到哪（稿 §5.1.10）：‹ 只倒着走在右栏里点名字走过的路；从画布、左栏、搜索、附近点进来的，‹ 直接回附近。
//   右栏和画布永远是同一张地图（驾驶员 2026-12-24），所以这条路只在眼前这张图里，换图就清掉；换过楼层的，退的时候换回来。只在内存里，不进存档。
import { computed, ref, type ComputedRef } from 'vue'

export interface Selected { kind: string; id: string; scene: string }
/** top = 走开时内容滚到哪。 */
export interface Step { kind: string; id: string; level: string | null; top: number }
export interface TrailDeps {
  ui: ComputedRef<{ selected: Selected | null } | null>
  scene: ComputedRef<string | null>
  level: ComputedRef<string | null>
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
  const here = (): Step | null => { const s = selected.value; return s && s.kind !== 'party' ? { kind: s.kind, id: s.id, level: d.level.value, top: paneTop.value } : null }
  /** 换到那一层；正在画的没收完就先问，答应了从头再来一遍。 */
  const toLevel = (level: string | null | undefined, again: () => void): boolean => { if (!level || level === d.level.value) return true; if (!d.gated(again)) return false; d.openLevel(level); return true }
  /** from = 'pane'：在右栏里点名字走过去的，‹ 能退回来；别处来的，走过的路清掉。level = 它写明在哪一层楼。 */
  function select(kind: string, id: string, from?: 'pane', level?: string | null): void {
    const u = d.ui.value, scene = d.scene.value, last = from ? here() : null
    if (!u || !scene || !toLevel(level, () => select(kind, id, from, level))) return
    d.changed()
    if (last && (last.kind !== kind || last.id !== id)) detailHistory.value = [...detailHistory.value, last]
    else if (!from) detailHistory.value = []
    paneTop.value = 0
    u.selected = { kind, id, scene }
  }
  function clearSelection(): void {
    d.changed()
    detailHistory.value = []
    paneTop.value = 0
    if (d.ui.value) d.ui.value.selected = null
  }
  /** ‹：退一步；没有可退的就回附近。 */
  function previousDetail(): void {
    const to = detailHistory.value.at(-1), scene = d.scene.value
    if (!to || !d.ui.value || !scene) { clearSelection(); return }
    if (!toLevel(to.level, previousDetail)) return
    d.changed()
    detailHistory.value = detailHistory.value.slice(0, -1)
    paneTop.value = to.top
    d.ui.value.selected = { kind: to.kind, id: to.id, scene }
  }
  /** 对象换了编号（换文件、分离图层）：走过的路跟着换。 */
  const refix = (fix: (id: string) => string): void => { detailHistory.value = detailHistory.value.map((x) => ({ ...x, id: fix(x.id) })) }
  return { selected, detailHistory, paneTop, select, clearSelection, previousDetail, refix }
}
