// 图块工具的状态与动作（P8-5D 步骤 3，设计 §9）：准备放置（画笔贴图、大小、旋转、连续放置）、选中后的调整（几何、透明度、叠放、复制、删除、再用这张贴图）。
//   只管状态与写入；画布上的手柄和手势在 tile-tool.ts，工作台 / 右栏是组件。写入全走 map.addTile / editTiles / deleteTiles（一次写入 = 一步撤销，失败抛 WriteError 如实提示）。
import { deleteAsking } from './delete-asking'
import { defineStore } from 'pinia'
import { computed, reactive, ref, shallowRef } from 'vue'
import type { Pt } from '../../core/map/grid'
import { docId } from '../../core/map/ids'
import { sceneRectOf, sceneTilesOf, type SceneTile } from '../../core/map/scene-frame'
import type { Picked } from '../../core/assets/center'
import { readDefaultSize, type DefaultSize } from '../../core/assets/registry/uses'
import { bandElevation, bandOf, copyTileDoc, foregroundElevation, geomPatch, newTileDoc, restack, setCenter, setRotation, setSize, type StackOp, type TileGeom } from '../../core/map/tile-edit'
import { useAppStore } from '../../stores/app'
import { useMapStore } from '../../stores/map'
import { useToastStore } from '../../stores/toast'
import { tileLabel } from './feature-model'
import { useMapTools } from './tools'

export type SizeMode = 'orig' | 'custom'
export type SizeUnit = 'px' | 'grid'
const assetUrl = /^(trpg-asset\/|https?:|data:|blob:)/

