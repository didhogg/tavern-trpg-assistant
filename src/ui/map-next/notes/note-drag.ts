// 笔记树拖动整理（P8-5E R2，设计 E02.1，和地图树同一套手感）：行上的 ⋮⋮ 拖，三分区落点（前 / 里 / 后），指示线和提示条；小动作松手即写，大动作只打开确认窗。
//   0 卡死兜底：pointerup / pointercancel / blur / Esc / 切页（visibilitychange）/ 卸载 / 越出树外 / 校验失败，全部清零回原位。触屏不拖（走 ⋯ → 整理位置）；只读窗口不拖。
import { onBeforeUnmount, ref, type Ref } from 'vue'
import { planNoteDrop, type DragSrc, type DropCtx, type DropPlan, type DropRow, type Zone } from '../../../core/map/note-drop'
import { useToastStore } from '../../../stores/toast'

export interface NoteDragState { src: DragSrc; label: string; x: number; y: number; gw: number; gh: number; dx: number; dy: number; over: { key: string; zone: Zone } | null; plan: DropPlan | null; live: boolean }
export interface NoteDragCfg {
  root: Ref<HTMLElement | null>
  readOnly: () => boolean
  ctx: () => DropCtx
  /** 松手：计划可行才调（大动作由调用方开确认窗）。 */
  run: (src: DragSrc, plan: Extract<DropPlan, { ok: true }>) => Promise<void> | void
  /** 悬停 600ms 自动展开折叠的文件夹 / 笔记。 */
  autoOpen?: (kind: 'folder' | 'note', id: string) => void
}
const zoneOf = (off: number, h: number): Zone => (h <= 0 ? 'into' : off / h < 0.25 ? 'before' : off / h > 0.75 ? 'after' : 'into')

export function useNoteDrag(cfg: NoteDragCfg) {
  const toast = useToastStore()
  const drag = ref<NoteDragState | null>(null)
  let start: { x: number; y: number } | null = null
  let hoverTimer: ReturnType<typeof setTimeout> | undefined
  let hoverKey = ''
  function reset(): void {
    clearTimeout(hoverTimer); hoverKey = ''; start = null; drag.value = null
    window.removeEventListener('pointermove', onMove, true); window.removeEventListener('pointerup', onUp, true); window.removeEventListener('pointercancel', reset, true)
    window.removeEventListener('blur', reset); window.removeEventListener('keydown', onKey, true); document.removeEventListener('visibilitychange', reset)
  }
  const onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.stopPropagation(); reset() } }
  function begin(e: PointerEvent, src: DragSrc, label: string): void {
    if (e.pointerType === 'touch' || e.button !== 0 || cfg.readOnly() || drag.value) return
    e.preventDefault()
    start = { x: e.clientX, y: e.clientY }
    const rowEl = (e.currentTarget as HTMLElement).closest<HTMLElement>('[data-row-key]')
    const box = rowEl?.getBoundingClientRect()
    drag.value = { src, label, x: e.clientX, y: e.clientY, gw: Math.min(box?.width ?? 200, 320), gh: box?.height ?? 30, dx: box ? e.clientX - box.left : 12, dy: box ? e.clientY - box.top : 12, over: null, plan: null, live: false }
    window.addEventListener('pointermove', onMove, true); window.addEventListener('pointerup', onUp, true); window.addEventListener('pointercancel', reset, true)
    window.addEventListener('blur', reset); window.addEventListener('keydown', onKey, true); document.addEventListener('visibilitychange', reset)
  }
  function rowOf(el: HTMLElement): DropRow | null {
    const kind = el.dataset.rowKind, id = el.dataset.rowId ?? '', folder = el.dataset.rowFolder || null
    if (kind === 'folder') return { kind: 'folder', id, folder }
    if (kind === 'note') return { kind: 'note', id, folder }
    if (kind === 'page') return { kind: 'page', id, note: el.dataset.rowNote ?? '', folder }
    return null
  }
  function onMove(e: PointerEvent): void {
    const d = drag.value
    if (!d || !start) return
    if (!d.live && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 4) return
    d.live = true; d.x = e.clientX; d.y = e.clientY
    const box = cfg.root.value?.parentElement
    if (box) { const r = box.getBoundingClientRect(); if (e.clientY < r.top + 24) box.scrollTop -= 10; else if (e.clientY > r.bottom - 24) box.scrollTop += 10 }
    const scope = cfg.root.value?.getRootNode() as Document | ShadowRoot | undefined // 插件在 Shadow DOM 里：用自己的根节点找命中元素
    const el = scope?.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-row-key]')
    if (!el || !cfg.root.value?.contains(el)) { d.over = null; d.plan = null; clearTimeout(hoverTimer); hoverKey = ''; return }
    const row = rowOf(el)
    if (!row) return
    const rect = el.getBoundingClientRect()
    const zone = zoneOf(e.clientY - rect.top, rect.height)
    d.over = { key: el.dataset.rowKey!, zone }
    d.plan = planNoteDrop(cfg.ctx(), d.src, row, zone)
    const k = `${el.dataset.rowKey}:${zone === 'into'}`
    if (k !== hoverKey) {
      hoverKey = k; clearTimeout(hoverTimer)
      if (zone === 'into' && el.dataset.rowOpen === 'false' && (row.kind === 'folder' || row.kind === 'note')) hoverTimer = setTimeout(() => cfg.autoOpen?.(row.kind as 'folder' | 'note', row.id), 600)
    }
  }
  async function onUp(): Promise<void> {
    const d = drag.value
    const p = d?.live ? d.plan : null
    reset()
    if (!d || !p || !p.ok) return
    try { await cfg.run(d.src, p) } catch (e) { toast.push('error', e instanceof Error ? e.message : String(e)) }
  }
  onBeforeUnmount(reset)
  return { drag, begin }
}
