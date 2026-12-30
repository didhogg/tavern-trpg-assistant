// [测距] 范围模板画布层（P8-6C 后）：
//   1. Z.templates (260)：画留图模板 + 临时预览的多边形与虚线原轮廓（平移缩放只重画缓存多边形，不重算 measureTemplate）；
//   2. Z.handles (450)：画临时预览或选中未锁定留图模板的中心/方向手柄与读数气泡；
//   3. 输入：测距且选了圆形/锥形/线形/方形时，拖出临时模板、点一下按填的数放下、拖手柄微调；
//      退出测距后，拖已选中且未锁定留图模板的手柄直接改位置/大小（松手一次写入、一步撤销）。
import { effectScope, watch } from 'vue'
import { snapToGrid, type Pt } from '../../../core/map/grid'
import { boundsOf, handlesOf, reshapeByAim, shiftShape, sizeText, type Measured } from '../../../core/map/measure-template'
import type { TemplateShape } from '../../../core/map/objects'
import type { Polygons } from '../../../core/map/region-shapes'
import { useMapStore } from '../../../stores/map'
import { useTemplateTool } from '../template-tool'
import { useMapTools } from '../tools'
import { hitsAt } from './hits'
import { paintLayer, Z, type Screen, type Stage } from './stage'

const hexToRgba = (hex: string, alpha: number): string => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return `rgba(133, 69, 53, ${alpha})`
  const n = parseInt(m[1]!, 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}
const tracePolygons = (ctx: CanvasRenderingContext2D, s: Screen, polys: Polygons): void => {
  ctx.beginPath()
  for (const rings of polys) {
    for (const ring of rings) {
      if (ring.length < 2) continue
      ctx.moveTo(s.ox + ring[0]![0] * s.k, s.oy + ring[0]![1] * s.k)
      for (let i = 1; i < ring.length; i++) ctx.lineTo(s.ox + ring[i]![0] * s.k, s.oy + ring[i]![1] * s.k)
      ctx.closePath()
    }
  }
}
const drawMeasured = (ctx: CanvasRenderingContext2D, s: Screen, m: Measured, color: string, opts: { selected?: boolean; temp?: boolean; locked?: boolean } = {}): void => {
  if (m.dashed.length) {
    ctx.save()
    tracePolygons(ctx, s, m.dashed)
    ctx.strokeStyle = hexToRgba(color, opts.temp ? 0.55 : 0.45)
    ctx.lineWidth = opts.selected ? 1.5 : 1.25
    ctx.setLineDash([6, 5])
    ctx.stroke()
    ctx.restore()
  }
  if (m.fill.length) {
    ctx.save()
    tracePolygons(ctx, s, m.fill)
    ctx.fillStyle = hexToRgba(color, opts.temp ? 0.24 : opts.selected ? 0.28 : 0.18)
    ctx.fill('evenodd')
    ctx.strokeStyle = hexToRgba(color, opts.selected ? 0.95 : opts.temp ? 0.9 : 0.72)
    ctx.lineWidth = opts.selected ? 2.5 : opts.temp ? 2 : 1.5
    if (opts.locked) ctx.setLineDash([4, 3])
    ctx.stroke()
    ctx.restore()
  }
}
const drawHandle = (ctx: CanvasRenderingContext2D, s: Screen, p: Pt, kind: 'move' | 'aim', color: string): void => {
  const x = s.ox + p.x * s.k, y = s.oy + p.y * s.k
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, kind === 'move' ? 6.5 : 6, 0, Math.PI * 2)
  ctx.fillStyle = kind === 'move' ? '#fbf7f0' : color
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = kind === 'move' ? color : '#fbf7f0'
  ctx.stroke()
  if (kind === 'move') {
    ctx.beginPath()
    ctx.arc(x, y, 2, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }
  ctx.restore()
}
const drawBubble = (ctx: CanvasRenderingContext2D, s: Screen, p: Pt, text: string): void => {
  if (!text) return
  const x = s.ox + p.x * s.k, y = s.oy + p.y * s.k
  ctx.save()
  ctx.font = '600 12px system-ui, -apple-system, sans-serif'
  const w = ctx.measureText(text).width + 14, h = 24
  const bx = Math.min(Math.max(6, x + 12), Math.max(6, s.w - w - 6))
  const by = y - h - 10 < 6 ? y + 12 : y - h - 10
  ctx.fillStyle = 'rgba(42, 30, 22, 0.88)'
  ctx.beginPath()
  ctx.roundRect(bx, by, w, h, 12)
  ctx.fill()
  ctx.fillStyle = '#fbf7f0'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, bx + 7, by + h / 2)
  ctx.restore()
}