export const useTileTools = defineStore('map-tile-tools', () => {
  const map = useMapStore()
  const tools = useMapTools()
  const toast = useToastStore()
  const app = useAppStore()

  /** 画笔：下一件放什么、多大、转多少。画笔在同战役切图后仍保留（设计 §9.3）。 */
  const pen = reactive({
    src: '', name: '', natW: 0, natH: 0, state: 'none' as 'none' | 'loading' | 'ready' | 'failed', why: '',
    sizeMode: 'orig' as SizeMode, w: 140, h: 140, unit: 'px' as SizeUnit, rotation: 0, continuous: false, lock: true,
    /** 选的贴图（素材卡）带的默认大小；没有 = null。放下后图块只记实际宽高，不追着它改。 */
    cardSize: null as DefaultSize | null, note: '',
  })
  /** 刚放下的那一件（连续放置时右栏显示它、画布闪一下描边）。 */
  const justPlaced = ref<string | null>(null)
  /** 透明度滑块拖动中的预览（只改画面不写入；松手才写）。 */
  const alphaPreview = ref<{ id: string; alpha: number } | null>(null)

  /** 图块给人看的名字（和左栏、【关联】同一个说法，feature-model.ts tileLabel）。 */
  function labelOf(t: { id: string; src: string }): string { const n = map.tileOf(t.id)?.name; return tileLabel({ src: t.src, ...(typeof n === 'string' && n.trim() ? { name: n.trim() } : {}) }, map.assetNameOf) }
  const placing = computed(() => tools.active === 'draw' && tools.dMode === 'tile')
  const allTile = (id: string): SceneTile | null => map.sceneTiles.find((t) => t.id === id) ?? (map.current ? sceneTilesOf(map.current as never).find((t) => t.id === id && t.kind === 'tile') : undefined) ?? null
  const selTile = computed<SceneTile | null>(() => { const s = map.selected; return s && s.kind === 'tile' ? allTile(s.id) : null })
  const adjusting = computed(() => tools.active === 'draw' && tools.dMode === 'select' && !!selTile.value && !map.readOnly)
  const cell = computed(() => map.cellPx)
  const rect = computed(() => (map.current ? sceneRectOf(map.current as never) : { x: 0, y: 0, width: 0, height: 0 }))

  // ───────── 画笔 ─────────
  /** 读贴图本身的大小（图片、视频）；读不到 = 说明原因，画笔回到「没选贴图」，不放破图。 */
  async function setTexture(src: string, name = ''): Promise<boolean> {
    pen.src = src; pen.name = name || labelOf({ id: '', src }); pen.state = 'loading'; pen.why = ''
    try {
      const url = assetUrl.test(src) ? await app.svc().assets.url(src) : null
      if (!url) throw new Error('这张贴图现在读不到')
      const size = await measure(url, src)
      if (pen.src !== src) return false // 读的过程中换了别的
      pen.natW = size.w; pen.natH = size.h; pen.state = 'ready'
      return true
    } catch (e) {
      if (pen.src !== src) return false
      pen.state = 'failed'; pen.why = e instanceof Error ? e.message : String(e)
      return false
    }
  }
  /** 从素材选择器选好的贴图：存的是本机地址（有离线副本用副本）；素材卡记了默认大小就带过来（按格但没校准 = 退回原图大小并说明）。 */
  async function applyPicked(p: Picked): Promise<boolean> {
    const ok = await setTexture(p.copy ?? p.src, p.name)
    const d = readDefaultSize(p.settings.defaultSize)
    pen.cardSize = ok ? d : null; pen.note = ''
    if (!ok) return false
    if (!d) { pen.sizeMode = 'orig'; return true }
    if (d.unit === 'grid' && !cell.value) { pen.sizeMode = 'orig'; pen.note = '网格没校准，按原图大小放'; return true }
    pen.sizeMode = 'custom'; pen.unit = d.unit === 'grid' ? 'grid' : 'px'; pen.w = d.width; pen.h = d.height
    return true
  }
  function measure(url: string, src: string): Promise<{ w: number; h: number }> {
    return new Promise((resolve, reject) => {
      if (/\.(webm|mp4|m4v|ogv|mov)(\?|#|$)/i.test(src)) {
        const v = document.createElement('video')
        v.preload = 'metadata'; v.muted = true
        v.onloadedmetadata = () => { resolve({ w: v.videoWidth || 256, h: v.videoHeight || 256 }); v.removeAttribute('src'); v.load() }
        v.onerror = () => reject(new Error('这段视频读不出来'))
        v.src = url
      } else {
        const img = new Image()
        img.onload = () => resolve({ w: img.naturalWidth || 256, h: img.naturalHeight || 256 })
        img.onerror = () => reject(new Error('这张图读不出来'))
        img.src = url
      }
    })
  }
  /** 这一件放下去多大（场景像素）；大小不合格 = null（工作台标红、不放）。 */
  const penSize = computed<{ width: number; height: number } | null>(() => {
    if (pen.state !== 'ready') return null
    if (pen.sizeMode === 'orig') return { width: pen.natW, height: pen.natH }
    const w = Number(pen.w), h = Number(pen.h)
    if (!(w > 0) || !(h > 0)) return null
    const k = pen.unit === 'grid' ? cell.value : 1
    return k ? { width: w * k, height: h * k } : null
  })
  const penReady = computed(() => !!penSize.value && !map.readOnly)

  // ───────── 放置 ─────────
  const ok = (e: unknown): string => (e instanceof Error ? e.message : String(e))
  /** 在 center（场景像素，图块中心）放一件。吸附：外框左上角贴格点（设计 §9.1）。 */
  async function place(center: Pt, alt = false): Promise<boolean> {
    const size = penSize.value
    if (!size) return false
    let c = center
    if (tools.snapOn && !alt) {
      const tl = tools.snapped({ x: center.x - size.width / 2, y: center.y - size.height / 2 }, alt)
      c = { x: tl.x + size.width / 2, y: tl.y + size.height / 2 }
    }
    const level = map.levels.length > 1 && map.level ? [map.level._id] : []
    const tiles = map.sceneTiles
    const top = tiles.filter((t) => t.order[0] === 0).reduce((m, t) => Math.max(m, t.order[1]), 0)
    const id = docId()
    try {
      const r = await map.addTile(newTileDoc({ id, src: pen.src, cx: c.x, cy: c.y, width: size.width, height: size.height, rotation: pen.rotation, levels: level, sort: top + 1 }, rect.value))
      justPlaced.value = r.key ?? id
      for (const n of r.notes) toast.push('info', n)
      if (pen.continuous) map.select('tile', id)
      else { tools.setDrawMode('select'); map.select('tile', id) }
      return true
    } catch (e) { toast.push('error', `没放成：${ok(e)}`); return false }
  }

  // ───────── 调整选中的图块 ─────────
  /** 正在图上拖着的样子：右栏的位置、大小、旋转跟着变；松手清掉。 */
  const live = shallowRef<TileGeom | null>(null)
  const rawOf = (id: string): Record<string, unknown> | null => map.tileOf(id)
  /** 把选中的图块改成新外框（拖动松手 / 数字框）：一次写入、一步撤销。 */
  async function commitGeom(id: string, g: TileGeom): Promise<boolean> {
    const raw = rawOf(id)
    if (!raw) { toast.push('error', '没改成：这个图块已经不在图上了'); return false }
    try { await map.editTiles([{ id, patch: geomPatch(raw, rect.value, g) }]); return true } catch (e) { toast.push('error', `没改成：${ok(e)}`); return false }
  }
  const sel = (): SceneTile | null => selTile.value
  /** 改哪一件都认编号，不认“现在选中的”：填到一半点了别的，存的还是原来那一件。已经不在了 = 说没改成。 */
  function tileBy(id: string): SceneTile | null {
    const t = allTile(id)
    if (!t) toast.push('error', '没改成：这个图块已经不在图上了')
    return t
  }
  const setRot = async (id: string, deg: number): Promise<boolean> => { const t = tileBy(id); return !!t && await commitGeom(id, setRotation(t, deg)) }
  const setSizeOf = async (id: string, w: number, h: number): Promise<boolean> => { const t = tileBy(id); return !!t && await commitGeom(id, setSize(t, w, h)) }
  const setCentre = async (id: string, x: number, y: number): Promise<boolean> => { const t = tileBy(id); return !!t && await commitGeom(id, setCenter(t, x, y)) }
  /** 方向键：1 像素；Shift = 1 格（未校准 10 像素）。 */
  function nudge(dx: number, dy: number, big: boolean): void {
    const t = sel()
    if (!t) return
    const k = big ? (cell.value ?? 10) : 1
    void commitGeom(t.id, { ...t, x: t.x + dx * k, y: t.y + dy * k, px: t.px + dx * k, py: t.py + dy * k })
  }
  /** 透明度 0–1：拖动中只预览（调用方先 preview），松手才写。 */
  async function setAlpha(id: string, a: number): Promise<boolean> {
    const t = tileBy(id)
    if (!t) return false
    const v = Math.min(1, Math.max(0, Math.round(a * 100) / 100))
    try { await map.editTiles([{ id: t.id, patch: { alpha: v } }]); return true } catch (e) { toast.push('error', `没改成：${ok(e)}`); return false }
  }
  /** 叠放四键：只在同一高度（elevation）、这一层看得见的图块里挪，只改必要的相邻排序值。 */
  const stackRows = computed(() => { const t = sel(); return t ? map.sceneTiles.filter((x) => x.order[0] === t.order[0] && (!x.levels.length || !map.level || x.levels.includes(map.level._id))).map((x) => ({ id: x.id, sort: x.order[1] })) : [] })
  /** 上层 / 下层：依据前景高度（没写 = 不能分，按钮灰着写原因）。 */
  const fgElev = computed(() => (map.current ? foregroundElevation(map.current as never, map.level?._id) : null))
  const band = computed(() => { const t = sel(); return t ? bandOf(t.order[0], fgElev.value) : null })
  async function setBand(b: 'lower' | 'upper'): Promise<boolean> {
    const t = sel(), fg = fgElev.value
    if (!t || fg === null || band.value === b) return false
    try { await map.editTiles([{ id: t.id, patch: { elevation: bandElevation(b, fg) } }]); return true } catch (e) { toast.push('error', `没改成：${ok(e)}`); return false }
  }
  /** 屋顶淡出（官方 tile.occlusion）：none=[], fade=[1], radial=[4]；其他官方模式（2/8）用户没动就原样留着。 */
  function occlusionOf(t: SceneTile): { mode: 'none' | 'fade' | 'radial' | 'other'; alpha: number; rawModes: number[] } {
    const raw = rawOf(t.id), occ = (raw && typeof raw.occlusion === 'object' && raw.occlusion ? raw.occlusion : null) as { modes?: unknown; alpha?: unknown } | null
    const rawModes = Array.isArray(occ?.modes) ? occ!.modes.filter((m): m is number => typeof m === 'number') : t.occlusion?.modes ?? []
    const alpha = typeof occ?.alpha === 'number' && Number.isFinite(occ.alpha) ? Math.min(1, Math.max(0, occ.alpha)) : (t.occlusion?.alpha ?? 0)
    if (!rawModes.length) return { mode: 'none', alpha, rawModes }
    if (rawModes.length === 1 && rawModes[0] === 1) return { mode: 'fade', alpha, rawModes }
    if (rawModes.length === 1 && rawModes[0] === 4) return { mode: 'radial', alpha, rawModes }
    return { mode: 'other', alpha, rawModes }
  }
  async function setOcclusion(id: string, mode: 'none' | 'fade' | 'radial', alpha?: number): Promise<boolean> {
    const t = tileBy(id)
    if (!t) return false
    const cur = occlusionOf(t)
    const nextAlpha = mode === 'none' ? 0 : Math.min(0.8, Math.max(0, Math.round((alpha ?? cur.alpha) * 100) / 100))
    const nextModes = mode === 'none' ? [] : mode === 'fade' ? [1] : [4]
    try { await map.editTiles([{ id: t.id, patch: { occlusion: { modes: nextModes, alpha: nextAlpha } } }]); return true } catch (e) { toast.push('error', `没改成：${ok(e)}`); return false }
  }
  const canStack = (op: StackOp): boolean => { const t = sel(); return !!t && restack(stackRows.value, t.id, op).length > 0 }
  async function stack(op: StackOp): Promise<boolean> {
    const t = sel()
    if (!t) return false
    const changes = restack(stackRows.value, t.id, op)
    if (!changes.length) return false
    try { await map.editTiles(changes.map((c) => ({ id: c.id, patch: { sort: c.sort } }))); return true } catch (e) { toast.push('error', `没改成：${ok(e)}`); return false }
  }
  /** 复制：原地偏移一格（没校准 20 像素），叠放在原件上面，自动选中新的。 */
  async function copy(from: string): Promise<boolean> {
    const t = tileBy(from), raw = t ? rawOf(t.id) : null
    if (!t || !raw) return false
    const id = docId()
    try {
      await map.addTile(copyTileDoc(raw, id, cell.value ?? 20, t.order[1] + 1))
      map.select('tile', id)
      return true
    } catch (e) { toast.push('error', `没复制成：${ok(e)}`); return false }
  }
  async function remove(id: string): Promise<boolean> {
    const t = tileBy(id)
    if (!t) return false
    let asked = false
    const run = async (withNotes: boolean): Promise<void> => {
      const mark = map.undoMark()
      try { await map.deleteTiles([t.id], { withNotes }); if (map.selected?.id === t.id) map.clearSelection(); if (asked) map.undoToast('已删除这件图块', mark) } catch (e) { toast.push('error', `没删成：${ok(e)}`) }
    }
    try { asked = await deleteAsking([{ kind: 'embedded', scene: map.current?._id ?? '', field: 'tiles', id: t.id }], '删除这件图块？', run); return true } catch (e) { toast.push('error', `没删成：${ok(e)}`); return false }
  }
  /** 「再用这张贴图」：切到准备放置，贴图设成选中这件的；大小用原图大小，不带这一件的尺寸和旋转（设计 §9.3）。 */
  async function reuse(id: string): Promise<void> {
    const t = tileBy(id)
    if (!t?.src) return
    pen.sizeMode = 'orig'; pen.rotation = 0
    tools.setDrawMode('tile')
    map.clearSelection()
    await setTexture(t.src)
  }
  /** 快捷键（工具激活、焦点不在输入框里时）：Delete 删、[ ] 叠放（Shift = 置底 / 置顶）、Ctrl/⌘+D 复制、方向键移动（Shift = 一格）。返回 true = 处理了。 */
  function onKey(e: KeyboardEvent): boolean {
    const now = selTile.value
    if (map.readOnly || tools.dMode !== 'select' || !now) return false
    const mod = e.ctrlKey || e.metaKey
    if (!mod && (e.key === 'Delete' || e.key === 'Backspace')) { void remove(now.id); return true }
    if (!mod && e.code === 'BracketLeft') { void stack(e.shiftKey ? 'bottom' : 'down'); return true }
    if (!mod && e.code === 'BracketRight') { void stack(e.shiftKey ? 'top' : 'up'); return true }
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); void copy(now.id); return true }
    const dir = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key]
    if (!mod && dir) { e.preventDefault(); nudge(dir[0], dir[1], e.shiftKey); return true }
    return false
  }
  /** 退出工具 / 换成别的模式时放掉没放下的预摆（画笔本身保留）。 */
  const clearPlaced = (): void => { justPlaced.value = null }

  return { pen, live, alphaPreview, labelOf, penSize, penReady, placing, adjusting, selTile, cell, rect, justPlaced, setTexture, applyPicked, measure, place, commitGeom, setRot, setSizeOf, setCentre, nudge, setAlpha, stack, canStack, band, fgElev, setBand, occlusionOf, setOcclusion, copy, remove, reuse, clearPlaced, onKey }
})