export function templateLayer(stage: Stage): { destroy(): void } {
  const map = useMapStore()
  const tools = useMapTools()
  const tpl = useTemplateTool()
  const scope = effectScope()

  const snap = (p: Pt, alt = false): Pt => {
    const g = map.gridOn
    if (alt || !g || tools.mSnapEff === 'free') return p
    return snapToGrid(g, p, tools.mSnapEff)
  }
  const inScene = (p: Pt): Pt => {
    const w = map.current?.width ?? 0, h = map.current?.height ?? 0
    return w && h ? { x: Math.min(w, Math.max(0, p.x)), y: Math.min(h, Math.max(0, p.y)) } : p
  }
  const shapeLayer = paintLayer('mn-templates', Z.templates, (ctx, s) => {
    const sel = tpl.selectedId
    const w = map.current?.width ?? 0, h = map.current?.height ?? 0
    ctx.save()
    if (w > 0 && h > 0) { ctx.beginPath(); ctx.rect(s.ox, s.oy, w * s.k, h * s.k); ctx.clip() }
    for (const [id, entry] of tpl.savedMeasured) {
      drawMeasured(ctx, s, entry.measured, entry.item.color || '#854535', { selected: id === sel, locked: entry.item.locked })
    }
    if (tools.active === 'measure' && tpl.isShape && tpl.draftMeasured) {
      drawMeasured(ctx, s, tpl.draftMeasured, tpl.color, { temp: true })
    }
    ctx.restore()
  })
  const handleLayer = paintLayer('mn-template-handles', Z.handles, (ctx, s) => {
    if (tools.active === 'measure' && tpl.isShape && tpl.draft && tpl.draftMeasured) {
      const h = handlesOf(tpl.draft)
      drawHandle(ctx, s, h.move, 'move', tpl.color)
      drawHandle(ctx, s, h.aim, 'aim', tpl.color)
      const b = boundsOf(tpl.draftMeasured.raw)
      drawBubble(ctx, s, b ? { x: h.aim.x, y: h.aim.y } : h.move, tpl.draftText)
      return
    }
    if (!tools.active && tpl.selectedEntry && !tpl.selectedEntry.item.locked) {
      const item = tpl.selectedEntry.item, color = item.color || '#854535'
      const h = handlesOf(item.shape)
      drawHandle(ctx, s, h.move, 'move', color)
      drawHandle(ctx, s, h.aim, 'aim', color)
      const label = `${sizeText(item.shape, tpl.scale, tpl.sceneW)} · 盖住 ${tpl.selectedEntry.measured.covered.length} 枚`
      drawBubble(ctx, s, h.aim, label)
    }
  })
  stage.map.addLayer(shapeLayer)
  stage.map.addLayer(handleLayer)

  // 手柄命中（供本层和外部 hitsAt 用同一个半径判断）
  const hitHandleOf = (shape: TemplateShape, q: Pt, touch: boolean): 'move' | 'aim' | null => {
    const r = touch ? 18 : 11, h = handlesOf(shape), sp = stage.toScreen(q)
    const am = stage.toScreen(h.aim), mm = stage.toScreen(h.move)
    if (Math.hypot(sp.x - am.x, sp.y - am.y) <= r) return 'aim'
    if (Math.hypot(sp.x - mm.x, sp.y - mm.y) <= r) return 'move'
    return null
  }

  let drag: {
    id: number
    kind: 'new' | 'draft-move' | 'draft-aim' | 'saved-move' | 'saved-aim'
    savedId?: string
    originShape?: TemplateShape
    startScreen: Pt
    startPt: Pt
    moved: boolean
    raf: number
    pending?: TemplateShape | null
  } | null = null

  const stopDrag = (): void => {
    if (!drag) return
    if (drag.raf) cancelAnimationFrame(drag.raf)
    drag = null
    stage.panning(!tools.active)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onUp)
  }
  const onMove = (e: PointerEvent): void => {
    const d = drag
    if (!d || e.pointerId !== d.id) return
    const qScreen = stage.rel(e), q = inScene(snap(stage.fromScreen(qScreen), e.altKey))
    if (!d.moved && Math.hypot(qScreen.x - d.startScreen.x, qScreen.y - d.startScreen.y) < 5) return
    d.moved = true
    if (d.kind === 'new') {
      tpl.dragTo(d.startPt, q, true)
      return
    }
    const base = d.originShape!
    const next = d.kind === 'draft-move' || d.kind === 'saved-move'
      ? shiftShape(base, q.x - d.startPt.x, q.y - d.startPt.y)
      : reshapeByAim(base, q, tpl.rectSquare)
    if (d.kind === 'draft-move' || d.kind === 'draft-aim') {
      tpl.setDraftLive(next)
      return
    }
    d.pending = next
    if (!d.raf) {
      d.raf = requestAnimationFrame(() => {
        if (!drag || drag.id !== d.id) return
        drag.raf = 0
        if (drag.pending && drag.savedId) tpl.savedPreview = { id: drag.savedId, shape: drag.pending }
      })
    }
  }
  const onUp = (e: PointerEvent): void => {
    const d = drag
    if (!d || e.pointerId !== d.id) return
    const commit = e.type === 'pointerup'
    const q = inScene(snap(stage.fromScreen(stage.rel(e)), e.altKey))
    const savedId = d.savedId, kind = d.kind, moved = d.moved, startPt = d.startPt, base = d.originShape, lastShape = d.pending
    stopDrag()
    if (!commit) {
      if (kind === 'saved-move' || kind === 'saved-aim') tpl.savedPreview = null
      return
    }
    if (kind === 'new') {
      if (moved) tpl.dragTo(startPt, q, false)
      else tpl.placeDefault(startPt)
      return
    }
    if (kind === 'draft-move' || kind === 'draft-aim') {
      if (moved) {
        const next = kind === 'draft-move' ? shiftShape(base!, q.x - startPt.x, q.y - startPt.y) : reshapeByAim(base!, q, tpl.rectSquare)
        tpl.flushDraft(next)
      }
      return
    }
    tpl.savedPreview = null
    if (moved && savedId && base) {
      const next = lastShape ?? (kind === 'saved-move' ? shiftShape(base, q.x - startPt.x, q.y - startPt.y) : reshapeByAim(base, q, tpl.rectSquare))
      void tpl.editSaved(savedId, { shape: next })
    }
  }

  const onDown = (e: PointerEvent): void => {
    if (e.button > 0 || tools.spaceDown || drag || map.guide?.pick) return
    const screenPt = stage.rel(e), rawPt = stage.fromScreen(screenPt), touch = e.pointerType === 'touch'
    // 1. 测距（范围模板模式）
    if (tools.active === 'measure' && tpl.isShape) {
      const handle = tpl.draft ? hitHandleOf(tpl.draft, rawPt, touch) : null
      const startPt = inScene(snap(rawPt, e.altKey))
      e.stopPropagation(); e.preventDefault()
      drag = {
        id: e.pointerId,
        kind: handle === 'move' ? 'draft-move' : handle === 'aim' ? 'draft-aim' : 'new',
        originShape: tpl.draft ?? undefined,
        startScreen: screenPt,
        startPt,
        moved: false,
        raf: 0,
      }
      stage.panning(false)
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onUp)
      return
    }
    // 2. 日常态：选中未锁定的留图模板，且点中先后由 hitsAt 判为它时，手柄接管拖动
    if (!tools.active && !map.readOnly && tpl.selectedEntry && !tpl.selectedEntry.item.locked) {
      const handle = hitHandleOf(tpl.selectedEntry.item.shape, rawPt, touch)
      if (!handle) return
      const top = hitsAt(map, rawPt, 2 ** stage.zoom(), touch).order[0]
      if (top && top.id !== `regions:${tpl.selectedEntry.item.id}`) return
      e.stopPropagation(); e.preventDefault()
      drag = {
        id: e.pointerId,
        kind: handle === 'move' ? 'saved-move' : 'saved-aim',
        savedId: tpl.selectedEntry.item.id,
        originShape: tpl.selectedEntry.item.shape,
        startScreen: screenPt,
        startPt: inScene(snap(rawPt, e.altKey)),
        moved: false,
        raf: 0,
      }
      stage.panning(false)
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onUp)
    }
  }
  stage.host.addEventListener('pointerdown', onDown, true)
  const onKey = (e: KeyboardEvent): void => {
    if (tools.active || map.readOnly || !tpl.selectedId) return
    if (e.key !== 'Delete' && e.key !== 'Backspace') return
    const target = (e.composedPath()[0] ?? e.target) as HTMLElement | null
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return
    e.preventDefault()
    void tpl.removeSaved(tpl.selectedId)
  }
  window.addEventListener('keydown', onKey)

  scope.run(() => {
    watch([() => tpl.savedMeasured, () => tpl.draftMeasured, () => tpl.selectedId, () => tpl.color, () => tools.active, () => tpl.mode], () => {
      shapeLayer.changed()
      handleLayer.changed()
    }, { immediate: true, flush: 'post' })
  })

  return {
    destroy() {
      stopDrag()
      scope.stop()
      stage.host.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('keydown', onKey)
      stage.map.removeLayer(shapeLayer)
      stage.map.removeLayer(handleLayer)
    },
  }
}
